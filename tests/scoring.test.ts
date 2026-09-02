import { describe, expect, it } from 'vitest';

import { SCORE_WEIGHTS } from '@/config/belgium-keywords';
import { isBelgiumCandidate, scoreBelgiumRelevance } from '@/lib/feeds/scoring/belgium-score';

describe('Belgium relevance scoring', () => {
  it('gives an explicit BE country code the strongest single signal', () => {
    const result = scoreBelgiumRelevance({ title: 'Some company listed', countryCode: 'BE' });
    expect(result.score).toBe(SCORE_WEIGHTS.countryCode);
    expect(result.reasons.map((r) => r.rule)).toContain('countryCode');
  });

  it('adds points for a Belgian domain', () => {
    const result = scoreBelgiumRelevance({
      title: 'Advisory published',
      domain: 'ccb.belgium.be',
    });
    expect(result.score).toBe(SCORE_WEIGHTS.belgianDomain);
  });

  it('weights a city in the title above a city in the body', () => {
    const inTitle = scoreBelgiumRelevance({ title: 'Hospital in Liège hit by outage' });
    const inBody = scoreBelgiumRelevance({
      title: 'Hospital hit by outage',
      description: 'The hospital is located in Liège.',
    });
    expect(inTitle.score).toBeGreaterThan(inBody.score);
    expect(inTitle.score).toBe(SCORE_WEIGHTS.cityInTitle);
    expect(inBody.score).toBe(SCORE_WEIGHTS.cityInBody);
  });

  it('matches diacritic-free and Dutch spellings alike', () => {
    for (const title of ['Attack in Liege', 'Aanval in Luik', 'Aanval in België']) {
      expect(scoreBelgiumRelevance({ title }).score).toBeGreaterThan(0);
    }
  });

  it('never matches a keyword inside a longer word', () => {
    const result = scoreBelgiumRelevance({ title: 'Belgiumesque naming convention rollout' });
    expect(result.reasons.map((r) => r.rule)).not.toContain('countryInTitle');
  });

  it('penalises a clearly foreign context', () => {
    const result = scoreBelgiumRelevance({
      title: 'Brussels, Wisconsin school district reports incident',
      description: 'The district is in the United States.',
    });
    expect(result.reasons.some((r) => r.rule === 'foreignContext')).toBe(true);
  });

  it('does not apply the foreign penalty when hard evidence exists', () => {
    const result = scoreBelgiumRelevance({
      title: 'Belgian firm with United States subsidiary breached',
      countryCode: 'BE',
    });
    expect(result.reasons.some((r) => r.rule === 'foreignContext')).toBe(false);
  });

  it('clamps the score to 0..100 and stays explainable', () => {
    const result = scoreBelgiumRelevance({
      title: 'Belgium: Brussels hospital and CCB confirm incident',
      description: 'Belgium Belgium Belgium',
      domain: 'example.be',
      countryCode: 'BE',
    });
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.score).toBeGreaterThan(0);
    const sum = result.reasons.reduce((total, reason) => total + reason.points, 0);
    expect(sum).toBeGreaterThanOrEqual(result.score);
  });

  it('is deterministic', () => {
    const input = { title: 'Ransomware claim against a Ghent company', domain: 'example.org' };
    expect(scoreBelgiumRelevance(input)).toEqual(scoreBelgiumRelevance(input));
  });

  it('applies the configured candidate threshold', () => {
    expect(isBelgiumCandidate(100)).toBe(true);
    expect(isBelgiumCandidate(0)).toBe(false);
  });
});
