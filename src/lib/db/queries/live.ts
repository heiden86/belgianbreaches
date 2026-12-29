import { and, desc, eq, gte, sql } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { timestamp, visibleRawItem } from '@/lib/db/filters';
import { incidents, organizations, rawFeedItems, sources, threatActors } from '@/lib/db/schema';
import { sourceHealth } from '@/lib/db/queries/sources';
import type { Source } from '@/types';

/**
 * Everything the live dashboard reads, in one round of parallel queries.
 *
 * The dashboard polls this every few seconds, so it is deliberately narrow:
 * counts and twenty rows, no hydration of tags, media or data types. A poll
 * that fanned out the way `listIncidents` does would put five extra queries on
 * D1 per visitor per tick.
 *
 * The arrivals query is gated by visibleRawItem() in db/filters.ts, which is
 * the one predicate every public read of raw_feed_items shares. It used to be
 * written out here, and was then written out a second time for /advisories
 * from a slightly different assumption, which is how that page came to show
 * promoted rows without checking whether their record still stood. The reasons
 * for the allowlist, and the redaction case it exists for, are documented
 * there rather than repeated in each caller.
 *
 * What remains specific to this query:
 *
 *  - Incident sources only. Advisory sources are official, trusted, and
 *    publish almost no incidents; in arrival order they buried the listings.
 *  - A criminal claim carries no outbound link. The row's `url` is the named
 *    organisation's own website — a non-sequitur beside an unverified
 *    accusation about them — and the leak-site address is dropped at ingestion
 *    and never stored.
 */

export interface LiveArrival {
  id: string;
  title: string;
  sourceName: string | null;
  sourceSlug: string | null;
  /** OFFICIAL, CRIMINAL_CLAIM… — drives how the row is presented. */
  trustLevel: string | null;
  /** Null for criminal claims, which carry no outbound link. */
  url: string | null;
  discoveredAt: Date;
  publishedAt: Date | null;
  belgiumScore: number;
  /** Already an incident record, rather than sitting in the inbox. */
  promoted: boolean;
}

export interface LiveSource {
  slug: string;
  name: string;
  health: 'OK' | 'DEGRADED' | 'ERROR' | 'DISABLED' | 'IDLE';
  lastSuccessAt: Date | null;
  pollInterval: number;
  items: number;
}

export interface LiveSnapshot {
  arrivals: LiveArrival[];
  sources: LiveSource[];
  counts: {
    /** Items collected in the last 24 hours. */
    collected24h: number;
    /** Items collected in the last 7 days. */
    collected7d: number;
    /** Published incident records. */
    published: number;
    /** Raw items still waiting for an editor. */
    inbox: number;
    /** Sources that are enabled and not erroring. */
    sourcesHealthy: number;
    /** Sources that are enabled at all — the honest denominator. */
    sourcesEnabled: number;
  };
  /** Most recent collection across every source, successful or not. */
  lastCollectionAt: Date | null;
}


const since = (hours: number) => new Date(Date.now() - hours * 3_600_000);

