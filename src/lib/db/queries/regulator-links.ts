import { desc, eq, sql } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { incidentRegulatorLinks, rawFeedItems, sources } from '@/lib/db/schema';
import type { RegulatorCandidate } from '@/lib/editorial/regulator-match';
import { randomId } from '@/lib/utils/hash';
import type { RawFeedItem, RegulatorLink, RegulatorLinkWithItem, Source } from '@/types';

/**
 * Links between incident records and regulator publications.
 *
 * Every row is written by an editor. Nothing in this file infers a link, and
 * `listCandidates` deliberately returns raw material for a human to read rather
 * than a verdict: the authority pseudonymises most of what it publishes, so a
 * name that does match is the exception and a name that does not match tells
 * you nothing at all.
 */

const regulatorStream = sql`${sources.config} ->> 'stream' = 'regulator'`;

/** The publications an editor could link, newest first, for the matcher to sift. */
export async function listRegulatorCandidates(limit = 300): Promise<RegulatorCandidate[]> {
  const db = await getDb();
  const rows = await db
    .select({
      id: rawFeedItems.id,
      title: rawFeedItems.title,
      description: rawFeedItems.description,
      publishedAt: rawFeedItems.publishedAt,
    })
    .from(rawFeedItems)
    .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .where(regulatorStream)
    .orderBy(desc(sql`coalesce(${rawFeedItems.publishedAt}, ${rawFeedItems.discoveredAt})`))
    .limit(limit);

  return rows;
}

export async function listRegulatorLinks(incidentId: string): Promise<RegulatorLinkWithItem[]> {
  const db = await getDb();
  const rows = await db
    .select({ link: incidentRegulatorLinks, item: rawFeedItems, source: sources })
    .from(incidentRegulatorLinks)
    .innerJoin(rawFeedItems, eq(rawFeedItems.id, incidentRegulatorLinks.rawFeedItemId))
    .leftJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .where(eq(incidentRegulatorLinks.incidentId, incidentId))
    .orderBy(desc(sql`coalesce(${rawFeedItems.publishedAt}, ${rawFeedItems.discoveredAt})`));

  return rows.map((row) => ({
    ...(row.link as RegulatorLink),
    item: {
      ...(row.item as RawFeedItem),
      source: (row.source as Source | null) ?? null,
    },
  }));
}

export async function addRegulatorLink(
  input: Omit<RegulatorLink, 'id' | 'createdAt'> & { id?: string },
): Promise<RegulatorLink> {
  const db = await getDb();
  const [created] = await db
    .insert(incidentRegulatorLinks)
    .values({ ...input, id: input.id ?? randomId('rgl'), createdAt: new Date() })
    // The pair is unique, so linking the same decision twice is a no-op rather
    // than an error page in the middle of an editor's work.
    .onConflictDoNothing()
    .returning();

  if (created) return created as RegulatorLink;

  const [existing] = await db
    .select()
    .from(incidentRegulatorLinks)
    .where(
      sql`${incidentRegulatorLinks.incidentId} = ${input.incidentId}
          and ${incidentRegulatorLinks.rawFeedItemId} = ${input.rawFeedItemId}`,
    )
    .limit(1);
  return existing as RegulatorLink;
}

export async function removeRegulatorLink(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(incidentRegulatorLinks).where(eq(incidentRegulatorLinks.id, id));
}
