'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * The dashboard's connection to the collection pipeline.
 *
 * Two loops, deliberately separate. The fast one reads `/api/live` every few
 * seconds and is free — it touches D1 and nothing else. The slow one asks
 * `/api/live/refresh` to actually go and fetch the feeds, and only when the
 * server says the data has gone stale.
 *
 * That separation is what makes the page honest: it shows the reader the
 * difference between "I re-read the database" and "I went out and looked",
 * instead of spinning a dot and hoping.
 */

export interface LiveArrival {
  id: string;
  title: string;
  sourceName: string | null;
  sourceSlug: string | null;
  trustLevel: string | null;
  /** Null for criminal claims: the platform publishes no link beside one. */
  url: string | null;
  discoveredAt: string;
  publishedAt: string | null;
  belgiumScore: number;
  promoted: boolean;
}

export interface LiveSource {
  slug: string;
  name: string;
  health: 'OK' | 'DEGRADED' | 'ERROR' | 'DISABLED' | 'IDLE';
  lastSuccessAt: string | null;
  pollInterval: number;
  items: number;
}

export interface LivePayload {
  serverTime: string;
  collection: {
    lastRunAt: string | null;
    ageSeconds: number | null;
    running: boolean;
    stale: boolean;
    outdated: boolean;
  };
  arrivals: LiveArrival[];
  sources: LiveSource[];
  counts: {
    collected24h: number;
    collected7d: number;
    published: number;
    inbox: number;
    sourcesHealthy: number;
    sourcesEnabled: number;
  };
  lastCollectionAt: string | null;
  activity: { day: string; value: number }[];
  actors: { name: string; slug: string; value: number }[];
}

export type LiveStatus = 'live' | 'collecting' | 'offline';

/** How often the page re-reads the database. */
const POLL_MS = 20_000;
/** Floor between two collection requests from one browser, whatever the server says. */
const REFRESH_COOLDOWN_MS = 60_000;

export interface UseLiveResult {
  data: LivePayload;
  status: LiveStatus;
  /** Ids that arrived since the previous poll, for the "new" treatment. */
  freshIds: Set<string>;
  /** Milliseconds since this browser last heard from the server. */
  since: number;
  collect: () => void;
}

export function useLive(initial: LivePayload): UseLiveResult {
  const [data, setData] = useState(initial);
  const [status, setStatus] = useState<LiveStatus>('live');
  const [freshIds, setFreshIds] = useState<Set<string>>(() => new Set());
  const [since, setSince] = useState(0);

  const seen = useRef(new Set(initial.arrivals.map((a) => a.id)));
  const lastHeard = useRef(Date.now());
  const lastRefresh = useRef(0);
  const collecting = useRef(false);

  const poll = useCallback(async (): Promise<LivePayload | null> => {
    try {
      const response = await fetch('/api/live', { cache: 'no-store' });
      if (!response.ok) throw new Error(String(response.status));
      const payload = (await response.json()) as LivePayload;

      // Anything whose id this browser has not seen before is new *to the
      // reader*, which is the only sense of "new" a dashboard can honestly use:
      // the server has no idea when this tab last looked.
      const arrived = payload.arrivals.filter((a) => !seen.current.has(a.id)).map((a) => a.id);
      for (const a of payload.arrivals) seen.current.add(a.id);

      lastHeard.current = Date.now();
      setData(payload);
      if (arrived.length > 0) setFreshIds(new Set(arrived));
      setStatus(payload.collection.running ? 'collecting' : 'live');
      return payload;
    } catch {
      // A failed poll is not a failed site: keep the last good payload on
      // screen and say the connection dropped, rather than blanking the page.
      setStatus('offline');
      return null;
    }
  }, []);

  const collect = useCallback(async () => {
    if (collecting.current) return;
    if (Date.now() - lastRefresh.current < REFRESH_COOLDOWN_MS) return;

    collecting.current = true;
    lastRefresh.current = Date.now();
    setStatus('collecting');
    try {
      await fetch('/api/live/refresh', { method: 'POST' });
    } catch {
      /* The poll that follows reports the real state; no need to guess here. */
    } finally {
      collecting.current = false;
      await poll();
    }
  }, [poll]);

  // The polling loop, paused while the tab is hidden: a dashboard left open in
  // a background tab should not keep a worker and a database busy all night.
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;

    const run = async () => {
      const payload = await poll();
      if (payload?.collection.stale && !payload.collection.running) void collect();
    };

    const start = () => {
      if (timer) return;
      void run();
      timer = setInterval(() => void run(), POLL_MS);
    };

    const stop = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
    };

    const onVisibility = () => (document.hidden ? stop() : start());

    if (!document.hidden) start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [poll, collect]);

  // A separate, cheap tick so the "last heard" reading counts up smoothly
  // between polls instead of jumping every twenty seconds.
  useEffect(() => {
    const timer = setInterval(() => setSince(Date.now() - lastHeard.current), 1000);
    return () => clearInterval(timer);
  }, []);

  // New arrivals stay marked long enough to be noticed and not so long that
  // yesterday's news still looks new.
  useEffect(() => {
    if (freshIds.size === 0) return;
    const timer = setTimeout(() => setFreshIds(new Set()), 30_000);
    return () => clearTimeout(timer);
  }, [freshIds]);

  return { data, status, freshIds, since, collect: () => void collect() };
}
