import { describe, expect, it } from 'vitest';

import {
  NIS2_ANNEXES,
  NIS2_MAPPINGS,
  NIS2_OUT_OF_SCOPE,
  nis2ForSector,
  nis2Heading,
  nis2OutOfScopeReason,
  nis2Scope,
  nis2Verdicts,
} from '@/config/nis2';
import { SECTOR_DEFINITIONS } from '@/config/sectors';
import { LOCALES } from '@/i18n/config';

/**
 * These tests exist for one reason: a sector nobody looked at must not be able
 * to answer "not covered by NIS2". That answer is a claim, and an accidental
 * one is exactly the kind this platform cannot make.
 */

describe('NIS2 coverage of the sector vocabulary', () => {
  it('has a decision recorded for every sector, and no sector left silent', () => {
    for (const sector of SECTOR_DEFINITIONS) {
      const mapped = nis2ForSector(sector.slug) !== null;
      const excluded = sector.slug in NIS2_OUT_OF_SCOPE;
      // Exactly one of the two: an unlisted sector still had to be considered.
      expect(mapped || excluded, `${sector.slug} is in neither list`).toBe(true);
      expect(mapped && excluded, `${sector.slug} is in both lists`).toBe(false);
    }
  });

  it('maps nothing that is not in the sector vocabulary', () => {
    const slugs = new Set(SECTOR_DEFINITIONS.map((sector) => sector.slug));
    for (const mapping of NIS2_MAPPINGS) {
      expect(slugs.has(mapping.sectorSlug), mapping.sectorSlug).toBe(true);
    }
    for (const slug of Object.keys(NIS2_OUT_OF_SCOPE)) {
      expect(slugs.has(slug), slug).toBe(true);
    }
  });

  it('names one sector once', () => {
    const seen = NIS2_MAPPINGS.map((mapping) => mapping.sectorSlug);
    expect(new Set(seen).size).toBe(seen.length);
  });

  it('speaks all three languages for every mapping', () => {
    for (const mapping of NIS2_MAPPINGS) {
      for (const locale of LOCALES) {
        expect(nis2Heading(mapping, locale).length, `${mapping.sectorSlug}/${locale}`)
          .toBeGreaterThan(0);
        // The scope note is what stops a coarse sector from reading as fully
        // regulated, so it is required rather than optional.
        expect(nis2Scope(mapping, locale).length, `${mapping.sectorSlug}/${locale}`)
          .toBeGreaterThan(20);
      }
    }
  });

  it('gives a reason in all three languages for every sector left out', () => {
    for (const slug of Object.keys(NIS2_OUT_OF_SCOPE)) {
      for (const locale of LOCALES) {
        expect(nis2OutOfScopeReason(slug, locale)?.length ?? 0, `${slug}/${locale}`)
          .toBeGreaterThan(20);
      }
    }
  });

  it('uses only the annexes the directive has', () => {
    for (const mapping of NIS2_MAPPINGS) {
      expect(NIS2_ANNEXES).toContain(mapping.annex);
    }
  });
});

describe('the mappings themselves', () => {
  it('places health and energy in Annex I, manufacturing in Annex II', () => {
    expect(nis2ForSector('healthcare')?.annex).toBe('I');
    expect(nis2ForSector('energy-utilities')?.annex).toBe('I');
    expect(nis2ForSector('manufacturing')?.annex).toBe('II');
    expect(nis2ForSector('agriculture-food')?.annex).toBe('II');
    expect(nis2ForSector('agriculture-food')?.coverage).toBe('PARTIAL');
  });

  it('treats education as partial, because the directive covers research and not schools', () => {
    const education = nis2ForSector('education');
    expect(education?.annex).toBe('II');
    expect(education?.coverage).toBe('PARTIAL');
  });

  it('does not claim retail, media or hospitality', () => {
    for (const slug of ['retail', 'media', 'hospitality', 'construction', 'legal-professional']) {
      expect(nis2ForSector(slug), slug).toBeNull();
    }
  });

  it('answers null for an unknown or missing slug rather than guessing', () => {
    expect(nis2ForSector('not-a-sector')).toBeNull();
    expect(nis2ForSector(null)).toBeNull();
    expect(nis2ForSector(undefined)).toBeNull();
  });

  it('reports every sector, listed or not, so none looks unconsidered', () => {
    expect(nis2Verdicts()).toHaveLength(SECTOR_DEFINITIONS.length);
  });
});
