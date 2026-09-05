import { NextResponse, type NextRequest } from 'next/server';

import {
  DEFAULT_LOCALE,
  isLocale,
  isUnlocalizedPath,
  negotiateLocale,
} from '@/i18n/config';

/**
 * Sends every public request to a locale-prefixed path.
 *
 * Order of preference: an explicit choice the visitor made (the cookie the
 * language switcher writes), then their browser's Accept-Language, then the
 * fallback. The cookie comes first because a person who picked Dutch on a
 * French-configured machine meant it, and having the header quietly overrule
 * them on the next click would look like the switcher is broken.
 *
 * Machine endpoints and the admin are left alone — see UNLOCALIZED_PREFIXES.
 */

const LOCALE_COOKIE = 'NEXT_LOCALE';
/** A year: the choice should outlive the session it was made in. */
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function middleware(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;

  if (isUnlocalizedPath(pathname)) return NextResponse.next();

  const [first] = pathname.split('/').filter(Boolean);
  if (isLocale(first)) {
    // Already localized. Record the language actually being read so a visitor
    // who navigates by editing the URL is not redirected away from it later.
    const response = NextResponse.next();
    if (request.cookies.get(LOCALE_COOKIE)?.value !== first) {
      response.cookies.set(LOCALE_COOKIE, first, { maxAge: COOKIE_MAX_AGE, path: '/' });
    }
    return response;
  }

  const stored = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(stored)
    ? stored
    : (negotiateLocale(request.headers.get('accept-language')) ?? DEFAULT_LOCALE);

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  url.search = search;

  // 307, not 308: the mapping from `/incidents` to a language depends on who is
  // asking, so it must not be cached as permanent by the visitor's browser.
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: [
    /**
     * Everything except the machine endpoints, Next internals and anything that
     * looks like a static file. Kept as one negative lookahead because the
     * matcher is evaluated before the request reaches our code.
     */
    '/((?!api|admin|_next|rss\\.xml|sitemap\\.xml|robots\\.txt|.*\\.[\\w]+$).*)',
  ],
};
