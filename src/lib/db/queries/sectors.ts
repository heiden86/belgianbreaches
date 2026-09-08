import { and, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm';

import { SECTOR_DEFINITIONS, labelsForSector, sectorFromLabel } from '@/config/sectors';
import { getDb } from '@/lib/db/client';
import { incidents, organizations, rawFeedItems, sources, threatActors } from '@/lib/db/schema';

/**
 * Sector aggregates.
 *
 * Everything here goes through `labelsForSector()` rather than matching the
 * stored string directly: a sector page that missed rows because an editor
 * typed "Legal services" instead of "Legal & Professional services" would be
 * quietly wrong, and quietly wrong is the failure mode this platform can least
 * afford.
 */

export interface SectorSummary {
  slug: string;
  recordCount: number;
  incidentCount: number;
  claimCount: number;
}

function published() {
  return eq(incidents.status, 'PUBLISHED');
}

function incidentDate() {
  return sql<number>`coalesce(${incidents.attackDate}, ${incidents.publishedAt}, ${incidents.discoveredDate}, ${incidents.createdAt})`;
}

function claimActivity() {
  return sql<string | null>`json_extract(${rawFeedItems.rawPayload}, '$.activity')`;
}

function unreviewedCriminalClaim() {
  return and(
    eq(sources.trustLevel, 'CRIMINAL_CLAIM'),
    inArray(rawFeedItems.status, ['NEW', 'REVIEWING']),
    isNull(rawFeedItems.duplicateOfId),
    sql`${rawFeedItems.externalId} not like 'demo-%'`,
  );
}

/**
 * One row per sector that has a reviewed incident or an unreviewed claim.
 *
 * Counted in a single grouped query and folded in JS rather than one query per
 * sector: sixteen round trips to D1 to render one page would be indefensible,
 * and the alias folding cannot be expressed in SQL without a lookup table.
 */
export async function listSectorSummaries(): Promise<SectorSummary[]> {
  const db = await getDb();
  const activity = claimActivity();
  const [incidentRows, claimRows] = await Promise.all([
    db
      .select({
        sector: organizations.sector,
        incidentCount: sql<number>`count(*)`,
      })
      .from(incidents)
      .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
      .where(published())
      .groupBy(organizations.sector),
    db
      .select({ sector: activity, claimCount: sql<number>`count(*)` })
      .from(rawFeedItems)
      .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
      .where(unreviewedCriminalClaim())
      .groupBy(activity),
  ]);

  const totals = new Map<string, SectorSummary>();
  for (const row of incidentRows) {
    const slug = sectorFromLabel(row.sector) ?? 'other';
    const current = totals.get(slug) ?? {
      slug,
      recordCount: 0,
      incidentCount: 0,
      claimCount: 0,
    };
    current.incidentCount += Number(row.incidentCount ?? 0);
    current.recordCount = current.incidentCount + current.claimCount;
    totals.set(slug, current);
  }

  for (const row of claimRows) {
    const slug = sectorFromLabel(row.sector) ?? 'other';
    const current = totals.get(slug) ?? {
      slug,
      recordCount: 0,
      incidentCount: 0,
      claimCount: 0,
    };
    current.claimCount += Number(row.claimCount ?? 0);
    current.recordCount = current.incidentCount + current.claimCount;
    totals.set(slug, current);
  }

  return SECTOR_DEFINITIONS.map((sector) => totals.get(sector.slug)).filter(
    (entry): entry is SectorSummary => entry !== undefined,
  ).sort((a, b) => b.recordCount - a.recordCount);
}

export interface SectorDetail {
  recordCount: number;
  incidentCount: number;
  claimCount: number;
  organisationCount: number;
  byType: { key: string; value: number }[];
  byVerification: { key: string; value: number }[];
  topActors: { slug: string; name: string; value: number }[];
  topOrganisations: { slug: string; name: string; value: number }[];
  monthly: { key: string; value: number }[];
}

/** Everything one sector page needs, in one round of parallel queries. */
export async function getSectorDetail(slug: string): Promise<SectorDetail | null> {
  const labels = labelsForSector(slug);
  if (labels.length === 0) return null;

  const db = await getDb();
  const activity = claimActivity();
  const sectorMatch =
    slug === 'other'
      ? or(inArray(organizations.sector, labels), isNull(organizations.sector))
      : inArray(organizations.sector, labels);
  const claimSectorMatch =
    slug === 'other' ? or(inArray(activity, labels), isNull(activity)) : inArray(activity, labels);
  const where = and(published(), sectorMatch);
  const rawClaimWhere = and(unreviewedCriminalClaim(), claimSectorMatch);
  const monthBucket = sql<string>`strftime('%Y-%m', ${incidentDate()}, 'unixepoch')`;

  const [
    totalRow,
    claimCountRow,
    orgCountRow,
    typeRows,
    verificationRows,
    actorRows,
    orgRows,
    monthlyRows,
  ] =
    await Promise.all([
      db
        .select({ value: sql<number>`count(*)` })
        .from(incidents)
        .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
        .where(where),
      db
        .select({ value: sql<number>`count(*)` })
        .from(rawFeedItems)
        .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
        .where(rawClaimWhere),
      db
        .select({ value: sql<number>`count(distinct ${organizations.id})` })
        .from(incidents)
        .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
        .where(where),
      db
        .select({ key: incidents.incidentType, value: sql<number>`count(*)` })
        .from(incidents)
        .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
        .where(where)
        .groupBy(incidents.incidentType)
        .orderBy(desc(sql`count(*)`)),
      db
        .select({ key: incidents.verificationStatus, value: sql<number>`count(*)` })
        .from(incidents)
        .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
        .where(where)
        .groupBy(incidents.verificationStatus)
        .orderBy(desc(sql`count(*)`)),
      db
        .select({ slug: threatActors.slug, name: threatActors.name, value: sql<number>`count(*)` })
        .from(incidents)
        .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
        .innerJoin(threatActors, eq(threatActors.id, incidents.threatActorId))
        .where(where)
        .groupBy(threatActors.slug, threatActors.name)
        .orderBy(desc(sql`count(*)`))
        .limit(8),
      db
        .select({ slug: organizations.slug, name: organizations.name, value: sql<number>`count(*)` })
        .from(incidents)
        .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
        .where(where)
        .groupBy(organizations.slug, organizations.name)
        .orderBy(desc(sql`count(*)`))
        .limit(8),
      db
        .select({ key: monthBucket, value: sql<number>`count(*)` })
        .from(incidents)
        .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
        .where(where)
        .groupBy(monthBucket)
        .orderBy(monthBucket),
    ]);

  const incidentCount = totalRow[0]?.value ?? 0;
  const claimCount = claimCountRow[0]?.value ?? 0;
  if (incidentCount + claimCount === 0) return null;

  return {
    recordCount: incidentCount + claimCount,
    incidentCount,
    claimCount,
    organisationCount: orgCountRow[0]?.value ?? 0,
    byType: typeRows,
    byVerification: verificationRows,
    topActors: actorRows,
    topOrganisations: orgRows,
    monthly: monthlyRows,
  };
}
