/**
 * The rules that decide when collection may run.
 *
 * The Worker declares a half-hourly cron in vite.config.ts and the platform has
 * not honoured it: production ran from 6 September to late December without a
 * single collection, while the page kept saying "EN DIRECT". A pipeline whose
 * only trigger is one the host may ignore is not a pipeline.
 *
 * So traffic triggers collection too. The live dashboard polls, and a poll that
 * finds stale data asks for a refresh — which means the people watching the
 * site are what keeps it fresh. The declared cron stays: if the platform ever
 * starts honouring it, the two simply share the same lease and neither runs
 * twice.
 *
 * Kept apart from the pipeline and the database so they can be tested on
 * their own: they decide how often this platform talks to the outside world,
 * and a test of that should not have to boot a worker.
 *
 * Three numbers hold this together:
 *
 *  - MIN_INTERVAL_SECONDS is the floor between two runs. It is also the whole
 *    abuse story for the public refresh endpoint: whoever calls it, collection
 *    happens at most this often, which is exactly the rate we want anyway.
 *  - LEASE_SECONDS is how long a run may hold the lock. A deadline rather than
 *    a boolean, because a run that dies mid-flight — an evicted isolate, a
 *    fetch that never returns — would hold a boolean for ever. It is longer
 *    than the interval, and longer than the route's own 60-second ceiling, so
 *    the lock cannot expire under a run that is still working. A crashed run
 *    is not held against collection either way: the attempt is stamped when
 *    the lease is taken, not when the run ends.
 *  - STALE_AFTER_SECONDS is when the dashboard goes and collects again. Well
 *    under the fastest source's ten-minute poll interval, so a feed fires as
 *    soon as it is due rather than waiting for the next visitor.
 *  - OUTDATED_AFTER_SECONDS is a different question and used to be the same
 *    number, which made the board sit on an amber warning most of the time:
 *    "we should re-check" is not "something is wrong". This one is the second,
 *    and it is set past the slowest feed we would ever wait on.
 */

export const INGEST_LOCK_KEY = 'ingest';
export const MIN_INTERVAL_SECONDS = 120;
export const LEASE_SECONDS = 180;
export const STALE_AFTER_SECONDS = 300;
export const OUTDATED_AFTER_SECONDS = 1_200;

/** Unix seconds — the unit the lock row stores, so clocks compare cleanly. */
export const unixSeconds = (date: Date): number => Math.floor(date.getTime() / 1000);

export interface LockState {
  leaseUntil: number;
  lastRunAt: number | null;
}

export interface IngestFreshness {
  lastRunAt: Date | null;
  lastResult: string | null;
  /** Seconds since the last completed run; null when nothing has ever run. */
  ageSeconds: number | null;
  /** True while a run holds the lease right now. */
  running: boolean;
  /** True when the dashboard should go and collect again. */
  stale: boolean;
  /** True when the gap has grown large enough to tell the reader about. */
  outdated: boolean;
}

/* ---------------------------------------------------------------------- */
/* Pure rules                                                              */
/* ---------------------------------------------------------------------- */

/**
 * Whether a caller may start a run.
 *
 * Both guards matter and they guard different things: the lease stops two runs
 * overlapping, the interval stops a hot page triggering a run per visitor.
 */
export function canClaim(state: LockState, nowSeconds: number): boolean {
  if (state.leaseUntil > nowSeconds) return false;
  if (state.lastRunAt === null) return true;
  return state.lastRunAt <= nowSeconds - MIN_INTERVAL_SECONDS;
}

export function freshnessFrom(
  state: LockState & { lastResult?: string | null },
  nowSeconds: number,
): IngestFreshness {
  const ageSeconds = state.lastRunAt === null ? null : Math.max(0, nowSeconds - state.lastRunAt);
  return {
    lastRunAt: state.lastRunAt === null ? null : new Date(state.lastRunAt * 1000),
    lastResult: state.lastResult ?? null,
    ageSeconds,
    running: state.leaseUntil > nowSeconds,
    // Never having run counts as both: that is precisely the state production
    // sat in for three months while the page said it was live.
    stale: ageSeconds === null || ageSeconds >= STALE_AFTER_SECONDS,
    outdated: ageSeconds === null || ageSeconds >= OUTDATED_AFTER_SECONDS,
  };
}

