import { and, desc, eq, gte, lte, sql, type SQL } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { periodStart, type PeriodKey } from '@/lib/db/filters';
import { incidents, organizations, threatActors } from '@/lib/db/schema';
import { monthKey } from '@/lib/utils/dates';
import type { IncidentType, Severity, VerificationStatus } from '@/types';

/**
 * Every figure on the public site is computed from the database here — no
 * hardcoded numbers anywhere in the components (spec §58).
 */

export interface CountBucket {
  key: string;
  label: string;
  value: number;
}

export interface StatsBundle {
  totalPublished: number;
  currentYear: number;
  countThisYear: number;
  countPreviousYear: number;
  byType: CountBucket[];
  byVerification: CountBucket[];
  bySeverity: CountBucket[];
  bySector: CountBucket[];
  byProvince: CountBucket[];
  byActor: CountBucket[];
  /** Confidence mix over the period; the null bucket is kept as "not assessed". */
  byConfidence: CountBucket[];
  monthly: CountBucket[];
  /** Every published year, oldest first — the annual variation series. */
  byYear: CountBucket[];
  /** Busiest month of the period. Null when the period holds no incident. */
  peakMonth: CountBucket | null;
  /** Mean incidents per month over the months the period actually covers. */
  monthlyAverage: number;
  organisationCount: number;
  actorCount: number;
}

function incidentDate(): SQL<number> {
  return sql<number>`coalesce(${incidents.attackDate}, ${incidents.publishedAt}, ${incidents.discoveredDate}, ${incidents.createdAt})`;
}

const epoch = (value: Date): number => Math.floor(value.getTime() / 1000);
const monthBucket = (): SQL<string> => sql<string>`strftime('%Y-%m', ${incidentDate()}, 'unixepoch')`;
const yearBucket = (): SQL<string> => sql<string>`strftime('%Y', ${incidentDate()}, 'unixepoch')`;

function publishedIn(from: Date | null, to: Date | null = null): SQL | undefined {
  const conditions: SQL[] = [eq(incidents.status, 'PUBLISHED')];
  if (from) conditions.push(gte(incidentDate(), epoch(from)));
  if (to) conditions.push(lte(incidentDate(), epoch(to)));
  return and(...conditions);
}

export interface StatsRange {
  from: Date;
  to: Date;
}

