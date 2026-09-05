import { and, desc, eq, inArray, sql } from 'drizzle-orm';

import { SECTOR_DEFINITIONS, labelsForSector, sectorFromLabel } from '@/config/sectors';
import { getDb } from '@/lib/db/client';
import { incidents, organizations, threatActors } from '@/lib/db/schema';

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
  incidentCount: number;
  organisationCount: number;
  /** Incidents in the last 365 days, for the "recent activity" column. */
  recentCount: number;
}

function published() {
  return eq(incidents.status, 'PUBLISHED');
}

function incidentDate() {
  return sql<number>`coalesce(${incidents.attackDate}, ${incidents.publishedAt}, ${incidents.discoveredDate}, ${incidents.createdAt})`;
}

/**
 * One row per sector that actually has published incidents.
 *
 * Counted in a single grouped query and folded in JS rather than one query per
 * sector: sixteen round trips to D1 to render one page would be indefensible,
 * and the alias folding cannot be expressed in SQL without a lookup table.
 */
export async function listSectorSummaries(): Promise<SectorSummary[]> {
  const db = await getDb();
  const yearAgo = Math.floor((Date.now() - 365 * 86_400_000) / 1000);

  const rows = await db
    .select({
      sector: organizations.sector,
      incidentCount: sql<number>`count(*)`,
      organisationCount: sql<number>`count(distinct ${organizations.id})`,
      recentCount: sql<number>`sum(case when ${incidentDate()} >= ${yearAgo} then 1 else 0 end)`,
    })
    .from(incidents)
    .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
    .where(published())
    .groupBy(organizations.sector);

  const totals = new Map<string, SectorSummary>();
  // Organisation counts are per stored spelling, so two spellings of one sector
  // could name the same organisation twice. Collected separately below.
  const organisationsBySlug = new Map<string, Set<string>>();

  for (const row of rows) {
    const slug = sectorFromLabel(row.sector);
    if (!slug) continue;
    const current = totals.get(slug) ?? {
      slug,
      incidentCount: 0,
      organisationCount: 0,
      recentCount: 0,
    };
    current.incidentCount += row.incidentCount;
    current.recentCount += Number(row.recentCount ?? 0);
    totals.set(slug, current);
    organisationsBySlug.set(slug, organisationsBySlug.get(slug) ?? new Set());
  }

  if (totals.size > 0) {
    const orgRows = await db
      .select({ sector: organizations.sector, id: organizations.id })
      .from(incidents)
      .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
      .where(published())
      .groupBy(organizations.sector, organizations.id);

    for (const row of orgRows) {
      const slug = sectorFromLabel(row.sector);
      if (!slug) continue;
      organisationsBySlug.get(slug)?.add(row.id);
    }
    for (const [slug, ids] of organisationsBySlug) {
      const entry = totals.get(slug);
      if (entry) entry.organisationCount = ids.size;
    }
  }

  return SECTOR_DEFINITIONS.map((sector) => totals.get(sector.slug)).filter(
    (entry): entry is SectorSummary => entry !== undefined,
  ).sort((a, b) => b.incidentCount - a.incidentCount);
}

export interface SectorDetail {
  incidentCount: number;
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
  const where = and(published(), inArray(organizations.sector, labels));
  const monthBucket = sql<string>`strftime('%Y-%m', ${incidentDate()}, 'unixepoch')`;

  const [totalRow, orgCountRow, typeRows, verificationRows, actorRows, orgRows, monthlyRows] =
    await Promise.all([
      db
        .select({ value: sql<number>`count(*)` })
        .from(incidents)
        .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
        .where(where),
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
  if (incidentCount === 0) return null;

  return {
    incidentCount,
    organisationCount: orgCountRow[0]?.value ?? 0,
    byType: typeRows,
    byVerification: verificationRows,
    topActors: actorRows,
    topOrganisations: orgRows,
    monthly: monthlyRows,
  };
}
