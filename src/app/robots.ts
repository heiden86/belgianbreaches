import type { MetadataRoute } from 'next';

import { LOCALES } from '@/i18n/config';

const SITE_URL = process.env.SITE_URL ?? 'http://localhost:3000';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        /**
         * The raw-claims stream already sends `noindex`; disallowing it here
         * as well stops a crawler fetching it at all. Both are needed: the meta
         * tag only helps once the page has been read.
         */
        disallow: [
          '/admin',
          '/admin/',
          '/api/',
          ...LOCALES.map((locale) => `/${locale}/claims`),
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
