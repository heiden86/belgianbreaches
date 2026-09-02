import { and, desc, eq, gte, inArray, like, lte, or, sql, type SQL } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import {
  normalizePagination,
  toPaged,
  type Paged,
  type Pagination,
  type RawItemFilters,
} from '@/lib/db/filters';
import { rawFeedItems, sources } from '@/lib/db/schema';
import type { RawFeedItem, RawFeedItemWithSource, RawItemStatus, Source } from '@/types';

/** Raw inbox reads and writes (spec §11). */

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
  if (filters.from) conditions.push(gte(rawItemDate(), epoch(filters.from)));
  if (filters.to) conditions.push(lte(rawItemDate(), epoch(filters.to)));
  if (filters.search) {
    const needle = `%${filters.search.trim()}%`;
    const clause = or(
      like(rawFeedItems.title, needle),
      like(rawFeedItems.description, needle),
      like(rawFeedItems.domain, needle),
    );
    if (clause) conditions.push(clause);
  }
  return conditions;
}

/** Source publication date when present, otherwise the collection date. */
function rawItemDate(): SQL<number> {
  return sql<number>`coalesce(${rawFeedItems.publishedAt}, ${rawFeedItems.discoveredAt})`;
}

const epoch = (value: Date): number => Math.floor(value.getTime() / 1000);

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
  const created = await db
    .insert(rawFeedItems)
    .values(items.map((item) => ({ ...item, createdAt: now, updatedAt: now })))
    .onConflictDoNothing({ target: [rawFeedItems.sourceId, rawFeedItems.externalId] })
    .returning();
  return created as RawFeedItem[];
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

export async function deleteRawItem(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(rawFeedItems).where(eq(rawFeedItems.id, id));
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
  const rows = await db
    .select({ externalId: rawFeedItems.externalId })
    .from(rawFeedItems)
    .where(and(eq(rawFeedItems.sourceId, sourceId), inArray(rawFeedItems.externalId, externalIds)));
  return new Set(rows.map((r) => r.externalId));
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
    .where(sql`${sources.config} ->> 'stream' = 'alerts'`)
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
    .select({ value: sql<number | null>`max(${rawFeedItems.discoveredAt})` })
    .from(rawFeedItems);
  return row?.value ? new Date(row.value * 1000) : null;
}
