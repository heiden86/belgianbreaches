import { NextResponse } from 'next/server';

import { buildLivePayload } from '@/lib/live/payload';

export const dynamic = 'force-dynamic';

/**
 * The dashboard's data feed.
 *
 * Read-only and fast on purpose: the page polls it every few seconds, so a
 * side effect here would mean one collection attempt per visitor per tick.
 * Triggering belongs to POST /api/live/refresh, which the dashboard calls only
 * when this endpoint reports stale data — and the reader sees it happen.
 */
export async function GET(): Promise<NextResponse> {
  const payload = await buildLivePayload();

  return NextResponse.json(
    { ok: true, ...payload },
    // Never cached: a dashboard served from an edge cache is a screenshot.
    { headers: { 'cache-control': 'no-store, must-revalidate' } },
  );
}
