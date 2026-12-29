import { getDailyActivity, getLiveActors, getLiveSnapshot } from '@/lib/db/queries/live';
import { readFreshness, STALE_AFTER_SECONDS } from '@/lib/feeds/auto-ingest';
import type { LivePayload } from '@/lib/hooks/use-live';

/**
 * The dashboard payload, built once and used twice.
 *
 * The page renders it on the server so the console is readable before any
 * JavaScript runs, and `/api/live` serves the same shape to the polling loop.
 * Building it in two places would eventually let them drift, and the symptom
 * would be the page visibly changing content on its first poll — which on a
 * monitoring board reads as data moving when nothing has moved.
 */
export async function buildLivePayload(): Promise<LivePayload & { staleAfterSeconds: number }> {
  const [snapshot, activity, actors, freshness] = await Promise.all([
    getLiveSnapshot(),
    getDailyActivity(14),
    getLiveActors(5),
    readFreshness(),
  ]);

  return {
    serverTime: new Date().toISOString(),
    staleAfterSeconds: STALE_AFTER_SECONDS,
    collection: {
      lastRunAt: freshness.lastRunAt?.toISOString() ?? null,
      // `lastResult` is deliberately not published. It is useful to an operator
      // reading the table and useless to a visitor, and an unauthenticated
      // endpoint should carry the smallest payload that does its job.
      ageSeconds: freshness.ageSeconds,
      running: freshness.running,
      stale: freshness.stale,
      outdated: freshness.outdated,
    },
    arrivals: snapshot.arrivals.map((arrival) => ({
      ...arrival,
      discoveredAt: arrival.discoveredAt.toISOString(),
      publishedAt: arrival.publishedAt?.toISOString() ?? null,
    })),
    sources: snapshot.sources.map((source) => ({
      ...source,
      lastSuccessAt: source.lastSuccessAt?.toISOString() ?? null,
    })),
    counts: snapshot.counts,
    lastCollectionAt: snapshot.lastCollectionAt?.toISOString() ?? null,
    activity,
    actors,
  };
}