export async function getLiveSnapshot(arrivalLimit = 20): Promise<LiveSnapshot> {
  const db = await getDb();

  const [arrivalRows, sourceRows, countRow, itemCountRows] = await Promise.all([
    db
      .select({
        id: rawFeedItems.id,
        title: rawFeedItems.title,
        url: rawFeedItems.url,
        discoveredAt: rawFeedItems.discoveredAt,
        publishedAt: rawFeedItems.publishedAt,
        belgiumScore: rawFeedItems.belgiumScore,
        incidentStatus: incidents.status,
        sourceName: sources.name,
        sourceSlug: sources.slug,
        trustLevel: sources.trustLevel,
      })
      .from(rawFeedItems)
      .leftJoin(sources, eq(sources.id, rawFeedItems.sourceId))
      .leftJoin(incidents, eq(incidents.id, rawFeedItems.incidentId))
      .where(
        and(
          visibleRawItem(),
          // Incident sources only. CCB News, CCB Advisories and Safeonweb are
          // official and reliable and publish almost no Belgian incidents:
          // sorted by arrival time they sat above the ransomware listings, so
          // a reader looking for breaches met an institution's press releases.
          // They are not dropped — /advisories is where they go.
          eq(sources.publishes, 'INCIDENTS'),
        ),
      )
      .orderBy(desc(rawFeedItems.discoveredAt))
      .limit(arrivalLimit),

    db.select().from(sources),

    // Counted over incident sources only, so the figure describes the list
    // beside it. Counting everything collected while showing a filtered feed
    // would put a number on the page that nothing on the page accounts for.
    db
      .select({
        collected24h: sql<number>`sum(case when ${rawFeedItems.discoveredAt} >= ${timestamp(since(24))} then 1 else 0 end)`,
        collected7d: sql<number>`sum(case when ${rawFeedItems.discoveredAt} >= ${timestamp(since(24 * 7))} then 1 else 0 end)`,
        inbox: sql<number>`sum(case when ${rawFeedItems.status} = 'NEW' then 1 else 0 end)`,
      })
      .from(rawFeedItems)
      .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
      .where(eq(sources.publishes, 'INCIDENTS')),

    db
      .select({ sourceId: rawFeedItems.sourceId, items: sql<number>`count(*)` })
      .from(rawFeedItems)
      .groupBy(rawFeedItems.sourceId),
  ]);

  const [publishedRow] = await db
    .select({ value: sql<number>`count(*)` })
    .from(incidents)
    .where(eq(incidents.status, 'PUBLISHED'));

  const itemsBySource = new Map(itemCountRows.map((row) => [row.sourceId, row.items]));

  const liveSources: LiveSource[] = (sourceRows as Source[])
    .filter((source) => source.connector !== 'manual')
    .map((source) => ({
      slug: source.slug,
      name: source.name,
      health: sourceHealth(source),
      lastSuccessAt: source.lastSuccessAt,
      pollInterval: source.pollInterval,
      items: itemsBySource.get(source.id) ?? 0,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  // "Healthy" means a source that is on and currently collecting. The homepage
  // used to count every enabled source and call them active, which read as ten
  // working feeds while several had never synchronised once.
  const enabled = liveSources.filter((source) => source.health !== 'DISABLED');
  const healthy = enabled.filter((source) => source.health === 'OK');

  const lastCollectionAt = liveSources.reduce<Date | null>((latest, source) => {
    if (!source.lastSuccessAt) return latest;
    return !latest || source.lastSuccessAt > latest ? source.lastSuccessAt : latest;
  }, null);

  return {
    arrivals: arrivalRows.map((row) => ({
      id: row.id,
      title: row.title,
      sourceName: row.sourceName,
      sourceSlug: row.sourceSlug,
      trustLevel: row.trustLevel,
      // Null for a criminal claim: see the gate in this module's header.
      url: row.trustLevel === 'CRIMINAL_CLAIM' ? null : row.url,
      discoveredAt: row.discoveredAt,
      publishedAt: row.publishedAt,
      belgiumScore: row.belgiumScore,
      // Published, not merely attached to a record: a claim promoted into a
      // draft has not been published and must not read as though it had.
      promoted: row.incidentStatus === 'PUBLISHED',
    })),
    sources: liveSources,
    counts: {
      collected24h: Number(countRow[0]?.collected24h ?? 0),
      collected7d: Number(countRow[0]?.collected7d ?? 0),
      published: publishedRow?.value ?? 0,
      inbox: Number(countRow[0]?.inbox ?? 0),
      sourcesHealthy: healthy.length,
      sourcesEnabled: enabled.length,
    },
    lastCollectionAt,
  };
}

/** Published incidents from the last N days, for the dashboard's sparkline. */
export async function getDailyActivity(days = 14): Promise<{ day: string; value: number }[]> {
  const db = await getDb();
  const from = new Date(Date.now() - days * 86_400_000);
  const day = sql<string>`to_char(${rawFeedItems.discoveredAt} at time zone 'UTC', 'YYYY-MM-DD')`;

  const rows = await db
    .select({ day, value: sql<number>`count(*)` })
    .from(rawFeedItems)
    .where(gte(rawFeedItems.discoveredAt, from))
    .groupBy(day)
    .orderBy(day);

  // Days with nothing collected are real information on a monitoring board —
  // they are the gaps where the pipeline was down — so the series is filled in
  // rather than left with holes the chart would silently close up.
  const byDay = new Map(rows.map((row) => [row.day, row.value]));
  const series: { day: string; value: number }[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(Date.now() - i * 86_400_000);
    const key = date.toISOString().slice(0, 10);
    series.push({ day: key, value: byDay.get(key) ?? 0 });
  }
  return series;
}

/** The most active threat actors over the window, for the dashboard rail. */
export async function getLiveActors(limit = 5): Promise<{ name: string; slug: string; value: number }[]> {
  const db = await getDb();
  return db
    .select({ name: threatActors.name, slug: threatActors.slug, value: sql<number>`count(*)` })
    .from(incidents)
    .innerJoin(threatActors, eq(threatActors.id, incidents.threatActorId))
    .leftJoin(organizations, eq(organizations.id, incidents.organizationId))
    .where(eq(incidents.status, 'PUBLISHED'))
    .groupBy(threatActors.slug, threatActors.name)
    .orderBy(desc(sql`count(*)`))
    .limit(limit);
}
