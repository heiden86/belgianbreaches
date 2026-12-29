import { and, eq, isNull, lte, or } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { runtimeLocks } from '@/lib/db/schema';
import {
  canClaim,
  INGEST_LOCK_KEY,
  LEASE_SECONDS,
  MIN_INTERVAL_SECONDS,
  freshnessFrom,
  unixSeconds,
  type IngestFreshness,
  type LockState,
} from '@/lib/feeds/ingest-lease';
import { runIngestion } from '@/lib/feeds/ingest';
import { log } from '@/lib/feeds/logger';

export * from '@/lib/feeds/ingest-lease';

/* ---------------------------------------------------------------------- */
/* Lease                                                                   */
/* ---------------------------------------------------------------------- */

export async function readLockState(key = INGEST_LOCK_KEY): Promise<LockState & { lastResult: string | null }> {
  const db = await getDb();
  const [row] = await db.select().from(runtimeLocks).where(eq(runtimeLocks.key, key)).limit(1);
  return {
    leaseUntil: row?.leaseUntil ?? 0,
    lastRunAt: row?.lastRunAt ?? null,
    lastResult: row?.lastResult ?? null,
  };
}

export async function readFreshness(now = new Date()): Promise<IngestFreshness> {
  return freshnessFrom(await readLockState(), unixSeconds(now));
}

/**
 * Takes the lease, returning an owner token, or null.
 *
 * One guarded UPDATE, so two callers arriving in the same millisecond cannot
 * both win: SQLite applies them in order and the second one's WHERE no longer
 * matches. Reading then writing would race.
 *
 * `lastRunAt` is stamped here, at the start. The minimum interval caps how
 * often collection *begins*; stamped at the end instead, a slow run would
 * quietly extend it and a crashed one would record no attempt at all, so the
 * next caller would start again immediately.
 */
export async function claimLease(now = new Date()): Promise<string | null> {
  const db = await getDb();
  const nowS = unixSeconds(now);
  const owner = crypto.randomUUID();

  const claimed = await db
    .update(runtimeLocks)
    .set({ leaseUntil: nowS + LEASE_SECONDS, owner, lastRunAt: nowS })
    .where(
      and(
        eq(runtimeLocks.key, INGEST_LOCK_KEY),
        lte(runtimeLocks.leaseUntil, nowS),
        or(
          isNull(runtimeLocks.lastRunAt),
          lte(runtimeLocks.lastRunAt, nowS - MIN_INTERVAL_SECONDS),
        ),
      ),
    )
    .returning();

  return claimed.length > 0 ? owner : null;
}

/**
 * Releases the lease, if this caller still holds it.
 *
 * The owner check is the point. A run whose lease expired while it was still
 * working no longer owns the lock — another run may have taken it — and
 * clearing it on the way out would hand a third caller a lease that is in use.
 * Unmatched, this is a no-op, which is the correct outcome.
 */
export async function releaseLease(owner: string, result: string): Promise<void> {
  const db = await getDb();
  await db
    .update(runtimeLocks)
    .set({ leaseUntil: 0, owner: null, lastResult: result.slice(0, 200) })
    .where(and(eq(runtimeLocks.key, INGEST_LOCK_KEY), eq(runtimeLocks.owner, owner)));
}

/* ---------------------------------------------------------------------- */
/* The run                                                                 */
/* ---------------------------------------------------------------------- */

export interface AutoIngestResult {
  ran: boolean;
  /** Why it did not run, when it did not. */
  skipped?: 'locked' | 'too-soon';
  sources: number;
  created: number;
  duplicates: number;
  failed: string[];
  durationMs: number;
}

/**
 * Collects, if the lease allows it.
 *
 * The lease is released in a `finally`: a connector that throws must not leave
 * the lock held for its full deadline, or one bad feed freezes collection for
 * everyone until the lease expires.
 */
export async function runOpportunisticIngestion(): Promise<AutoIngestResult> {
  const started = Date.now();
  const state = await readLockState();
  const nowS = unixSeconds(new Date());

  if (!canClaim(state, nowS)) {
    return {
      ran: false,
      skipped: state.leaseUntil > nowS ? 'locked' : 'too-soon',
      sources: 0,
      created: 0,
      duplicates: 0,
      failed: [],
      durationMs: 0,
    };
  }

  const owner = await claimLease();
  if (!owner) {
    // Lost the race to another caller between the read and the update.
    return {
      ran: false,
      skipped: 'locked',
      sources: 0,
      created: 0,
      duplicates: 0,
      failed: [],
      durationMs: 0,
    };
  }

  try {
    const results = await runIngestion();
    const created = results.reduce((sum, r) => sum + r.created, 0);
    const duplicates = results.reduce((sum, r) => sum + r.duplicates, 0);
    const failed = results.filter((r) => r.status === 'ERROR').map((r) => r.sourceSlug);

    await releaseLease(
      owner,
      `ok:${created}/${results.length}${failed.length ? ` err:${failed.length}` : ''}`,
    );
    log.info({ event: 'auto_ingestion', sources: results.length, created, duplicates, failed });

    return {
      ran: true,
      sources: results.length,
      created,
      duplicates,
      failed,
      durationMs: Date.now() - started,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // A fixed code, not the error text: this row is read back by anything that
    // can reach the database, and the text of a failure outside the per-source
    // loop is a database error — SQL and column names. The detail belongs in
    // the log, which is not public.
    await releaseLease(owner, 'fail:ingestion_error');
    log.error({ event: 'auto_ingestion_failed', error: message });
    throw error;
  }
}
