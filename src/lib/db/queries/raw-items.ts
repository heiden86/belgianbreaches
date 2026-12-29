import { and, desc, eq, gte, inArray, ilike, isNull, or, sql, type SQL } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { atOrAfter, atOrBefore, normalizePagination, toPaged, visibleRawItem, type Paged, type Pagination, type RawItemFilters } from '@/lib/db/filters';
import { incidents, rawFeedItems, sources } from '@/lib/db/schema';
import type { RawFeedItem, RawFeedItemWithSource, RawItemStatus, Source } from '@/types';

/** Raw inbox reads and writes (spec §11). */

/**
 * D1 rejects any statement carrying more than 100 bound parameters, so every
 * query built from a variable-length list has to be split. Postgres had no such
 * ceiling, which is why these were single statements before the migration —
 * ransomware.live alone returns ~180 items per poll.
 */
const D1_MAX_BOUND_PARAMS = 100;

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function buildConditions(filters: RawItemFilters): SQL[] {
  const conditions: SQL[] = [];
  if (filters.sourceSlug) conditions.push(eq(sources.slug, filters.sourceSlug));
  if (filters.sourceType) conditions.push(eq(sources.type, filters.sourceType));
  if (filters.statuses?.length) conditions.push(inArray(rawFeedItems.status, filters.statuses));
  if (filters.possibleDuplicate !== undefined) {
    conditions.push(eq(rawFeedItems.possibleDuplicate, filters.possibleDuplicate));
  }
  if (filters.countryCode) conditions.push(eq(rawFeedItems.countryCode, filters.countryCode));
  if (filters.minScore !== undefined) {
    conditions.push(gte(rawFeedItems.belgiumScore, filters.minScore));
  }
  if (filters.from) conditions.push(atOrAfter(rawItemDate(), filters.from));
  if (filters.to) conditions.push(atOrBefore(rawItemDate(), filters.to));
  if (filters.search) {
    const needle = `%${filters.search.trim()}%`;
    const clause = or(
      ilike(rawFeedItems.title, needle),
      ilike(rawFeedItems.description, needle),
      ilike(rawFeedItems.domain, needle),
    );
    if (clause) conditions.push(clause);
  }
  return conditions;
}

/** Source publication date when present, otherwise the collection date. */
function rawItemDate(): SQL<Date> {
  return sql<Date>`coalesce(${rawFeedItems.publishedAt}, ${rawFeedItems.discoveredAt})`;
}

export async function listRawItems(
  filters: RawItemFilters = {},
  pagination?: Partial<Pagination>,
): Promise<Paged<RawFeedItemWithSource>> {
  const db = await getDb();
  const page = normalizePagination(pagination);
  const conditions = buildConditions(filters);
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = await db
    .select({ item: rawFeedItems, source: sources })
    .from(rawFeedItems)
    .leftJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .where(where)
    .orderBy(desc(rawFeedItems.belgiumScore), desc(rawFeedItems.discoveredAt))
    .limit(page.perPage)
    .offset((page.page - 1) * page.perPage);

  const [countRow] = await db
    .select({ value: sql<number>`count(*)` })
    .from(rawFeedItems)
    .leftJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .where(where);

  const items = rows.map((row) => ({
    ...(row.item as RawFeedItem),
    source: (row.source as Source | null) ?? null,
  }));

  return toPaged(items, countRow?.value ?? 0, page);
}

export async function getRawItem(id: string): Promise<RawFeedItemWithSource | null> {
  const db = await getDb();
  const [row] = await db
    .select({ item: rawFeedItems, source: sources })
    .from(rawFeedItems)
    .leftJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .where(eq(rawFeedItems.id, id))
    .limit(1);
  if (!row) return null;
  return { ...(row.item as RawFeedItem), source: (row.source as Source | null) ?? null };
}

export type RawItemInput = Omit<RawFeedItem, 'createdAt' | 'updatedAt'>;

