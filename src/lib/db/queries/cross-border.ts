import { and, desc, eq, sql } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { incidents, organizations } from '@/lib/db/schema';

/**
 * Aggregates over the cross-border dimension.
 *
 * Everything here counts what an editor recorded and cited — `parentCountry` is
 * never inferred from a domain, a name or a feed. So these figures describe the
 * organisations somebody has actually looked up, not the Belgian economy: the
 * pages that render them say so, because a chart is read as a measurement even
 * when its caption says otherwise.
 */

const published = () => eq(incidents.status, 'PUBLISHED');

const foreignParent = sql`${organizations.parentCountry} is not null
                          and upper(${organizations.parentCountry}) <> 'BE'`;

export interface CrossBorderStats {
  /** Published records per parent country, most first. */
  byCountry: { key: string; value: number }[];
  /** Published records per entity scope, including the undecided ones. */
  byScope: { key: string; value: number }[];
  /** Organisations recorded as belonging to a group abroad. */
  organisationsWithForeignParent: number;
  /** Published records attached to one of those organisations. */
  recordsWithForeignParent: number;
  /** Every published record, for the share the two above represent. */
  publishedTotal: number;
}

export async function getCrossBorderStats(): Promise<CrossBorderStats> {
  const db = await getDb();
  const country = sql<string>`upper(${organizations.parentCountry})`;

  const [countryRows, scopeRows, orgRow, recordRow, totalRow] = await Promise.all([
    db
      .select({ key: country, value: sql<number>`count(*)` })
      .from(incidents)
      .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
      .where(and(published(), foreignParent))
      .groupBy(country)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({
        key: sql<string | null>`${incidents.entityScope}`,
        value: sql<number>`count(*)`,
      })
      .from(incidents)
      .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
      .where(and(published(), foreignParent))
      .groupBy(incidents.entityScope),
    db
      .select({ value: sql<number>`count(distinct ${organizations.id})` })
      .from(organizations)
      .where(foreignParent),
    db
      .select({ value: sql<number>`count(*)` })
      .from(incidents)
      .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
      .where(and(published(), foreignParent)),
    db.select({ value: sql<number>`count(*)` }).from(incidents).where(published()),
  ]);

  return {
    byCountry: countryRows.filter((row) => row.key !== null),
    // A record nobody has assessed is its own bucket rather than being dropped:
    // "not decided" is the honest label, and hiding it would make the assessed
    // records look like the whole picture.
    byScope: scopeRows.map((row) => ({ key: row.key ?? 'UNASSESSED', value: row.value })),
    organisationsWithForeignParent: orgRow[0]?.value ?? 0,
    recordsWithForeignParent: recordRow[0]?.value ?? 0,
    publishedTotal: totalRow[0]?.value ?? 0,
  };
}
