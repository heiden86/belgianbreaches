/**
 * Trilingual routing for a trilingual country.
 *
 * Belgium has three official languages and a platform that names Belgian
 * organisations cannot reasonably address them in one. Every locale carries its
 * own path prefix — `/fr/incidents`, `/nl/incidents`, `/en/incidents` — rather
 * than a cookie or a query flag, for three reasons that all matter here:
 *
 *  - a page can be linked, shared and cited in the language it was read in;
 *  - search engines can index and cross-reference the three versions (hreflang);
 *  - ISR keeps working, because the locale is part of the cache key. A
 *    cookie-driven UI would serve whichever language happened to be rendered
 *    first to everyone who hit the cache.
 *
 * The default is only ever a fallback: the middleware negotiates from the
 * visitor's own Accept-Language header before falling back to it.
 */

export const LOCALES = ['fr', 'nl', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/**
 * English is the source of truth for the dictionaries and the fallback when
 * negotiation finds nothing — deliberately *not* a claim that it is the
 * country's language. A Belgian visitor is served fr or nl by the middleware.
 */
export const DEFAULT_LOCALE: Locale = 'en';

/** Endonyms: a language picker that names languages in another one is useless. */
export const LOCALE_NAMES: Record<Locale, string> = {
  fr: 'Français',
  nl: 'Nederlands',
  en: 'English',
};

/** BCP-47 tags for `<html lang>`, hreflang and `Intl` formatting. */
export const LOCALE_TAGS: Record<Locale, string> = {
  fr: 'fr-BE',
  nl: 'nl-BE',
  en: 'en',
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/**
 * Prefixes an application path with a locale.
 *
 * Accepts paths that are already prefixed so callers can pass either form
 * without checking, and leaves absolute URLs, anchors and mail links alone.
 */
export function localePath(locale: Locale, path: string): string {
  if (!path.startsWith('/')) return path;

  const [pathname, ...rest] = path.split(/(?=[?#])/);
  const segments = (pathname ?? '/').split('/').filter(Boolean);
  if (isLocale(segments[0])) segments.shift();

  const suffix = rest.join('');
  return segments.length === 0 ? `/${locale}${suffix}` : `/${locale}/${segments.join('/')}${suffix}`;
}

/** The same page in another language, for the language switcher and hreflang. */
export function switchLocalePath(pathname: string, target: Locale): string {
  return localePath(target, pathname);
}

/**
 * Paths served outside the locale tree: machine endpoints and the editorial
 * back office, which is single-language by design (one newsroom, one working
 * language) and would otherwise triple the surface for no reader.
 */
export const UNLOCALIZED_PREFIXES = [
  '/admin',
  '/api',
  '/_next',
  '/rss.xml',
  '/sitemap.xml',
  '/robots.txt',
  '/favicon.ico',
];

export function isUnlocalizedPath(pathname: string): boolean {
  return UNLOCALIZED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Picks the best locale from an `Accept-Language` header.
 *
 * Quality values are honoured and the region is dropped (`nl-BE` and `nl-NL`
 * both mean Dutch here). Returns null when the visitor asked for nothing we
 * speak, so the caller can decide what the fallback is rather than being handed
 * a guess dressed up as a match.
 */
export function negotiateLocale(header: string | null): Locale | null {
  if (!header) return null;

  const ranked = header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params
        .map((param) => param.trim())
        .find((param) => param.startsWith('q='))
        ?.slice(2);
      const quality = q === undefined ? 1 : Number.parseFloat(q);
      return {
        language: (tag ?? '').trim().toLowerCase().split('-')[0] ?? '',
        quality: Number.isFinite(quality) ? quality : 0,
      };
    })
    .filter((entry) => entry.language.length > 0 && entry.quality > 0)
    .sort((a, b) => b.quality - a.quality);

  for (const entry of ranked) {
    if (isLocale(entry.language)) return entry.language;
  }
  return null;
}
