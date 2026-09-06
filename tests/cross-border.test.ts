import { describe, expect, it } from 'vitest';

import {
  COMMON_PARENT_COUNTRIES,
  countryName,
  isCountryCode,
  normaliseCountryCode,
} from '@/config/countries';
import { entityScopeLabel, entityScopeNote } from '@/i18n/vocabulary';
import { hasForeignParent, resolveParent } from '@/lib/editorial/cross-border';
import { LOCALES } from '@/i18n/config';
import { ENTITY_SCOPES, type Organization } from '@/types';

/**
 * The cross-border axis answers "which entity did the source actually name?".
 * Getting it wrong attaches a foreign group's breach to a Belgian company's
 * page, or the reverse, so the rules that decide when the note appears at all
 * are tested rather than assumed.
 */

function organisation(overrides: Partial<Organization> = {}): Organization {
  return {
    parentName: null,
    parentCountry: null,
    parentSourceUrl: null,
    ...overrides,
  } as Organization;
}

describe('country codes', () => {
  it('accepts two letters and nothing else', () => {
    expect(isCountryCode('FR')).toBe(true);
    expect(isCountryCode('fr')).toBe(true);
    for (const value of ['FRA', 'F', '', '12', null, undefined, 42]) {
      expect(isCountryCode(value), String(value)).toBe(false);
    }
  });

  it('normalises to uppercase, or to null', () => {
    expect(normaliseCountryCode('nl')).toBe('NL');
    expect(normaliseCountryCode('NLD')).toBeNull();
    expect(normaliseCountryCode(null)).toBeNull();
    expect(normaliseCountryCode('  ')).toBeNull();
  });

  it('names a country in the reader’s language', () => {
    expect(countryName('FR', 'fr')).toBe('France');
    expect(countryName('DE', 'fr')).toBe('Allemagne');
    expect(countryName('DE', 'nl')).toBe('Duitsland');
    expect(countryName('DE', 'en')).toBe('Germany');
  });

  it('is case-insensitive about the code it is given', () => {
    expect(countryName('lu', 'en')).toBe(countryName('LU', 'en'));
  });

  it('returns null rather than an empty label for a non-code', () => {
    expect(countryName(null, 'en')).toBeNull();
    expect(countryName('BELGIUM', 'en')).toBeNull();
  });

  it('suggests only well-formed codes, each once', () => {
    for (const code of COMMON_PARENT_COUNTRIES) {
      expect(isCountryCode(code), code).toBe(true);
      expect(code, code).toBe(code.toUpperCase());
    }
    expect(new Set(COMMON_PARENT_COUNTRIES).size).toBe(COMMON_PARENT_COUNTRIES.length);
  });
});

describe('when a record counts as cross-border', () => {
  it('needs a parent that is actually abroad', () => {
    expect(hasForeignParent(organisation({ parentName: 'Acme Group', parentCountry: 'FR' }))).toBe(
      true,
    );
  });

  it('does not count a Belgian group as cross-border', () => {
    // A Belgian company owned by a Belgian group is recorded the same way and
    // is not a cross-border record; the note must stay off its page.
    expect(hasForeignParent(organisation({ parentName: 'Acme Group', parentCountry: 'BE' }))).toBe(
      false,
    );
    expect(hasForeignParent(organisation({ parentName: 'Acme Group', parentCountry: 'be' }))).toBe(
      false,
    );
  });

  it('says no when half the ownership is missing', () => {
    expect(hasForeignParent(organisation({ parentName: 'Acme Group' }))).toBe(false);
    expect(hasForeignParent(organisation({ parentCountry: 'FR' }))).toBe(false);
  });

  it('says no for a record with no organisation at all', () => {
    expect(hasForeignParent(null)).toBe(false);
    expect(hasForeignParent(undefined)).toBe(false);
  });
});

describe('which entity was named', () => {
  it('labels the two decisions and the absence of one, in all three languages', () => {
    for (const locale of LOCALES) {
      const labels = [...ENTITY_SCOPES, null].map((scope) => entityScopeLabel(scope, locale));
      for (const label of labels) expect(label.length, locale).toBeGreaterThan(0);
      // "Not decided" has to read differently from both answers, or a reader
      // cannot tell an unassessed record from an assessed one.
      expect(new Set(labels).size, locale).toBe(3);
    }
  });

  it('explains each state, and never leaves the undecided one unexplained', () => {
    for (const locale of LOCALES) {
      const notes = [...ENTITY_SCOPES, null].map((scope) => entityScopeNote(scope, locale));
      for (const note of notes) expect(note.length, locale).toBeGreaterThan(20);
      expect(new Set(notes).size, locale).toBe(3);
    }
  });
});

/**
 * The ownership rule, tested here rather than through the admin form, because
 * it is the guarantee that no page ever asserts who owns a company on nothing
 * but an editor's memory.
 */
describe('recording who owns a company', () => {
  const accept = (url: string) => url;
  const reject = () => null;

  it('accepts a parent that arrives with a country and a source', () => {
    const result = resolveParent(
      {
        parentName: 'Acme Group',
        parentCountry: 'fr',
        parentSourceUrl: 'https://example.org/ownership',
      },
      accept,
    );
    expect(result).toEqual({
      ok: true,
      value: {
        parentName: 'Acme Group',
        parentCountry: 'FR',
        parentSourceUrl: 'https://example.org/ownership',
      },
    });
  });

  it('refuses a parent with no source', () => {
    // An unsourced parent is indistinguishable, on the page, from one somebody
    // actually looked up — which is exactly why it cannot be saved.
    const result = resolveParent(
      { parentName: 'Acme Group', parentCountry: 'FR', parentSourceUrl: null },
      accept,
    );
    expect(result).toEqual({ ok: false, reason: 'SOURCE_REQUIRED' });
  });

  it('refuses a parent whose source the URL guard rejected', () => {
    const result = resolveParent(
      {
        parentName: 'Acme Group',
        parentCountry: 'FR',
        parentSourceUrl: 'http://192.168.0.1/internal',
      },
      reject,
    );
    expect(result).toEqual({ ok: false, reason: 'SOURCE_REJECTED' });
  });

  it('refuses a parent with no country', () => {
    const result = resolveParent(
      { parentName: 'Acme Group', parentCountry: null, parentSourceUrl: 'https://example.org/o' },
      accept,
    );
    expect(result).toEqual({ ok: false, reason: 'COUNTRY_REQUIRED' });
  });

  it('refuses a country that is not a code', () => {
    const result = resolveParent(
      { parentName: 'Acme Group', parentCountry: 'France', parentSourceUrl: 'https://x.example/o' },
      accept,
    );
    expect(result).toEqual({ ok: false, reason: 'COUNTRY_INVALID' });
  });

  it('clears the country and the source when the parent is removed', () => {
    // Otherwise the database keeps describing a group the record no longer
    // names, and the next editor has no way to tell.
    const result = resolveParent(
      { parentName: null, parentCountry: 'FR', parentSourceUrl: 'https://example.org/o' },
      accept,
    );
    expect(result).toEqual({
      ok: true,
      value: { parentName: null, parentCountry: null, parentSourceUrl: null },
    });
  });

  it('accepts an organisation with no ownership recorded at all', () => {
    const result = resolveParent(
      { parentName: null, parentCountry: null, parentSourceUrl: null },
      accept,
    );
    expect(result.ok).toBe(true);
  });
});
