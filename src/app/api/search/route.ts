import { NextResponse } from 'next/server';

import { globalSearch } from '@/lib/db/queries/search';
import { clientKey, rateLimit } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';

/** Backs the ⌘K palette. Rate limited because it is an unauthenticated read. */
export async function GET(request: Request): Promise<NextResponse> {
  const limit = rateLimit(clientKey(request, 'search'), 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { results: [], error: 'rate_limited' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds) } },
    );
  }

  const query = new URL(request.url).searchParams.get('q') ?? '';
  if (query.trim().length < 2) return NextResponse.json({ results: [] });

  const results = await globalSearch(query.slice(0, 120));
  return NextResponse.json({ results });
}