export async function getStats(
  period: PeriodKey = '365d',
  range?: StatsRange,
): Promise<StatsBundle> {
  const db = await getDb();
  const from = range?.from ?? periodStart(period);
  const to = range?.to ?? null;
  const where = publishedIn(from, to);
  const now = new Date();
  const currentYear = now.getUTCFullYear();

  const [
    totalRow,
    typeRows,
    verificationRows,
    severityRows,
    sectorRows,
    provinceRows,
    actorRows,
    confidenceRows,
    monthlyRows,
    yearRows,
    orgCountRow,
    actorCountRow,
  ] = await Promise.all([
    db.select({ value: sql<number>`count(*)` }).from(incidents).where(where),
    db
      .select({ key: incidents.incidentType, value: sql<number>`count(*)` })
      .from(incidents)
      .where(where)
      .groupBy(incidents.incidentType)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({ key: incidents.verificationStatus, value: sql<number>`count(*)` })
      .from(incidents)
      .where(where)
      .groupBy(incidents.verificationStatus)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({ key: incidents.severity, value: sql<number>`count(*)` })
      .from(incidents)
      .where(where)
      .groupBy(incidents.severity)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({ key: organizations.sector, value: sql<number>`count(*)` })
      .from(incidents)
      .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
      .where(where)
      .groupBy(organizations.sector)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({ key: incidents.province, value: sql<number>`count(*)` })
      .from(incidents)
      .where(where)
      .groupBy(incidents.province)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({ key: threatActors.name, slug: threatActors.slug, value: sql<number>`count(*)` })
      .from(incidents)
      .innerJoin(threatActors, eq(threatActors.id, incidents.threatActorId))
      .where(where)
      .groupBy(threatActors.name, threatActors.slug)
      .orderBy(desc(sql`count(*)`))
      .limit(10),
    db
      .select({ key: incidents.claimConfidence, value: sql<number>`count(*)` })
      .from(incidents)
      .where(where)
      .groupBy(incidents.claimConfidence)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({
        key: monthBucket(),
        value: sql<number>`count(*)`,
      })
      .from(incidents)
      .where(where)
      .groupBy(monthBucket())
      .orderBy(monthBucket()),
    db
      .select({
        key: yearBucket(),
        value: sql<number>`count(*)`,
      })
      .from(incidents)
      .where(eq(incidents.status, 'PUBLISHED'))
      .groupBy(yearBucket()),
    db
      .select({ value: sql<number>`count(distinct ${incidents.organizationId})` })
      .from(incidents)
      .where(and(eq(incidents.status, 'PUBLISHED'), sql`${incidents.organizationId} is not null`)),
    db
      .select({ value: sql<number>`count(distinct ${incidents.threatActorId})` })
      .from(incidents)
      .where(and(eq(incidents.status, 'PUBLISHED'), sql`${incidents.threatActorId} is not null`)),
  ]);

  const yearMap = new Map(yearRows.map((r) => [r.key, r.value]));
  const monthly = fillMonths(monthlyRows, from, to ?? now);
  const peakMonth = monthly.reduce<CountBucket | null>(
    (best, bucket) => (best === null || bucket.value > best.value ? bucket : best),
    null,
  );

  return {
    totalPublished: totalRow[0]?.value ?? 0,
    currentYear,
    countThisYear: yearMap.get(String(currentYear)) ?? 0,
    countPreviousYear: yearMap.get(String(currentYear - 1)) ?? 0,
    byType: typeRows.map((r) => ({ key: r.key, label: r.key, value: r.value })),
    byVerification: verificationRows.map((r) => ({ key: r.key, label: r.key, value: r.value })),
    bySeverity: severityRows.map((r) => ({ key: r.key, label: r.key, value: r.value })),
    bySector: sectorRows
      .filter((r) => r.key)
      .map((r) => ({ key: r.key as string, label: r.key as string, value: r.value })),
    byProvince: provinceRows
      .filter((r) => r.key)
      .map((r) => ({ key: r.key as string, label: r.key as string, value: r.value })),
    byActor: actorRows.map((r) => ({ key: r.slug, label: r.key, value: r.value })),
    // A record nobody has rated is reported as such rather than folded into
    // LOW: "we have not looked" and "we looked and doubt it" are not the same.
    byConfidence: confidenceRows.map((r) => ({
      key: r.key ?? 'UNASSESSED',
      label: r.key ?? 'Not assessed',
      value: r.value,
    })),
    monthly,
    byYear: yearRows
      .slice()
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((r) => ({ key: r.key, label: r.key, value: r.value })),
    peakMonth: peakMonth && peakMonth.value > 0 ? peakMonth : null,
    monthlyAverage:
      monthly.length === 0
        ? 0
        : Math.round(
            (monthly.reduce((total, bucket) => total + bucket.value, 0) / monthly.length) * 10,
          ) / 10,
    organisationCount: orgCountRow[0]?.value ?? 0,
    actorCount: actorCountRow[0]?.value ?? 0,
  };
}

