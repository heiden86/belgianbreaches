import { describe, expect, it } from 'vitest';

import {
  SIMILARITY_THRESHOLD,
  detectDuplicate,
  distinctiveTokens,
  sharedTokens,
  titleSimilarity,
  type DedupeCandidate,
} from '@/lib/feeds/dedupe';
import { sha256 } from '@/lib/utils/hash';
import { normalizeTitle } from '@/lib/utils/text';
import type { NormalizedFeedItem } from '@/types';

function candidate(overrides: Partial<DedupeCandidate> = {}): DedupeCandidate {
  const title = overrides.normalizedTitle ?? normalizeTitle('Company X hit by ransomware');
  return {
    id: 'raw_existing',
    sourceId: 'src_a',
    externalId: 'ext-1',
    canonicalUrl: 'https://example.org/a',
    contentHash: sha256(title),
    normalizedTitle: title,
    publishedAt: new Date('2026-09-01T10:00:00Z'),
    discoveredAt: new Date('2026-09-01T10:00:00Z'),
    ...overrides,
  };
}

type DedupeInput = NormalizedFeedItem & { sourceId: string };

function item(overrides: Partial<DedupeInput> = {}): DedupeInput {
  const title = overrides.title ?? 'Company Y hit by ransomware';
  const normalizedTitle = overrides.normalizedTitle ?? normalizeTitle(title);
  return {
    sourceId: 'src_b',
    externalId: 'ext-2',
    url: 'https://example.org/b',
    canonicalUrl: 'https://example.org/b',
    title,
    description: null,
    content: null,
    domain: 'example.org',
    normalizedTitle,
    contentHash: sha256(normalizedTitle),
    publishedAt: new Date('2026-09-01T12:00:00Z'),
    raw: {},
    ...overrides,
  };
}

describe('deduplication', () => {
  it('level 1 — same source and external id is a hard duplicate', () => {
    const verdict = detectDuplicate(
      item({ sourceId: 'src_a', externalId: 'ext-1' }),
      [candidate()],
    );
    expect(verdict.isDuplicate).toBe(true);
    expect(verdict.level).toBe('source-external-id');
  });

  it('level 2 — same canonical URL across sources is a hard duplicate', () => {
    const verdict = detectDuplicate(
      item({ canonicalUrl: 'https://example.org/a' }),
      [candidate()],
    );
    expect(verdict.isDuplicate).toBe(true);
    expect(verdict.level).toBe('canonical-url');
  });

  it('level 3 — an identical normalised title hash is a hard duplicate', () => {
    const title = normalizeTitle('Company X hit by ransomware');
    const verdict = detectDuplicate(
      item({
        domain: 'another-outlet.example',
        normalizedTitle: title,
        contentHash: sha256(title),
      }),
      [candidate()],
    );
    expect(verdict.isDuplicate).toBe(true);
    expect(verdict.level).toBe('title-hash');
  });

  it('level 4/5 — a cross-outlet rewrite is flagged, never discarded', () => {
    const verdict = detectDuplicate(
      item({ title: 'Ransomware attack on Company X confirmed' }),
      [candidate()],
    );
    expect(verdict.isDuplicate).toBe(false);
    expect(verdict.possibleDuplicate).toBe(true);
    expect(verdict.duplicateOfId).toBe('raw_existing');
  });

  it('leaves unrelated items alone', () => {
    const verdict = detectDuplicate(
      item({ title: 'Safeonweb warns about fake parcel messages' }),
      [candidate()],
    );
    expect(verdict.isDuplicate).toBe(false);
    expect(verdict.possibleDuplicate).toBe(false);
  });

  it('computes a symmetric similarity score', () => {
    const a = 'liege hospital reverts to paper records after cyber incident';
    const b = 'hospital in liege switches to paper records after cyber incident';
    expect(titleSimilarity(a, b)).toBe(titleSimilarity(b, a));
    expect(titleSimilarity(a, b)).toBeGreaterThanOrEqual(SIMILARITY_THRESHOLD);
    expect(titleSimilarity(a, 'monthly patch bundle released')).toBeLessThan(SIMILARITY_THRESHOLD);
  });

  it('keeps subject words and drops incident vocabulary from the subject key', () => {
    const tokens = distinctiveTokens(normalizeTitle('Ransomware attack on Meridiaan Logistics'));
    expect([...tokens]).toEqual(expect.arrayContaining(['meridiaan', 'logistics']));
    expect(tokens.has('ransomware')).toBe(false);
    expect(tokens.has('attack')).toBe(false);
  });

  it('finds the subject words two headlines share, in any order', () => {
    const a = distinctiveTokens(normalizeTitle('Liege hospital reverts to paper records'));
    const b = distinctiveTokens(normalizeTitle('Hospital in Liege switches to paper records'));
    expect(sharedTokens(a, b).sort()).toEqual(['hospital', 'liege', 'paper', 'records']);
  });
});
