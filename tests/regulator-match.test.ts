import { describe, expect, it } from 'vitest';

import {
  MIN_NAME_LENGTH,
  nameVariants,
  normalise,
  suggestRegulatorLinks,
  type RegulatorCandidate,
} from '@/lib/editorial/regulator-match';

/**
 * A false positive here nudges an editor toward asserting that a supervisory
 * authority decided something about a named organisation. That is the most
 * damaging thing this platform could get wrong, so the matcher is tested for
 * what it refuses as much as for what it finds.
 */

function decision(overrides: Partial<RegulatorCandidate> = {}): RegulatorCandidate {
  return {
    id: 'raw_1',
    title: 'Décision quant au fond n° 42/2026 du 3 mars 2026',
    description: null,
    publishedAt: new Date('2026-03-03T00:00:00Z'),
    ...overrides,
  };
}

describe('normalising', () => {
  it('strips accents so “Société” matches “Societe”', () => {
    expect(normalise('Société Générale')).toBe('societe generale');
  });

  it('collapses punctuation rather than deleting it, so words stay apart', () => {
    expect(normalise('Acme-Belgium/NV')).toBe('acme belgium nv');
  });
});

describe('name variants', () => {
  it('searches for the name with and without its legal form', () => {
    expect(nameVariants(['Acme Belgium NV']).sort()).toEqual(['acme belgium', 'acme belgium nv']);
  });

  it('handles every Belgian legal form we see in the data', () => {
    for (const form of ['NV', 'SA', 'BV', 'BVBA', 'SPRL', 'SRL', 'VZW', 'ASBL']) {
      expect(nameVariants([`Vandenberg ${form}`]), form).toContain('vandenberg');
    }
  });

  it('drops names too short to match on', () => {
    // "ITC" appears inside ordinary legal prose; matching it would suggest a
    // regulatory link for nearly every record on the site.
    expect(nameVariants(['ITC'])).toEqual([]);
    expect('acme'.length).toBeGreaterThanOrEqual(MIN_NAME_LENGTH);
  });

  it('drops a name that is nothing but a legal form', () => {
    expect(nameVariants(['NV'])).toEqual([]);
  });

  it('ignores null and empty entries instead of throwing', () => {
    expect(nameVariants([null, undefined, '', '   '])).toEqual([]);
  });

  it('does not repeat a variant two spellings share', () => {
    expect(nameVariants(['Acme Belgium', 'Acme Belgium NV'])).toHaveLength(2);
  });
});

describe('suggesting links', () => {
  it('finds a name in the title', () => {
    const [suggestion] = suggestRegulatorLinks(
      nameVariants(['Acme Belgium NV']),
      [decision({ title: 'Décision quant au fond concernant Acme Belgium' })],
    );
    expect(suggestion?.candidateId).toBe('raw_1');
    expect(suggestion?.matchedOn).toBe('title');
  });

  it('finds a name in the summary when the title is pseudonymised', () => {
    const [suggestion] = suggestRegulatorLinks(nameVariants(['Acme Belgium NV']), [
      decision({ description: 'La plainte visait Acme Belgium et son sous-traitant.' }),
    ]);
    expect(suggestion?.matchedOn).toBe('description');
  });

  it('does not match inside a longer word', () => {
    // "Acme" inside "Acmecorp" is a different organisation, and inventing that
    // link would put a regulatory decision on the wrong company's page.
    expect(
      suggestRegulatorLinks(nameVariants(['Acme']), [decision({ title: 'Décision — Acmecorp' })]),
    ).toEqual([]);
  });

  it('matches across accents and legal forms as written by the authority', () => {
    const suggestions = suggestRegulatorLinks(nameVariants(['Hôpital Saint-Luc ASBL']), [
      decision({ title: 'Décision quant au fond — Hopital Saint Luc' }),
    ]);
    expect(suggestions).toHaveLength(1);
  });

  it('returns nothing for the pseudonymised decisions that are the usual case', () => {
    // The authority publishes most decisions as "X v. Y". No suggestion is the
    // normal outcome, and it means nothing about whether anything happened.
    expect(
      suggestRegulatorLinks(nameVariants(['Acme Belgium NV']), [
        decision({ title: 'Décision quant au fond n° 42/2026', description: 'X contre Y' }),
      ]),
    ).toEqual([]);
  });

  it('returns nothing when the record has no usable organisation name', () => {
    expect(suggestRegulatorLinks([], [decision({ title: 'Décision — Acme Belgium' })])).toEqual([]);
  });

  it('puts title matches before summary matches', () => {
    const suggestions = suggestRegulatorLinks(nameVariants(['Acme Belgium']), [
      decision({ id: 'raw_desc', title: 'Décision n° 1', description: 'Acme Belgium' }),
      decision({ id: 'raw_title', title: 'Décision concernant Acme Belgium' }),
    ]);
    expect(suggestions.map((entry) => entry.candidateId)).toEqual(['raw_title', 'raw_desc']);
  });

  it('reports one suggestion per publication, not one per matching spelling', () => {
    const suggestions = suggestRegulatorLinks(nameVariants(['Acme Belgium NV']), [
      decision({ title: 'Décision — Acme Belgium NV et Acme Belgium' }),
    ]);
    expect(suggestions).toHaveLength(1);
  });
});
