import { describe, expect, it } from 'vitest';

import {
  DEFAULT_LOCALE,
  LOCALES,
  isLocale,
  isUnlocalizedPath,
  localePath,
  negotiateLocale,
  switchLocalePath,
} from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { en } from '@/i18n/dictionaries/en';

describe('locale paths', () => {
  it('prefixes an application path', () => {
    expect(localePath('nl', '/incidents')).toBe('/nl/incidents');
    expect(localePath('fr', '/')).toBe('/fr');
  });

  it('replaces an existing prefix rather than stacking one', () => {
    // The switcher hands it a pathname that is already localized, and the
    // incident page builds links from paths that may be either form.
    expect(localePath('nl', '/fr/incidents/acme')).toBe('/nl/incidents/acme');
    expect(switchLocalePath('/fr/statistics', 'en')).toBe('/en/statistics');
  });

  it('keeps the query string and the fragment attached', () => {
    expect(localePath('fr', '/incidents?tag=health')).toBe('/fr/incidents?tag=health');
    expect(localePath('fr', '/methodology#claim-confidence')).toBe(
      '/fr/methodology#claim-confidence',
    );
  });

  it('leaves anything that is not an application path alone', () => {
    for (const value of ['https://example.org/x', 'mailto:a@b.c', '#main']) {
      expect(localePath('fr', value)).toBe(value);
    }
  });

  it('does not localize machine endpoints or the admin', () => {
    for (const path of ['/api/search', '/admin', '/admin/inbox', '/rss.xml', '/sitemap.xml']) {
      expect(isUnlocalizedPath(path)).toBe(true);
    }
    expect(isUnlocalizedPath('/incidents')).toBe(false);
    // A page whose own path merely starts with the same letters must not be
    // swallowed by the prefix check.
    expect(isUnlocalizedPath('/administration')).toBe(false);
  });
});

describe('Accept-Language negotiation', () => {
  it('picks the highest-quality language we speak', () => {
    expect(negotiateLocale('nl-BE,nl;q=0.9,en;q=0.8')).toBe('nl');
    expect(negotiateLocale('fr-BE,fr;q=0.9')).toBe('fr');
  });

  it('ignores the region', () => {
    expect(negotiateLocale('nl-NL')).toBe('nl');
    expect(negotiateLocale('fr-CA')).toBe('fr');
  });

  it('honours quality ordering rather than header order', () => {
    expect(negotiateLocale('de;q=1.0,fr;q=0.4,nl;q=0.9')).toBe('nl');
  });

  it('skips a language explicitly refused with q=0', () => {
    expect(negotiateLocale('nl;q=0,fr;q=0.5')).toBe('fr');
  });

  it('returns null rather than guessing when we speak nothing asked for', () => {
    // The caller decides the fallback; a guess dressed up as a match would
    // silently serve the wrong language and look deliberate.
    expect(negotiateLocale('de-DE,de;q=0.9')).toBeNull();
    expect(negotiateLocale(null)).toBeNull();
    expect(negotiateLocale('')).toBeNull();
  });
});

describe('dictionaries', () => {
  it('recognises exactly the configured locales', () => {
    for (const locale of LOCALES) expect(isLocale(locale)).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
    expect(LOCALES).toContain(DEFAULT_LOCALE);
  });

  /**
   * TypeScript already rejects a missing key, but it cannot see an *empty*
   * one — a translator leaving a placeholder behind compiles fine and ships a
   * blank heading.
   */
  it('has no empty string anywhere', () => {
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        expect(value.trim().length, `empty at ${path.join('.')}`).toBeGreaterThan(0);
        return;
      }
      if (Array.isArray(value)) {
        value.forEach((entry, index) => walk(entry, [...path, String(index)]));
        return;
      }
      if (typeof value === 'object' && value !== null) {
        for (const [key, entry] of Object.entries(value)) walk(entry, [...path, key]);
      }
    };

    for (const locale of LOCALES) walk(getDictionary(locale), [locale]);
  });

  it('carries the same shape in every language', () => {
    const shape = (value: unknown): unknown => {
      if (typeof value === 'function') return 'fn';
      if (Array.isArray(value)) return 'array';
      if (typeof value === 'object' && value !== null) {
        return Object.fromEntries(
          Object.entries(value)
            .map(([key, entry]) => [key, shape(entry)] as const)
            .sort(([a], [b]) => a.localeCompare(b)),
        );
      }
      return typeof value;
    };

    const reference = shape(en);
    for (const locale of LOCALES) {
      expect(shape(getDictionary(locale)), `${locale} diverges from en`).toEqual(reference);
    }
  });

  it('translates the pipeline steps rather than reusing the English ones', () => {
    // A shared array would type-check and read as deliberate; it is not.
    expect(getDictionary('fr').methodology.pipelineSteps).not.toEqual(
      getDictionary('en').methodology.pipelineSteps,
    );
    expect(getDictionary('nl').methodology.pipelineSteps).not.toEqual(
      getDictionary('en').methodology.pipelineSteps,
    );
  });
});
