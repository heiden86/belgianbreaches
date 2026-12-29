import { describe, expect, it } from 'vitest';

import {
  canClaim,
  freshnessFrom,
  LEASE_SECONDS,
  MIN_INTERVAL_SECONDS,
  OUTDATED_AFTER_SECONDS,
  STALE_AFTER_SECONDS,
} from '@/lib/feeds/ingest-lease';

/**
 * These rules decide how often this platform talks to the outside world, and
 * they are what stands between "collection runs off traffic" and "every visitor
 * starts their own collection". They are pure so they can be tested without a
 * database — the database part is one guarded UPDATE, which SQLite serialises.
 */

const NOW = 1_800_000_000;

describe('claiming the collection lease', () => {
  it('lets the first ever run through', () => {
    expect(canClaim({ leaseUntil: 0, lastRunAt: null }, NOW)).toBe(true);
  });

  it('refuses while another run holds the lease', () => {
    expect(canClaim({ leaseUntil: NOW + 30, lastRunAt: null }, NOW)).toBe(false);
  });

  it('lets a dead run be taken over once its lease expires', () => {
    // An isolate evicted mid-collection leaves the lease set. A boolean lock
    // would stay held for ever; a deadline simply runs out.
    expect(canClaim({ leaseUntil: NOW - 1, lastRunAt: NOW - 10_000 }, NOW)).toBe(true);
  });

  it('refuses a second run inside the minimum interval', () => {
    const justRan = { leaseUntil: 0, lastRunAt: NOW - (MIN_INTERVAL_SECONDS - 1) };
    expect(canClaim(justRan, NOW)).toBe(false);
  });

  it('allows one exactly at the interval, not a second before', () => {
    expect(canClaim({ leaseUntil: 0, lastRunAt: NOW - MIN_INTERVAL_SECONDS }, NOW)).toBe(true);
    expect(canClaim({ leaseUntil: 0, lastRunAt: NOW - MIN_INTERVAL_SECONDS + 1 }, NOW)).toBe(false);
  });

  it('holds the interval however many callers ask', () => {
    // The public refresh endpoint has no secret: this is its entire rate limit,
    // so it has to hold against repetition rather than against one caller.
    const state = { leaseUntil: 0, lastRunAt: NOW - 5 };
    for (let i = 0; i < 50; i += 1) expect(canClaim(state, NOW)).toBe(false);
  });

  it('holds the lease past the point the interval would admit another run', () => {
    // The reverse used to be true, which left a window: the lease expired at
    // 110s, the interval opened at 120s, and a slow run could be joined by a
    // second one. A crashed run is handled by stamping the attempt at claim
    // time instead, so the lease no longer has to expire early to recover.
    expect(LEASE_SECONDS).toBeGreaterThan(MIN_INTERVAL_SECONDS);
  });

  it('outlasts the longest run the route will allow', () => {
    // maxDuration on /api/live/refresh is 60 s; the lock must not expire under
    // a run the platform is still executing.
    expect(LEASE_SECONDS).toBeGreaterThan(60);
  });

  it('keeps the lock shut for the whole lease even once the interval passes', () => {
    const held = { leaseUntil: NOW + 1, lastRunAt: NOW - (MIN_INTERVAL_SECONDS + 999) };
    expect(canClaim(held, NOW)).toBe(false);
  });
});

describe('reporting freshness', () => {
  it('calls a pipeline that has never run stale', () => {
    // This is the exact state production sat in for three and a half months
    // while the homepage said "EN DIRECT".
    const freshness = freshnessFrom({ leaseUntil: 0, lastRunAt: null }, NOW);
    expect(freshness.ageSeconds).toBeNull();
    expect(freshness.stale).toBe(true);
    expect(freshness.lastRunAt).toBeNull();
  });

  it('reports the age of the last run', () => {
    const freshness = freshnessFrom({ leaseUntil: 0, lastRunAt: NOW - 42 }, NOW);
    expect(freshness.ageSeconds).toBe(42);
    expect(freshness.stale).toBe(false);
  });

  it('turns stale at the threshold', () => {
    expect(freshnessFrom({ leaseUntil: 0, lastRunAt: NOW - STALE_AFTER_SECONDS }, NOW).stale).toBe(
      true,
    );
    expect(
      freshnessFrom({ leaseUntil: 0, lastRunAt: NOW - STALE_AFTER_SECONDS + 1 }, NOW).stale,
    ).toBe(false);
  });

  it('says when a run is in flight', () => {
    expect(freshnessFrom({ leaseUntil: NOW + 5, lastRunAt: NOW - 10 }, NOW).running).toBe(true);
    expect(freshnessFrom({ leaseUntil: NOW - 5, lastRunAt: NOW - 10 }, NOW).running).toBe(false);
  });

  it('never reports a negative age when clocks disagree', () => {
    // The lease is written by the worker and read back by another isolate; a
    // skewed clock must not render "il y a -3 s" on the dashboard.
    expect(freshnessFrom({ leaseUntil: 0, lastRunAt: NOW + 30 }, NOW).ageSeconds).toBe(0);
  });

  it('carries the last outcome through for an operator reading the row', () => {
    const freshness = freshnessFrom(
      { leaseUntil: 0, lastRunAt: NOW - 10, lastResult: 'ok:3/12' },
      NOW,
    );
    expect(freshness.lastResult).toBe('ok:3/12');
  });

  it('asks for a refresh before the fastest feed could have new items', () => {
    // The floor between runs must set the pace, not the dashboard's patience.
    expect(STALE_AFTER_SECONDS).toBeGreaterThanOrEqual(MIN_INTERVAL_SECONDS);
  });

  it('warns the reader later than it re-collects', () => {
    // These were one number, and the board then sat on an amber "out of date"
    // warning almost permanently: "time to re-check" is not "something broke".
    expect(OUTDATED_AFTER_SECONDS).toBeGreaterThan(STALE_AFTER_SECONDS);
  });

  it('does not warn while collection is simply due', () => {
    const justDue = freshnessFrom({ leaseUntil: 0, lastRunAt: NOW - STALE_AFTER_SECONDS }, NOW);
    expect(justDue.stale).toBe(true);
    expect(justDue.outdated).toBe(false);
  });

  it('warns once the gap is real', () => {
    const longGone = freshnessFrom({ leaseUntil: 0, lastRunAt: NOW - OUTDATED_AFTER_SECONDS }, NOW);
    expect(longGone.outdated).toBe(true);
  });

  it('treats a pipeline that never ran as both due and broken', () => {
    const never = freshnessFrom({ leaseUntil: 0, lastRunAt: null }, NOW);
    expect(never.stale).toBe(true);
    expect(never.outdated).toBe(true);
  });
});