/** Bulk insert; rows whose (source, externalId) already exists are skipped. */
export async function insertRawItems(items: RawItemInput[]): Promise<RawFeedItem[]> {
  if (items.length === 0) return [];
  const db = await getDb();
  const now = new Date();
  const rows = items.map((item) => ({ ...item, createdAt: now, updatedAt: now }));

  // Each row binds one parameter per column, so the batch size follows from the
  // column count rather than being a fixed number.
  const columns = Math.max(1, Object.keys(rows[0] ?? {}).length);
  const rowsPerStatement = Math.max(1, Math.floor(D1_MAX_BOUND_PARAMS / columns));

  const created: RawFeedItem[] = [];
  for (const batch of chunk(rows, rowsPerStatement)) {
    const inserted = await db
      .insert(rawFeedItems)
      .values(batch)
      .onConflictDoNothing({ target: [rawFeedItems.sourceId, rawFeedItems.externalId] })
      .returning();
    created.push(...(inserted as RawFeedItem[]));
  }
  return created;
}

export async function updateRawItem(
  id: string,
  patch: Partial<RawItemInput>,
): Promise<RawFeedItem | null> {
  const db = await getDb();
  const [row] = await db
    .update(rawFeedItems)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(rawFeedItems.id, id))
    .returning();
  return (row as RawFeedItem) ?? null;
}

/**
 * Delete a collected item.
 *
 * Refuses a row a record was built from. Two reasons, and the second is the
 * one that made this a guard rather than a comment:
 *
 *  - It is the record's provenance. Deleting it leaves the published page
 *    citing a source trail that no longer exists.
 *  - Public visibility of the rows *flagged against* it is derived from it. A
 *    withdrawn record keeps its siblings hidden by pointing at this row and
 *    finding a record that is not public; delete the row and the subquery
 *    finds nothing, which reads as nothing to hide, and a name comes back onto
 *    the live feed after someone asked for it to come down.
 *
 * The editor's route for this is to delete the record, which writes a
 * suppression tombstone and takes the whole thing down together.
 */
export async function deleteRawItem(id: string): Promise<void> {
  const db = await getDb();
  // The condition is part of the delete rather than a check before it: a
  // promotion landing in between would otherwise pass the check and delete a
  // row that had become a record's provenance.
  const deleted = await db
    .delete(rawFeedItems)
    .where(and(eq(rawFeedItems.id, id), isNull(rawFeedItems.incidentId)))
    .returning({ id: rawFeedItems.id });
  if (deleted.length > 0) return;

  const [row] = await db
    .select({ id: rawFeedItems.id })
    .from(rawFeedItems)
    .where(eq(rawFeedItems.id, id));
  if (row) {
    throw new Error(
      'This item was promoted to a record. Delete the record instead -- removing the item ' +
        'would strip the record of its provenance and un-hide anything flagged against it.',
    );
  }
  // Already gone: deleting what is not there is the caller's intended state.
}

export async function countRawByStatus(): Promise<Record<RawItemStatus, number>> {
  const db = await getDb();
  const rows = await db
    .select({ status: rawFeedItems.status, value: sql<number>`count(*)` })
    .from(rawFeedItems)
    .groupBy(rawFeedItems.status);
  const base: Record<RawItemStatus, number> = {
    NEW: 0,
    REVIEWING: 0,
    ACCEPTED: 0,
    IGNORED: 0,
    IRRELEVANT: 0,
    MERGED: 0,
  };
  for (const row of rows) base[row.status] = row.value;
  return base;
}

export async function countPossibleDuplicates(): Promise<number> {
  const db = await getDb();
  const [row] = await db
    .select({ value: sql<number>`count(*)` })
    .from(rawFeedItems)
    .where(and(eq(rawFeedItems.possibleDuplicate, true), eq(rawFeedItems.status, 'NEW')));
  return row?.value ?? 0;
}

/**
 * The candidate window used by the deduplicator: recent items from any source,
 * capped so the comparison stays cheap.
 */
export async function recentItemsForDedupe(withinDays = 21, limit = 500): Promise<RawFeedItem[]> {
  const db = await getDb();
  const since = new Date(Date.now() - withinDays * 86_400_000);
  const rows = await db
    .select()
    .from(rawFeedItems)
    .where(gte(rawFeedItems.discoveredAt, since))
    .orderBy(desc(rawFeedItems.discoveredAt))
    .limit(limit);
  return rows as RawFeedItem[];
}

export async function findExistingExternalIds(
  sourceId: string,
  externalIds: string[],
): Promise<Set<string>> {
  if (externalIds.length === 0) return new Set();
  const db = await getDb();
  const found = new Set<string>();

  // One parameter is spent on the source id; the rest carry the list.
  for (const batch of chunk(externalIds, D1_MAX_BOUND_PARAMS - 1)) {
    const rows = await db
      .select({ externalId: rawFeedItems.externalId })
      .from(rawFeedItems)
      .where(and(eq(rawFeedItems.sourceId, sourceId), inArray(rawFeedItems.externalId, batch)));
    for (const row of rows) found.add(row.externalId);
  }

  return found;
}

