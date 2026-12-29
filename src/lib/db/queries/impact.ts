import { and, desc, eq, isNotNull, sql } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { atOrAfter } from '@/lib/db/filters';
import { incidents, organizations } from '@/lib/db/schema';
import type { ImpactBasis } from '@/types';

/**
 * Human-impact aggregates.
 *
 * The whole point of this module is that it refuses to produce one big number.
 * An attacker's own victim count and a figure the organisation confirmed are
 * different kinds of fact, and adding them together produces a headline that
 * cannot be defended. Every total here is reported per basis, and the callers
 * are expected to show that breakdown rather than hide it.
 */

export interface ImpactByBasis {
  basis: ImpactBasis;
  incidentCount: number;
  peopleImpacted: number;
}

export interface ImpactStats {
  /** Per-basis totals — never summed into a single headline. */
  byBasis: ImpactByBasis[];
  /** Incidents carrying a figure at all. */
  quantifiedIncidents: number;
  /** Published incidents with no figure; the honest denominator. */
  unquantifiedIncidents: number;
  medianImpact: number | null;
  p95Impact: number | null;
  largest: ImpactedIncident[];
}

export interface ImpactedIncident {
  slug: string;
  title: string;
  organisationName: string | null;
  peopleImpacted: number;
  basis: ImpactBasis;
  date: Date | null;
}

function incidentDate() {
  return sql<Date>`coalesce(${incidents.attackDate}, ${incidents.publishedAt}, ${incidents.discoveredDate}, ${incidents.createdAt})`;
}

function published(from?: Date) {
  const base = eq(incidents.status, 'PUBLISHED');
  if (!from) return base;
  return and(base, atOrAfter(incidentDate(), from));
}

/**
 * Percentile over the quantified incidents, computed in JS.
 *
 * SQLite has no percentile function, and the alternative — a correlated
 * subquery counting rows below each value — is quadratic. The set is bounded by
 * the number of incidents carrying a figure, which stays small enough to sort
 * in memory for a long time.
 */
function percentile(sorted: number[], fraction: number): number | null {
  if (sorted.length === 0) return null;
  const index = Math.min(sorted.length - 1, Math.floor(sorted.length * fraction));
  return sorted[index] ?? null;
}

export async function getImpactStats(from?: Date, topN = 8): Promise<ImpactStats> {
  const db = await getDb();
  const where = published(from);

  const [basisRows, values, largest, totalRow] = await Promise.all([
    db
      .select({
        basis: incidents.peopleImpactedBasis,
        incidentCount: sql<number>`count(*)`,
        peopleImpacted: sql<number>`sum(${incidents.peopleImpacted})`,
      })
      .from(incidents)
      .where(and(where, isNotNull(incidents.peopleImpacted)))
      .groupBy(incidents.peopleImpactedBasis),

    db
      .select({ value: incidents.peopleImpacted })
      .from(incidents)
      .where(and(where, isNotNull(incidents.peopleImpacted)))
      .orderBy(incidents.peopleImpacted),

    db
      .select({
        slug: incidents.slug,
        title: incidents.title,
        organisationName: organizations.name,
        peopleImpacted: incidents.peopleImpacted,
        basis: incidents.peopleImpactedBasis,
        date: incidentDate(),
      })
      .from(incidents)
      .leftJoin(organizations, eq(organizations.id, incidents.organizationId))
      .where(and(where, isNotNull(incidents.peopleImpacted)))
      .orderBy(desc(incidents.peopleImpacted))
      .limit(topN),

    db.select({ value: sql<number>`count(*)` }).from(incidents).where(where),
  ]);

  const sorted = values
    .map((row) => row.value)
    .filter((value): value is number => typeof value === 'number')
    .sort((a, b) => a - b);

  return {
    byBasis: basisRows
      .filter((row): row is typeof row & { basis: ImpactBasis } => row.basis !== null)
      .map((row) => ({
        basis: row.basis,
        incidentCount: row.incidentCount,
        peopleImpacted: row.peopleImpacted ?? 0,
      }))
      .sort((a, b) => b.peopleImpacted - a.peopleImpacted),
    quantifiedIncidents: sorted.length,
    unquantifiedIncidents: Math.max(0, (totalRow[0]?.value ?? 0) - sorted.length),
    medianImpact: percentile(sorted, 0.5),
    p95Impact: percentile(sorted, 0.95),
    largest: largest.map((row) => ({
      slug: row.slug,
      title: row.title,
      organisationName: row.organisationName,
      peopleImpacted: row.peopleImpacted ?? 0,
      basis: (row.basis ?? 'ESTIMATED') as ImpactBasis,
      date: row.date ? new Date(row.date) : null,
    })),
  };
}

/** Confirmed-only total for the year, used by the homepage KPI strip. */
export async function getConfirmedImpactThisYear(): Promise<number> {
  const db = await getDb();
  const yearStart = new Date(Date.UTC(new Date().getUTCFullYear(), 0, 1));
  const [row] = await db
    .select({ value: sql<number>`sum(${incidents.peopleImpacted})` })
    .from(incidents)
    .where(and(published(yearStart), eq(incidents.peopleImpactedBasis, 'CONFIRMED')));
  return row?.value ?? 0;
}
