import { beforeAll, describe, expect, it } from 'vitest';

import { matches, windowStart } from '@/lib/alerts/filter';
import { unsubscribeToken, verifyUnsubscribeToken } from '@/lib/alerts/tokens';
import type { AlertSubscription, IncidentWithRelations } from '@/types';

/**
 * The unsubscribe token is the only capability this platform hands to an
 * anonymous visitor, so it gets tested like one.
 */
beforeAll(() => {
  process.env.AUTH_SECRET = 'test-secret-that-is-long-enough';
});

describe('unsubscribe tokens', () => {
  it('round-trips the subscription id', async () => {
    const token = await unsubscribeToken('sub_abc123');
    expect(await verifyUnsubscribeToken(token)).toBe('sub_abc123');
  });

  it('is deterministic, so every digest can carry the same link', async () => {
    // The whole reason the token is derived rather than stored: the digest job
    // has to rebuild it months after confirmation.
    expect(await unsubscribeToken('sub_abc123')).toBe(await unsubscribeToken('sub_abc123'));
  });

  it('rejects a tampered signature', async () => {
    const token = await unsubscribeToken('sub_abc123');
    const [id, signature] = token.split('.');
    expect(await verifyUnsubscribeToken(`${id}.${signature?.slice(0, -1)}0`)).toBeNull();
  });

  it('rejects a swapped id, so one link cannot unsubscribe another person', async () => {
    const token = await unsubscribeToken('sub_abc123');
    const signature = token.slice(token.lastIndexOf('.') + 1);
    expect(await verifyUnsubscribeToken(`sub_victim.${signature}`)).toBeNull();
  });

  it('rejects malformed input rather than throwing', async () => {
    for (const value of ['', '.', 'nodot', 'sub_abc.', '.signature']) {
      expect(await verifyUnsubscribeToken(value), value).toBeNull();
    }
  });

  it('gives different subscriptions different tokens', async () => {
    expect(await unsubscribeToken('sub_a')).not.toBe(await unsubscribeToken('sub_b'));
  });

  it('refuses to mint anything under a weak secret', async () => {
    const previous = process.env.AUTH_SECRET;
    process.env.AUTH_SECRET = 'short';
    // Failing loudly beats signing with a guessable key: that would let anyone
    // unsubscribe anyone, and nothing would look wrong.
    await expect(unsubscribeToken('sub_abc')).rejects.toThrow(/AUTH_SECRET/);
    process.env.AUTH_SECRET = previous;
  });
});

/* ---------------------------------------------------------------------- */
/* Digest filtering                                                        */
/* ---------------------------------------------------------------------- */

function subscription(overrides: Partial<AlertSubscription> = {}): AlertSubscription {
  return {
    id: 'sub_test',
    email: 'reader@example.org',
    locale: 'en',
    status: 'ACTIVE',
    frequency: 'DAILY',
    sectors: [],
    incidentTypes: [],
    confirmedOnly: false,
    confirmTokenHash: null,
    confirmedAt: new Date(),
    unsubscribedAt: null,
    lastSentAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function incident(overrides: Partial<IncidentWithRelations> = {}): IncidentWithRelations {
  return {
    incidentType: 'RANSOMWARE',
    verificationStatus: 'CLAIMED',
    organization: { sector: 'Legal services' },
    ...overrides,
  } as IncidentWithRelations;
}

describe('digest filtering', () => {
  it('sends everything when no filter is set', () => {
    expect(matches(incident(), subscription())).toBe(true);
  });

  it('honours the confirmed-only request', () => {
    const only = subscription({ confirmedOnly: true });
    expect(matches(incident({ verificationStatus: 'CLAIMED' }), only)).toBe(false);
    expect(matches(incident({ verificationStatus: 'CONFIRMED' }), only)).toBe(true);
  });

  it('filters by incident type', () => {
    const ransomwareOnly = subscription({ incidentTypes: ['RANSOMWARE'] });
    expect(matches(incident({ incidentType: 'RANSOMWARE' }), ransomwareOnly)).toBe(true);
    expect(matches(incident({ incidentType: 'PHISHING' }), ransomwareOnly)).toBe(false);
  });

  it('matches a sector through every stored spelling of it', () => {
    // The subscriber picked a slug; the database holds several wordings. Missing
    // one would silently drop records the person asked to be told about.
    const legal = subscription({ sectors: ['legal-professional'] });
    for (const sector of ['Legal services', 'Professional services', 'Legal & Professional services']) {
      expect(matches(incident({ organization: { sector } } as never), legal), sector).toBe(true);
    }
    expect(matches(incident({ organization: { sector: 'Healthcare' } } as never), legal)).toBe(
      false,
    );
  });

  it('drops a record with no sector when sectors were chosen', () => {
    const legal = subscription({ sectors: ['legal-professional'] });
    expect(matches(incident({ organization: null }), legal)).toBe(false);
  });

  it('requires every active filter to pass, not any of them', () => {
    const narrow = subscription({
      sectors: ['legal-professional'],
      incidentTypes: ['RANSOMWARE'],
      confirmedOnly: true,
    });
    // Right sector and type, wrong verification state.
    expect(matches(incident({ verificationStatus: 'CLAIMED' }), narrow)).toBe(false);
    expect(
      matches(
        incident({ verificationStatus: 'CONFIRMED', incidentType: 'RANSOMWARE' }),
        narrow,
      ),
    ).toBe(true);
  });
});

describe('digest window', () => {
  it('gives a brand-new subscription the past week, not the archive', () => {
    const now = new Date('2026-09-05T00:00:00Z');
    expect(windowStart(subscription({ lastSentAt: null }), now)).toEqual(
      new Date('2026-08-29T00:00:00Z'),
    );
  });

  it('resumes from the watermark when it is recent', () => {
    const now = new Date('2026-09-05T00:00:00Z');
    const lastSentAt = new Date('2026-09-04T06:00:00Z');
    expect(windowStart(subscription({ lastSentAt }), now)).toEqual(lastSentAt);
  });

  it('never looks further back than the floor, however stale the watermark', () => {
    // A subscription that failed to send for a month must not suddenly mail out
    // a month of records in one go.
    const now = new Date('2026-09-05T00:00:00Z');
    expect(windowStart(subscription({ lastSentAt: new Date('2026-01-01T00:00:00Z') }), now)).toEqual(
      new Date('2026-08-29T00:00:00Z'),
    );
  });
});
