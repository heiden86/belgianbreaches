import { describe, expect, it } from 'vitest';

import {
  SECTOR_DEFINITIONS,
  labelsForSector,
  sectorBySlug,
  sectorFromLabel,
  labelForStoredSector,
  sectorLabel,
} from '@/config/sectors';
import { LOCALES } from '@/i18n/config';

describe('sector vocabulary', () => {
  it('folds the spellings that are actually in the database onto one slug', () => {
    // These four all exist in the live data and used to split one sector into
    // several half-empty pages.
    expect(sectorFromLabel('Legal & Professional services')).toBe('legal-professional');
    expect(sectorFromLabel('Legal services')).toBe('legal-professional');
    expect(sectorFromLabel('Professional services')).toBe('legal-professional');
    expect(sectorFromLabel('Professional Services')).toBe('legal-professional');
  });

  it('folds the connector wording too', () => {
    // ransomware.live supplies its own vocabulary in `activity`.
    expect(sectorFromLabel('Retail & E-Commerce')).toBe('retail');
    expect(sectorFromLabel('Government & Public Sector')).toBe('public-administration');
    expect(sectorFromLabel('Government & Defense')).toBe('public-administration');
    expect(sectorFromLabel('Information Technologies Consulting')).toBe('technology');
    expect(sectorFromLabel('Agriculture and Food Production')).toBe('agriculture-food');
    expect(sectorFromLabel('Not Found')).toBe('other');
  });

  it('ignores case and surrounding whitespace', () => {
    expect(sectorFromLabel('  healthcare  ')).toBe('healthcare');
    expect(sectorFromLabel('EDUCATION')).toBe('education');
  });

  it('returns null for an unknown or empty value rather than guessing', () => {
    expect(sectorFromLabel('Underwater basket weaving')).toBeNull();
    expect(sectorFromLabel('')).toBeNull();
    expect(sectorFromLabel(null)).toBeNull();
  });

  it('always includes the canonical label in its own alias list', () => {
    // A sector page builds its SQL `in (…)` from the alias list. If the
    // canonical spelling were missing, the page would silently drop the rows
    // it is most likely to have.
    for (const sector of SECTOR_DEFINITIONS) {
      expect(labelsForSector(sector.slug), sector.slug).toContain(sector.labelEn);
      expect(sectorFromLabel(sector.labelEn)).toBe(sector.slug);
    }
  });

  it('never maps one alias to two sectors', () => {
    const seen = new Map<string, string>();
    for (const sector of SECTOR_DEFINITIONS) {
      for (const alias of sector.aliases) {
        const key = alias.trim().toLowerCase();
        expect(seen.has(key), `"${alias}" claimed by ${seen.get(key)} and ${sector.slug}`).toBe(
          false,
        );
        seen.set(key, sector.slug);
      }
    }
  });

  it('has unique slugs and a label in every language', () => {
    const slugs = SECTOR_DEFINITIONS.map((sector) => sector.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const sector of SECTOR_DEFINITIONS) {
      for (const locale of LOCALES) {
        expect(sectorLabel(sector, locale).trim().length, `${sector.slug}/${locale}`).toBeGreaterThan(
          0,
        );
      }
      expect(sector.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('returns an empty match list for an unknown slug', () => {
    // The incident filter turns this into `1 = 0` rather than "no filter" —
    // see buildConditions in queries/incidents.ts.
    expect(labelsForSector('not-a-sector')).toEqual([]);
    expect(sectorBySlug('not-a-sector')).toBeNull();
  });

  it('shows an unrecognised stored value rather than hiding it', () => {
    // Losing an editor's wording would be worse than showing it untranslated.
    expect(labelForStoredSector('Something new', 'fr')).toBe('Something new');
    expect(labelForStoredSector('Healthcare', 'nl')).toBe('Gezondheidszorg');
    expect(labelForStoredSector(null, 'en')).toBeNull();
  });
});
