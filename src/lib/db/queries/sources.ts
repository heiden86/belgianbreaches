import { and, desc, eq, gte, isNotNull, sql } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { ingestionRuns, rawFeedItems, sources } from '@/lib/db/schema';
import { randomId, stableId } from '@/lib/utils/hash';
import type { IngestionRun, IngestionStatus, Source, SourcePublishes } from '@/types';

/** Source registry + ingestion-run bookkeeping (spec §33, §36). */

export async function listSources(options: { enabledOnly?: boolean } = {}): Promise<Source[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(sources)
    .where(options.enabledOnly ? eq(sources.enabled, true) : undefined)
    .orderBy(sources.name);
  return rows as Source[];
}

export async function getSourceById(id: string): Promise<Source | null> {
  const db = await getDb();
  const [row] = await db.select().from(sources).where(eq(sources.id, id)).limit(1);
  return (row as Source) ?? null;
}

export async function getSourceBySlug(slug: string): Promise<Source | null> {
  const db = await getDb();
  const [row] = await db.select().from(sources).where(eq(sources.slug, slug)).limit(1);
  return (row as Source) ?? null;
}

export type SourceInput = Omit<
  Source,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'consecutiveErrors'
  | 'lastRunAt'
  | 'lastSuccessAt'
  | 'lastErrorMessage'
  | 'publishes'
> & {
  id?: string;
  /**
   * Optional: a source reports incidents unless it says otherwise. Making the
   * admin form answer this for every new feed would be asking a question that
   * has the same answer almost every time, and a wrong default here is visible
   * immediately — the feed either carries incidents or it does not.
   */
  publishes?: SourcePublishes;
};

