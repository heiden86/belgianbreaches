import { NextResponse } from 'next/server';

import { MIN_INTERVAL_SECONDS, runOpportunisticIngestion } from '@/lib/feeds/auto-ingest';
import { clientKey, rateLimit } from '@/lib/security/rate-limit';
import { log } from '@/lib/feeds/logger';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * Collect now, if the lease allows it.
 *
 * Deliberately unauthenticated, which deserves an explanation. The lease is the
 * rate limit: whoever calls this, collection happens at most once every
 * MIN_INTERVAL_SECONDS, and that is the rate we want it to happen at anyway.
 * A caller who hammers it gets `skipped: 'too-soon'` and costs one indexed
 * lookup. The per-client limiter below only keeps a single client from spending
 * the worker's request budget on those lookups.
 *
 * What this cannot do is write anything an unauthenticated caller chose: it
 * takes no parameters, and the pipeline it starts is the same one the cron
 * would have started. /api/cron/ingest keeps its secret, because that one can
 * force past every poll interval.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const limit = rateLimit(clientKey(request, 'live-refresh'), 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: 'rate_limited' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds) } },
    );
  }

  try {
    const result = await runOpportunisticIngestion();
    return NextResponse.json(
      { ok: true, minIntervalSeconds: MIN_INTERVAL_SECONDS, ...result },
      { headers: { 'cache-control': 'no-store' } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log.error({ event: 'live_refresh_failed', error: message });
    // 200 with ok:false: the dashboard has to keep polling through a bad
    // collection, and a 500 here would read to the client as "the site is down"
    // when what actually happened is "one feed timed out".
    //
    // The message itself is not returned. This endpoint is unauthenticated by
    // design, and the errors that reach here are the ones raised outside the
    // per-source try/catch — database failures, whose text carries SQL and
    // column names. Nothing a visitor needs, and the detail is in the log.
    return NextResponse.json(
      { ok: false, error: 'ingestion_failed' },
      { headers: { 'cache-control': 'no-store' } },
    );
  }
}
