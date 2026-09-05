import { NextResponse } from 'next/server';

import { isValidCronSecret } from '@/lib/auth/guard';
import { sendDigests } from '@/lib/alerts/digest';
import { log } from '@/lib/feeds/logger';
import { clientKey, rateLimit } from '@/lib/security/rate-limit';
import { SUBSCRIPTION_FREQUENCIES, type SubscriptionFrequency } from '@/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * Digest sending, on the same CRON_SECRET contract as the collection endpoint.
 *
 *   curl -X POST -H "Authorization: Bearer $CRON_SECRET" \
 *        https://your-host/api/cron/alerts?frequency=DAILY
 *
 * Split by frequency rather than deciding here, so the two cadences can be
 * scheduled independently — a daily run every morning, a weekly one on Monday —
 * without this route needing to know what day it is.
 */
async function handle(request: Request): Promise<NextResponse> {
  const limit = rateLimit(clientKey(request, 'cron-alerts'), 12, 60_000);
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
    log.warn({ event: 'cron_alerts_unauthorized' });
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const requested = (url.searchParams.get('frequency') ?? 'DAILY').toUpperCase();
  if (!(SUBSCRIPTION_FREQUENCIES as readonly string[]).includes(requested)) {
    return NextResponse.json({ ok: false, error: 'unknown_frequency' }, { status: 400 });
  }

  const started = Date.now();
  const result = await sendDigests(requested as SubscriptionFrequency);
  const durationMs = Date.now() - started;

  log.info({ event: 'cron_alerts', frequency: requested, ...result, durationMs });

  // 200 even when nothing could be delivered: the run itself succeeded, and the
  // response says plainly that no provider is configured. A 500 here would make
  // a scheduler retry a condition that retrying cannot fix.
  return NextResponse.json({ ok: true, frequency: requested, durationMs, ...result });
}

export async function POST(request: Request): Promise<NextResponse> {
  return handle(request);
}

export async function GET(request: Request): Promise<NextResponse> {
  return handle(request);
}
