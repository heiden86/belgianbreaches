import { describe, expect, it } from 'vitest';

import {
  CLAIM_SIGNALS,
  CONFIDENCE_THRESHOLDS,
  confidenceFor,
  knownSignals,
  scoreClaimSignals,
} from '@/config/claim-signals';

describe('claim confidence grid', () => {
  it('reports no confidence at all when nothing has been assessed', () => {
    // The distinction the whole feature rests on: an unreviewed leak-site
    // listing is "not assessed", which is not a verdict of LOW.
    expect(confidenceFor([])).toBeNull();
  });

  it('ignores slugs outside the published vocabulary', () => {
    expect(confidenceFor(['definitely-not-a-signal'])).toBeNull();
    expect(scoreClaimSignals(['sample-published', 'made-up'])).toBe(
      scoreClaimSignals(['sample-published']),
    );
  });

  it('subtracts undermining weights from supporting ones', () => {
    const supporting = scoreClaimSignals(['organisation-acknowledged']);
    const both = scoreClaimSignals(['organisation-acknowledged', 'organisation-denies']);
    expect(supporting).toBeGreaterThan(0);
    expect(both).toBe(supporting - 3);
  });

  it('places each level at its published threshold', () => {
    // authority-referenced (+3) + artefacts-consistent (+1) = +4 = HIGH.
    expect(confidenceFor(['authority-referenced', 'artefacts-consistent'])).toBe('HIGH');
    expect(scoreClaimSignals(['authority-referenced', 'artefacts-consistent'])).toBe(
      CONFIDENCE_THRESHOLDS.HIGH,
    );

    // artefacts-consistent alone (+1) sits exactly on the MEDIUM threshold.
    expect(confidenceFor(['artefacts-consistent'])).toBe('MEDIUM');
    expect(scoreClaimSignals(['artefacts-consistent'])).toBe(CONFIDENCE_THRESHOLDS.MEDIUM);
  });

  it('rates a claim LOW once the undermining signals win', () => {
    expect(confidenceFor(['organisation-denies', 'no-evidence-published'])).toBe('LOW');
  });

  it('rates a net-zero assessment LOW rather than null', () => {
    // Signals were recorded and they cancelled out — a judgement was reached,
    // unlike the empty case above.
    const balanced = ['artefacts-consistent', 'actor-track-record', 'no-evidence-published'];
    expect(scoreClaimSignals(balanced)).toBe(0);
    expect(confidenceFor(balanced)).toBe('LOW');
  });

  it('returns recorded signals in grid order regardless of input order', () => {
    const forwards = knownSignals(['sample-published', 'organisation-acknowledged']);
    const backwards = knownSignals(['organisation-acknowledged', 'sample-published']);
    expect(forwards.map((signal) => signal.slug)).toEqual(backwards.map((signal) => signal.slug));
  });

  it('keeps the vocabulary well formed', () => {
    const slugs = CLAIM_SIGNALS.map((signal) => signal.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const signal of CLAIM_SIGNALS) {
      // Direction carries the sign, so a negative weight would silently invert
      // a signal's meaning.
      expect(signal.weight).toBeGreaterThan(0);
      expect(signal.criterionEn.length).toBeGreaterThan(40);
      expect(signal.labelFr).not.toBe(signal.labelEn);
    }
  });

  it('cannot reach HIGH on undermining signals alone', () => {
    const undermining = CLAIM_SIGNALS.filter((signal) => signal.direction === 'UNDERMINES');
    expect(confidenceFor(undermining.map((signal) => signal.slug))).toBe('LOW');
  });
});