/**
 * Items coming from sources flagged as an "alerts" stream (CCB advisories,
 * Safeonweb). They are national warnings, not Belgian incidents (spec §9-B).
 */
export async function listAlertItems(limit = 40): Promise<RawFeedItemWithSource[]> {
  const db = await getDb();
  const rows = await db
    .select({ item: rawFeedItems, source: sources })
    .from(rawFeedItems)
    .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .where(
      and(
        sql`${sources.config} ->> 'stream' = 'alerts'`,
        sql`${rawFeedItems.externalId} not ilike 'demo-%'`,
      ),
    )
    .orderBy(desc(sql`coalesce(${rawFeedItems.publishedAt}, ${rawFeedItems.discoveredAt})`))
    .limit(limit);
  return rows.map((row) => ({
    ...(row.item as RawFeedItem),
    source: (row.source as Source | null) ?? null,
  }));
}

export async function lastDiscoveredAt(): Promise<Date | null> {
  const db = await getDb();
  const [row] = await db
    .select({ value: sql<Date | null>`max(${rawFeedItems.discoveredAt})` })
    .from(rawFeedItems);
  return row?.value ? new Date(row.value) : null;
}

/**
 * Publications from the data-protection authority (APD / GBA).
 *
 * Kept in its own stream rather than folded into the alerts feed: an
 * enforcement decision is neither a national warning nor a Belgian incident,
 * and presenting it as either would misstate what it is.
 */
export async function listRegulatorItems(limit = 60): Promise<RawFeedItemWithSource[]> {
  const db = await getDb();
  const rows = await db
    .select({ item: rawFeedItems, source: sources })
    .from(rawFeedItems)
    .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
    .leftJoin(incidents, eq(incidents.id, rawFeedItems.incidentId))
    // This public list had no editorial gate at all: every regulator row
    // showed whatever an editor had decided about it, demonstration fixtures
    // included. Published decisions are less fraught than criminal claims, but
    // an item pulled for being wrongly matched to an organisation stayed up,
    // which is the same failure the other feeds were fixed for.
    .where(and(sql`${sources.config} ->> 'stream' = 'regulator'`, visibleRawItem()))
    .orderBy(desc(sql`coalesce(${rawFeedItems.publishedAt}, ${rawFeedItems.discoveredAt})`))
    .limit(limit);

  return rows.map((row) => ({
    ...(row.item as RawFeedItem),
    source: (row.source as Source | null) ?? null,
  }));
}

export interface RegulatorStats {
  /** Publications per calendar year, oldest first. */
  byYear: { key: string; value: number }[];
  /** Counts per act kind, as recorded by the connector. */
  byKind: { key: string; value: number }[];
  total: number;
}

/**
 * Counts over the regulator stream.
 *
 * Grouped on the JSON `decision_kind` the connector wrote rather than on the
 * title, so a change in the authority's wording shows up in one place — the
 * connector — instead of silently reshaping this chart.
 */
export async function getRegulatorStats(): Promise<RegulatorStats> {
  const db = await getDb();
  const year = sql<string>`to_char(coalesce(${rawFeedItems.publishedAt}, ${rawFeedItems.discoveredAt}) at time zone 'UTC', 'YYYY')`;
  const kind = sql<string>`${rawFeedItems.rawPayload} ->> 'decision_kind'`;
  const stream = sql`${sources.config} ->> 'stream' = 'regulator'`;

  const [yearRows, kindRows, totalRow] = await Promise.all([
    db
      .select({ key: year, value: sql<number>`count(*)` })
      .from(rawFeedItems)
      .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
      .where(stream)
      .groupBy(year)
      .orderBy(year),
    db
      .select({ key: kind, value: sql<number>`count(*)` })
      .from(rawFeedItems)
      .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
      .where(stream)
      .groupBy(kind)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({ value: sql<number>`count(*)` })
      .from(rawFeedItems)
      .innerJoin(sources, eq(sources.id, rawFeedItems.sourceId))
      .where(stream),
  ]);

  return {
    byYear: yearRows.filter((row) => row.key !== null),
    byKind: kindRows.map((row) => ({ key: row.key ?? 'OTHER', value: row.value })),
    total: totalRow[0]?.value ?? 0,
  };
}
