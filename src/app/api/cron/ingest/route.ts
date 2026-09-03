import { NextResponse } from 'next/server';

import { isValidCronSecret } from '@/lib/auth/guard';
import { runIngestion } from '@/lib/feeds/ingest';
import { clientKey, rateLimit } from '@/lib/security/rate-limit';
import { log } from '@/lib/feeds/logger';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * Scheduled collection endpoint (spec §35).
 *
 * Protected by CRON_SECRET, supplied either as `Authorization: Bearer <secret>`
 * or `?secret=`. Deliberately scheduler-agnostic: Vercel Cron, GitHub Actions,
 * systemd or a manual curl all work, so the project depends on none of them.
 *
 *   curl -X POST -H "Authorization: Bearer $CRON_SECRET" \
 *        https://your-host/api/cron/ingest
 *
 * `?force=1` ignores each source's poll interval; `?dryRun=1` runs the whole
 * pipeline without writing anything.
 */
async function handle(request: Request): Promise<NextResponse> {
  const limit = rateLimit(clientKey(request, 'cron'), 12, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: 'rate_limited' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds) } },
    );
  }

  const url = new URL(request.url);
  const header = request.headers.get('authorization');
  const bearer = header?.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : null;
  const provided = bearer ?? url.searchParams.get('secret');

  if (!isValidCronSecret(provided)) {
    log.warn({ event: 'cron_unauthorized' });
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const force = url.searchParams.get('force') === '1';
  // A dry run exercises fetch, normalisation, scoring and dedupe but writes
  // nothing, so `npm run ingest:test` is a safe connectivity check.
  const dryRun = url.searchParams.get('dryRun') === '1';
  const started = Date.now();
  const results = await runIngestion({ force: force || dryRun, dryRun, skipEnrichment: dryRun });

  return NextResponse.json({
    ok: true,
    dryRun,
    durationMs: Date.now() - started,
    sources: results.length,
    created: results.reduce((sum, r) => sum + r.created, 0),
    duplicates: results.reduce((sum, r) => sum + r.duplicates, 0),
    filtered: results.reduce((sum, r) => sum + r.filtered, 0),
    failed: results.filter((r) => r.status === 'ERROR').map((r) => r.sourceSlug),
    results,
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  return handle(request);
}

/** GET is accepted so schedulers that only issue GET requests work unchanged. */
export async function GET(request: Request): Promise<NextResponse> {
  return handle(request);
}
