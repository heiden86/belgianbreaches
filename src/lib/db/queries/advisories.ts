import { and, desc, eq, isNull, sql } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { rawFeedItems, sources } from '@/lib/db/schema';

/**
 * Advisories: what the official sources publish that is not an incident.
 *
 * CCB News, CCB Advisories and Safeonweb are official, reliable and almost
 * entirely incident-free — patch warnings, awareness campaigns, and an
 * institution's own news. Mixed into a feed sorted by arrival time they
 * outranked the breach listings, which is how a register of Belgian
 * cyberattacks came to open with an article about recycling an old laptop.
 *
 * Dropping them would have been the easy fix and the wrong one: a patch
 * warning for an actively exploited Fortinet flaw is more use to a Belgian
 * administrator than most of what this site records. So they are kept, and
 * given a page where being advice is the point rather than a defect.
 *
 * These rows are never promoted to records and never carry an organisation,
 * so none of the incident gate applies. What does apply: an item an editor
 * rejected stays rejected, and a flagged duplicate is shown once.
 */
export interface Advisory {
  id: string;
  title: string;
  url: string;
  summary: string | null;
  publishedAt: Date | null;
  discoveredAt: Date;
  sourceName: string;
  sourceSlug: string;
}

/** Statuses an advisory may hold and still be shown: nobody has rejected it. */
const SHOWN = sql`${rawFeedItems.status} in ('NEW', 'REVIEWING', 'ACCEPTED', 'MERGED')`;

export async function listAdvisories(limit = 60, offset = 0): Promise<Advisory[]> {
  const db = await getDb();
  const rows = await db
    .select({
      id: rawFeedItems.id,
      title: rawFeedItems.title,
      url: rawFeedItems.url,
      // Some of these RSS feeds put the channel name in every item's
      // description, so nineteen advisories "summarised" themselves as
      // "CCB Advisories" under a chip already reading CCB Advisories. A
      // summary that only repeats the source or the title is not a summary.
      summary: sql<
        string | null
      >`nullif(nullif(${rawFeedItems.description}, ${sources.name}), ${rawFeedItems.title})`,
      publishedAt: rawFeedItems.publishedAt,
      discoveredAt: rawFeedItems.discoveredAt,
      sourceName: sources.name,
      sourceSlug: sources.slug,
    })
    .from(rawFeedItems)
    .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .where(
      and(
        eq(sources.publishes, 'ADVISORIES'),
        SHOWN,
        isNull(rawFeedItems.duplicateOfId),
        sql`${rawFeedItems.externalId} not ilike 'demo-%'`,
      ),
    )
    .orderBy(desc(sql`coalesce(${rawFeedItems.publishedAt}, ${rawFeedItems.discoveredAt})`))
    .limit(limit)
    .offset(offset);

  return rows;
}

export async function countAdvisories(): Promise<number> {
  const db = await getDb();
  const [row] = await db
    .select({ n: sql<number>`count(*)` })
    .from(rawFeedItems)
    .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .where(
      and(
        eq(sources.publishes, 'ADVISORIES'),
        SHOWN,
        isNull(rawFeedItems.duplicateOfId),
        sql`${rawFeedItems.externalId} not ilike 'demo-%'`,
      ),
    );
  return Number(row?.n ?? 0);
}
