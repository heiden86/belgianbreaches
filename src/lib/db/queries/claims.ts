import { and, desc, eq, inArray, isNotNull, isNull, sql, type SQL } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { atOrAfter, atOrBefore } from '@/lib/db/filters';
import { incidents, rawFeedItems, sources } from '@/lib/db/schema';
import type { RawItemStatus } from '@/types';

/**
 * The public raw-claims stream.
 *
 * These rows are the unedited output of the collectors: a criminal group named
 * an organisation, and nobody has looked at it yet. Publishing them is a
 * deliberate editorial decision (see /methodology), and this module exists to
 * make sure that decision is implemented narrowly rather than by exposing the
 * whole inbox.
 *
 * Three constraints are enforced here rather than left to the page:
 *
 *  - Only sources whose trust level is CRIMINAL_CLAIM. Press items and official
 *    advisories are not claims and must never appear in this stream.
 *  - Only NEW and REVIEWING. An item an editor marked IGNORED or IRRELEVANT was
 *    reviewed and rejected; republishing it as an open claim would misrepresent
 *    a decision that was actually made.
 *  - No outbound link is selected at all. The row's `url` points at the named
 *    organisation's own website, which is a non-sequitur next to an unverified
 *    accusation about them, and the leak-site address is dropped at ingestion
 *    and never stored.
 *  - No description either. The aggregator's `description` is sometimes the
 *    group's post text and sometimes the victim's own marketing copy scraped
 *    from their homepage, and nothing distinguishes the two. Printing either
 *    unlabelled under an accusation would attribute words to whoever the reader
 *    assumed wrote them.
 */

/** The statuses that mean "collected, not yet judged". */
const UNREVIEWED: RawItemStatus[] = ['NEW', 'REVIEWING'];

export interface PublicClaim {
  id: string;
  title: string;
  /** The organisation the group named, as the group wrote it. */
  victim: string | null;
  group: string | null;
  sector: string | null;
  publishedAt: Date | null;
  discoveredAt: Date;
  belgiumScore: number;
  status: RawItemStatus;
  sourceName: string | null;
  /** Set only on the reviewed list — the incident the claim became. */
  incidentSlug: string | null;
}

function payloadText(payload: unknown, key: string): string | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const value = (payload as Record<string, unknown>)[key];
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function isCriminalClaim() {
  return and(
    eq(sources.trustLevel, 'CRIMINAL_CLAIM'),
    // Demonstration rows carry a reserved prefix and must not be presented as
    // real accusations against a real organisation.
    sql`${rawFeedItems.externalId} not ilike 'demo-%'`,
  );
}

export async function listUnreviewedClaims(limit = 100, offset = 0): Promise<PublicClaim[]> {
  const db = await getDb();
  const rows = await db
    .select({
      id: rawFeedItems.id,
      title: rawFeedItems.title,
      rawPayload: rawFeedItems.rawPayload,
      publishedAt: rawFeedItems.publishedAt,
      discoveredAt: rawFeedItems.discoveredAt,
      belgiumScore: rawFeedItems.belgiumScore,
      status: rawFeedItems.status,
      sourceName: sources.name,
    })
    .from(rawFeedItems)
    .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .where(
      and(
        isCriminalClaim(),
        inArray(rawFeedItems.status, UNREVIEWED),
        // A flagged duplicate is the same accusation a second time; listing it
        // twice would inflate the apparent number of claims.
        isNull(rawFeedItems.duplicateOfId),
      ),
    )
    .orderBy(desc(sql`coalesce(${rawFeedItems.publishedAt}, ${rawFeedItems.discoveredAt})`))
    .limit(limit)
    .offset(offset);

  return rows.map((row) => toClaim(row, null));
}

export interface ClaimCountRange {
  from?: Date;
  to?: Date;
}

/** Count distinct, still-unreviewed claims inside an optional reporting window. */
export async function countUnreviewedClaims(range: ClaimCountRange = {}): Promise<number> {
  const db = await getDb();
  const claimDate = sql<Date>`coalesce(${rawFeedItems.publishedAt}, ${rawFeedItems.discoveredAt})`;
  const conditions: Array<SQL | undefined> = [
    isCriminalClaim(),
    inArray(rawFeedItems.status, UNREVIEWED),
    isNull(rawFeedItems.duplicateOfId),
  ];
  if (range.from) conditions.push(atOrAfter(claimDate, range.from));
  if (range.to) conditions.push(atOrBefore(claimDate, range.to));

  const [row] = await db
    .select({ value: sql<number>`count(*)` })
    .from(rawFeedItems)
    .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .where(and(...conditions));
  return row?.value ?? 0;
}

/**
 * Claims that were reviewed and became incidents.
 *
 * Shown alongside the open ones so the stream reads as a queue with an outlet
 * rather than a dumping ground — a reader can see that review actually happens,
 * and follow a claim to the record it turned into.
 */
export async function listReviewedClaims(limit = 8): Promise<PublicClaim[]> {
  const db = await getDb();
  const rows = await db
    .select({
      id: rawFeedItems.id,
      title: rawFeedItems.title,
      rawPayload: rawFeedItems.rawPayload,
      publishedAt: rawFeedItems.publishedAt,
      discoveredAt: rawFeedItems.discoveredAt,
      belgiumScore: rawFeedItems.belgiumScore,
      status: rawFeedItems.status,
      sourceName: sources.name,
      incidentSlug: incidents.slug,
    })
    .from(rawFeedItems)
    .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .innerJoin(incidents, eq(incidents.id, rawFeedItems.incidentId))
    .where(
      and(
        isCriminalClaim(),
        isNotNull(rawFeedItems.incidentId),
        // Only point at records the public can actually open.
        eq(incidents.status, 'PUBLISHED'),
      ),
    )
    .orderBy(desc(rawFeedItems.updatedAt))
    .limit(limit);

  return rows.map((row) => toClaim(row, row.incidentSlug));
}

type ClaimRow = {
  id: string;
  title: string;
  rawPayload: Record<string, unknown> | null;
  publishedAt: Date | null;
  discoveredAt: Date;
  belgiumScore: number;
  status: RawItemStatus;
  sourceName: string | null;
};

function toClaim(row: ClaimRow, incidentSlug: string | null): PublicClaim {
  return {
    id: row.id,
    title: row.title,
    victim: payloadText(row.rawPayload, 'victim'),
    group: payloadText(row.rawPayload, 'group_name'),
    sector: payloadText(row.rawPayload, 'activity'),
    publishedAt: row.publishedAt,
    discoveredAt: row.discoveredAt,
    belgiumScore: row.belgiumScore,
    status: row.status,
    sourceName: row.sourceName,
    incidentSlug,
  };
}