/** Months with no incidents must still appear so the bar chart has no gaps. */
function fillMonths(
  rows: { key: string; value: number }[],
  from: Date | null,
  now: Date,
): CountBucket[] {
  const found = new Map(rows.map((r) => [r.key, r.value]));
  if (rows.length === 0 && !from) return [];

  const first = from ?? parseMonth(rows[0]?.key) ?? now;
  const cursor = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const out: CountBucket[] = [];

  while (cursor <= end && out.length < 60) {
    const key = monthKey(cursor);
    out.push({ key, label: key, value: found.get(key) ?? 0 });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return out;
}

function parseMonth(key: string | undefined): Date | null {
  if (!key) return null;
  const [year, month] = key.split('-').map(Number);
  if (!year || !month) return null;
  return new Date(Date.UTC(year, month - 1, 1));
}

/** Compact figures for the homepage KPI strip. */
export interface HomepageKpis {
  year: number;
  incidentsThisYear: number;
  incidentsSince2025: number;
  ransomwareThisYear: number;
  dataBreachesThisYear: number;
  organisations: number;
  deltaVsPreviousYear: number | null;
  monthlySparkline: number[];
}

export async function getHomepageKpis(): Promise<HomepageKpis> {
  const db = await getDb();
  const now = new Date();
  const year = now.getUTCFullYear();
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const previousStart = new Date(Date.UTC(year - 1, 0, 1));
  const trackingStart = new Date(Date.UTC(2025, 0, 1));

  const countFor = async (extra?: SQL, from: Date = yearStart, to?: Date): Promise<number> => {
    const clauses: SQL[] = [eq(incidents.status, 'PUBLISHED'), gte(incidentDate(), epoch(from))];
    if (to) clauses.push(sql`${incidentDate()} < ${epoch(to)}`);
    if (extra) clauses.push(extra);
    const [row] = await db
      .select({ value: sql<number>`count(*)` })
      .from(incidents)
      .where(and(...clauses));
    return row?.value ?? 0;
  };

  const [total, since2025, ransomware, breaches, previous, orgs, monthly] = await Promise.all([
    countFor(),
    countFor(undefined, trackingStart),
    countFor(eq(incidents.incidentType, 'RANSOMWARE')),
    countFor(eq(incidents.incidentType, 'DATA_BREACH')),
    countFor(undefined, previousStart, yearStart),
    db
      .select({ value: sql<number>`count(distinct ${incidents.organizationId})` })
      .from(incidents)
      .where(and(eq(incidents.status, 'PUBLISHED'), sql`${incidents.organizationId} is not null`)),
    db
      .select({
        key: monthBucket(),
        value: sql<number>`count(*)`,
      })
      .from(incidents)
      .where(and(eq(incidents.status, 'PUBLISHED'), gte(incidentDate(), epoch(yearStart))))
      .groupBy(monthBucket())
      .orderBy(monthBucket()),
  ]);

  const sparkline = fillMonths(monthly, yearStart, now).map((b) => b.value);

  return {
    year,
    incidentsThisYear: total,
    incidentsSince2025: since2025,
    ransomwareThisYear: ransomware,
    dataBreachesThisYear: breaches,
    organisations: orgs[0]?.value ?? 0,
    deltaVsPreviousYear: previous === 0 ? null : Math.round(((total - previous) / previous) * 100),
    monthlySparkline: sparkline,
  };
}

/** "Threat pulse" — incident counts by type over a rolling window (spec §20). */
export async function getThreatPulse(days = 30): Promise<CountBucket[]> {
  const db = await getDb();
  const from = new Date(Date.now() - days * 86_400_000);
  const rows = await db
    .select({ key: incidents.incidentType, value: sql<number>`count(*)` })
    .from(incidents)
    .where(and(eq(incidents.status, 'PUBLISHED'), gte(incidentDate(), epoch(from))))
    .groupBy(incidents.incidentType)
    .orderBy(desc(sql`count(*)`));
  return rows.map((r) => ({ key: r.key, label: r.key, value: r.value }));
}

/** Geolocated published incidents for the map page. */
export interface MapPoint {
  id: string;
  slug: string;
  title: string;
  city: string | null;
  province: string | null;
  latitude: number;
  longitude: number;
  incidentType: IncidentType;
  severity: Severity;
  verificationStatus: VerificationStatus;
  date: Date | null;
  organisationName: string | null;
  sector: string | null;
}

export async function getMapPoints(): Promise<MapPoint[]> {
  const db = await getDb();
  const rows = await db
    .select({
      id: incidents.id,
      slug: incidents.slug,
      title: incidents.title,
      city: incidents.city,
      province: incidents.province,
      latitude: incidents.latitude,
      longitude: incidents.longitude,
      incidentType: incidents.incidentType,
      severity: incidents.severity,
      verificationStatus: incidents.verificationStatus,
      date: incidentDate(),
      organisationName: organizations.name,
      sector: organizations.sector,
    })
    .from(incidents)
    .leftJoin(organizations, eq(organizations.id, incidents.organizationId))
    .where(
      and(
        eq(incidents.status, 'PUBLISHED'),
        sql`${incidents.latitude} is not null and ${incidents.longitude} is not null`,
      ),
    )
    .orderBy(desc(incidentDate()));

  return rows.map((row) => ({
    ...row,
    latitude: row.latitude as number,
    longitude: row.longitude as number,
    date: row.date ? new Date(row.date * 1000) : null,
  }));
}
