import type { MetadataRoute } from 'next';

import { LOCALES } from '@/i18n/config';
import { siteUrl } from '@/lib/site-url';

const SITE_URL = siteUrl();

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        /**
         * The pages of raw, unreviewed collection already send `noindex`;
         * disallowing them here as well stops a crawler fetching them at all.
         * Both are needed: the meta tag only helps once the page has been read,
         * and it speaks only to indexing, not to keeping a copy.
         *
         * `/live` is on this list because the console moved there mid-week and
         * this rule stayed pointed at `/claims` alone -- noindex without the
         * disallow, which is exactly the half-measure the comment above warns
         * about. Both pages show the same unreviewed criminal claims.
         */
        disallow: [
          '/admin',
          '/admin/',
          '/api/',
          ...LOCALES.flatMap((locale) => [`/${locale}/claims`, `/${locale}/live`]),
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
