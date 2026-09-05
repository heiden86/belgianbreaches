import type { Metadata } from 'next';

import { DEFAULT_LOCALE, LOCALES, LOCALE_TAGS, localePath, type Locale } from './config';

/**
 * Canonical + hreflang for one page in one language.
 *
 * This is how search engines learn that three URLs are the same page in three
 * languages rather than three thin duplicates — which matters more here than on
 * a typical site, because the three versions describe the same named
 * organisations and would otherwise compete with each other.
 *
 * `x-default` points at English: it is what a visitor whose language we do not
 * speak gets from the middleware, so it should be what a search engine offers
 * them too.
 */
export function alternatesFor(locale: Locale, path: string): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const candidate of LOCALES) {
    languages[LOCALE_TAGS[candidate]] = localePath(candidate, path);
  }
  languages['x-default'] = localePath(DEFAULT_LOCALE, path);

  return { canonical: localePath(locale, path), languages };
}

/**
 * Marks a page as publishable but not indexable.
 *
 * Used by the raw-claims stream: the listings are public because withholding
 * them protects nobody, but an organisation named in a claim nobody has checked
 * should not be findable through it. `follow` stays on so the reviewed
 * incidents it links to are still discovered.
 */
export const NOT_INDEXED: Metadata['robots'] = {
  index: false,
  follow: true,
  googleBot: { index: false, follow: true },
};
