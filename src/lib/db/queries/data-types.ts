import { asc, desc, eq, inArray, sql } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { dataTypes, incidentDataTypes, incidents } from '@/lib/db/schema';
import { stableId } from '@/lib/utils/hash';
import type { DataType } from '@/types';

/** Reads and writes over the compromised-data vocabulary. */

export async function listDataTypes(): Promise<DataType[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(dataTypes)
    .orderBy(asc(dataTypes.category), asc(dataTypes.labelEn));
  return rows as DataType[];
}

export function dataTypeId(slug: string): string {
  return stableId('dt', slug);
}

/**
 * Replaces the data types attached to an incident. Unknown slugs are ignored
 * rather than created: the vocabulary is curated in config/data-types.ts, not
 * grown from free text, which is what keeps the statistics comparable.
 */
export async function setIncidentDataTypes(incidentId: string, slugs: string[]): Promise<void> {
  const db = await getDb();
  await db.delete(incidentDataTypes).where(eq(incidentDataTypes.incidentId, incidentId));

  const wanted = [...new Set(slugs.filter(Boolean))];
  if (wanted.length === 0) return;

  const known = await db
    .select({ id: dataTypes.id, slug: dataTypes.slug })
    .from(dataTypes)
    .where(inArray(dataTypes.slug, wanted.slice(0, 60)));
  if (known.length === 0) return;

  await db
    .insert(incidentDataTypes)
    .values(known.map((row) => ({ incidentId, dataTypeId: row.id })))
    .onConflictDoNothing();
}

export interface DataTypeExposure {
  slug: string;
  /** All three labels: the caller picks one with i18n/vocabulary#dataTypeLabel. */
  labelEn: string;
  labelFr: string;
  labelNl: string;
  category: string;
  special: boolean;
  incidentCount: number;
  /** Share of published incidents that exposed this category, 0-100. */
  share: number;
}

/**
 * How often each category appears across published incidents — the "most
 * exposed data" ranking. Counted over incidents that actually declare at least
 * one category, so the share is not diluted by records nobody has qualified yet.
 */
export async function getDataTypeExposure(limit = 12): Promise<DataTypeExposure[]> {
  const db = await getDb();

  const [totalRow] = await db
    .select({ value: sql<number>`count(distinct ${incidentDataTypes.incidentId})` })
    .from(incidentDataTypes)
    .innerJoin(incidents, eq(incidents.id, incidentDataTypes.incidentId))
    .where(eq(incidents.status, 'PUBLISHED'));

  const total = totalRow?.value ?? 0;
  if (total === 0) return [];

  const rows = await db
    .select({
      slug: dataTypes.slug,
      labelEn: dataTypes.labelEn,
      labelFr: dataTypes.labelFr,
      labelNl: dataTypes.labelNl,
      category: dataTypes.category,
      special: dataTypes.special,
      incidentCount: sql<number>`count(distinct ${incidentDataTypes.incidentId})`,
    })
    .from(incidentDataTypes)
    .innerJoin(dataTypes, eq(dataTypes.id, incidentDataTypes.dataTypeId))
    .innerJoin(incidents, eq(incidents.id, incidentDataTypes.incidentId))
    .where(eq(incidents.status, 'PUBLISHED'))
    .groupBy(
      dataTypes.slug,
      dataTypes.labelEn,
      dataTypes.labelFr,
      dataTypes.labelNl,
      dataTypes.category,
      dataTypes.special,
    )
    .orderBy(desc(sql`count(distinct ${incidentDataTypes.incidentId})`))
    .limit(limit);

  return rows.map((row) => ({
    ...row,
    special: Boolean(row.special),
    share: Math.round((row.incidentCount / total) * 100),
  }));
}