export async function createSource(input: SourceInput): Promise<Source> {
  const db = await getDb();
  const now = new Date();
  const [row] = await db
    .insert(sources)
    .values({
      ...input,
      id: input.id ?? stableId('src', input.slug),
      consecutiveErrors: 0,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return row as Source;
}

export async function updateSource(id: string, patch: Partial<SourceInput>): Promise<Source | null> {
  const db = await getDb();
  const [row] = await db
    .update(sources)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(sources.id, id))
    .returning();
  return (row as Source) ?? null;
}

/**
 * Delete a source.
 *
 * Refuses one whose items became records. `raw_feed_items.source_id` cascades,
 * so this would otherwise delete every row the source collected -- including
 * the ones published records were built from -- and walk straight past the
 * guard in deleteRawItem. Same reasoning as there: those rows are provenance,
 * and the rows flagged against them stay hidden only while they exist.
 *
 * Disabling the source stops it collecting and keeps its history.
 */
export async function deleteSource(id: string): Promise<void> {
  const db = await getDb();
  await db.transaction(async (tx) => {
    // Lock every row of the source, not just the promoted ones: a row becomes
    // promoted by being updated, so locking only the rows that already carry
    // an incident id would leave exactly the row that is about to become one
    // free to change under the check. Putting the condition in the delete's
    // WHERE narrows the window but does not close it -- under READ COMMITTED
    // an uncommitted promotion is invisible to a NOT EXISTS. These are
    // admin-only operations on one source at a time, so the lock is cheap.
    await tx
      .select({ id: rawFeedItems.id })
      .from(rawFeedItems)
      .where(eq(rawFeedItems.sourceId, id))
      .for('update');

    const [promoted] = await tx
      .select({ id: rawFeedItems.id })
      .from(rawFeedItems)
      .where(and(eq(rawFeedItems.sourceId, id), isNotNull(rawFeedItems.incidentId)))
      .limit(1);
    if (promoted) {
      throw new Error(
        'Items from this source were promoted to records. Disable the source instead -- ' +
          'deleting it would take those records’ provenance with it.',
      );
    }

    await tx.delete(sources).where(eq(sources.id, id));
  });
}

/**
 * Records the outcome of a poll on the source row itself so the admin can show
 * health without aggregating the run table on every render.
 */
export async function recordSourceOutcome(
  id: string,
  outcome: { ok: boolean; errorMessage?: string | null; at?: Date },
): Promise<void> {
  const db = await getDb();
  const at = outcome.at ?? new Date();
  if (outcome.ok) {
    await db
      .update(sources)
      .set({
        lastRunAt: at,
        lastSuccessAt: at,
        consecutiveErrors: 0,
        lastErrorMessage: null,
        updatedAt: at,
      })
      .where(eq(sources.id, id));
    return;
  }
  await db
    .update(sources)
    .set({
      lastRunAt: at,
      consecutiveErrors: sql`${sources.consecutiveErrors} + 1`,
      lastErrorMessage: outcome.errorMessage ?? 'unknown error',
      updatedAt: at,
    })
    .where(eq(sources.id, id));
}

/** A source is "degraded" after repeated consecutive failures (spec §36). */
export const DEGRADED_ERROR_THRESHOLD = 3;

export function sourceHealth(source: Source): 'OK' | 'DEGRADED' | 'ERROR' | 'DISABLED' | 'IDLE' {
  if (!source.enabled) return 'DISABLED';
  if (source.consecutiveErrors >= DEGRADED_ERROR_THRESHOLD) return 'DEGRADED';
  if (source.consecutiveErrors > 0) return 'ERROR';
  if (!source.lastSuccessAt) return 'IDLE';
  return 'OK';
}

/* ---------------------------------------------------------------------- */
/* Ingestion runs                                                          */
/* ---------------------------------------------------------------------- */

export async function startIngestionRun(sourceId: string): Promise<IngestionRun> {
  const db = await getDb();
  const [row] = await db
    .insert(ingestionRuns)
    .values({ id: randomId('run'), sourceId, startedAt: new Date(), status: 'RUNNING' })
    .returning();
  return row as IngestionRun;
}

export async function completeIngestionRun(
  id: string,
  result: {
    status: IngestionStatus;
    itemsFetched: number;
    itemsCreated: number;
    duplicates: number;
    errors: number;
    errorMessage?: string | null;
    durationMs: number;
  },
): Promise<void> {
  const db = await getDb();
  await db
    .update(ingestionRuns)
    .set({ ...result, errorMessage: result.errorMessage ?? null, completedAt: new Date() })
    .where(eq(ingestionRuns.id, id));
}

export interface IngestionRunWithSource extends IngestionRun {
  sourceName: string;
  sourceSlug: string;
}

export async function listIngestionRuns(limit = 20): Promise<IngestionRunWithSource[]> {
  const db = await getDb();
  const rows = await db
    .select({ run: ingestionRuns, name: sources.name, slug: sources.slug })
    .from(ingestionRuns)
    .innerJoin(sources, eq(sources.id, ingestionRuns.sourceId))
    .orderBy(desc(ingestionRuns.startedAt))
    .limit(limit);
  return rows.map((r) => ({ ...(r.run as IngestionRun), sourceName: r.name, sourceSlug: r.slug }));
}

export interface SourceStat {
  sourceId: string;
  itemCount: number;
  lastItemAt: Date | null;
}

export async function getSourceItemStats(): Promise<Map<string, SourceStat>> {
  const db = await getDb();
  const rows = await db
    .select({
      sourceId: rawFeedItems.sourceId,
      itemCount: sql<number>`count(*)`,
      lastItemAt: sql<Date | null>`max(${rawFeedItems.discoveredAt})`,
    })
    .from(rawFeedItems)
    .groupBy(rawFeedItems.sourceId);
  return new Map(
    rows.map((r) => [
      r.sourceId,
      { ...r, lastItemAt: r.lastItemAt ? new Date(r.lastItemAt) : null },
    ]),
  );
}

/** Sources that are due for a poll given their individual interval. */
export async function listDueSources(now = new Date()): Promise<Source[]> {
  const all = await listSources({ enabledOnly: true });
  return all.filter((source) => {
    if (source.connector === 'manual') return false;
    if (!source.lastRunAt) return true;
    const dueAt = source.lastRunAt.getTime() + Math.max(1, source.pollInterval) * 60_000;
    return dueAt <= now.getTime();
  });
}

export async function countRecentRuns(sinceHours = 24): Promise<{ ok: number; failed: number }> {
  const db = await getDb();
  const since = new Date(Date.now() - sinceHours * 3_600_000);
  const [row] = await db
    .select({
      ok: sql<number>`count(*) filter (where ${ingestionRuns.status} = 'SUCCESS')`,
      failed: sql<number>`count(*) filter (where ${ingestionRuns.status} = 'ERROR')`,
    })
    .from(ingestionRuns)
    .where(and(gte(ingestionRuns.startedAt, since)));
  return { ok: row?.ok ?? 0, failed: row?.failed ?? 0 };
}
