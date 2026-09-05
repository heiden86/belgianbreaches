import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from './config';
import { en, type Dictionary } from './dictionaries/en';
import { fr } from './dictionaries/fr';
import { nl } from './dictionaries/nl';

/**
 * Dictionary access.
 *
 * The locale is threaded explicitly through props rather than held in a
 * request-scoped store. That is more typing, and it is deliberate: this app runs
 * on Cloudflare Workers, where one isolate serves many requests concurrently. A
 * store that turned out not to be request-scoped would serve one visitor's
 * language to another — a bug that never throws, never shows up in a test, and
 * would be found by a reader seeing Dutch on a page they opened in French.
 * A prop cannot do that.
 */

const DICTIONARIES: Record<Locale, Dictionary> = { en, fr, nl };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

/**
 * Narrows a route param. Unknown values fall back rather than throwing: the
 * middleware already rejects unknown prefixes, so reaching this with something
 * else means a hand-typed URL, and a readable page beats a 500.
 */
export function resolveLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Convenience for components that hold a locale and build several links. */
export function linker(locale: Locale): (path: string) => string {
  return (path: string) => localePath(locale, path);
}

export type { Dictionary };
export * from './config';
