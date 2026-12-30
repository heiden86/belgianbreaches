import type { MetadataRoute } from 'next';

import { DEFAULT_LOCALE, LOCALES, LOCALE_TAGS, localePath } from '@/i18n/config';
import { SECTOR_DEFINITIONS } from '@/config/sectors';
import { listOrganizations, listThreatActors } from '@/lib/db/queries/entities';
import { listIncidents } from '@/lib/db/queries/incidents';
import { listSectorSummaries } from '@/lib/db/queries/sectors';
import { siteUrl } from '@/lib/site-url';

const SITE_URL = siteUrl();

/**
 * Every public path, once per language.
 *
 * `/claims` is deliberately absent: the raw-claims stream asks not to be
 * indexed, and listing it here would be arguing with ourselves.
 */
const STATIC_PATHS = [
  '/',
  '/incidents',
  '/sectors',
  '/organisations',
  '/groups',
  '/regulator',
  '/advisories',
  '/statistics',
  '/map',
  '/alerts',
  '/watchlist',
  '/sources',
  '/after-a-breach',
  '/methodology',
  '/nis2',
  '/cross-border',
  '/about',
  '/legal',
  '/report-error',
];

/**
 * One entry per locale, each declaring the other two as alternates.
 *
 * Without this the three language versions of a page look like duplicates of
 * each other to a crawler — which matters here more than usual, because they
 * describe the same named organisations and would compete for the same query.
 */
function entriesFor(
  path: string,
  lastModified: Date,
  changeFrequency: 'daily' | 'weekly',
  priority: number,
): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    LOCALES.map((locale) => [LOCALE_TAGS[locale], `${SITE_URL}${localePath(locale, path)}`]),
  );

  return LOCALES.map((locale) => ({
    url: `${SITE_URL}${localePath(locale, path)}`,
    lastModified,
    changeFrequency,
    priority,
    alternates: {
      languages: { ...languages, 'x-default': `${SITE_URL}${localePath(DEFAULT_LOCALE, path)}` },
    },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [incidents, organisations, actors] = await Promise.all([
    listIncidents({ status: 'PUBLISHED' }, { page: 1, perPage: 100 }),
    listOrganizations({ limit: 200 }),
    listThreatActors(100),
  ]);

  const now = new Date();
  const withSectorRecords = new Set(
    (await listSectorSummaries()).map((summary) => summary.slug),
  );
  const sectorSlugs = SECTOR_DEFINITIONS.map((sector) => sector.slug).filter((slug) =>
    withSectorRecords.has(slug),
  );

  return [
    ...STATIC_PATHS.flatMap((path) =>
      entriesFor(path, now, 'daily', path === '/' ? 1 : 0.7),
    ),
    ...incidents.items.flatMap((incident) =>
      entriesFor(`/incidents/${incident.slug}`, incident.updatedAt, 'weekly', 0.8),
    ),
    ...organisations
      .filter((org) => org.incidentCount > 0)
      .flatMap((org) => entriesFor(`/organisations/${org.slug}`, org.updatedAt, 'weekly', 0.5)),
    ...actors
      .filter((actor) => actor.incidentCount > 0)
      .flatMap((actor) => entriesFor(`/groups/${actor.slug}`, actor.updatedAt, 'weekly', 0.5)),
    // Sector pages exist when the aggregate query finds either a reviewed
    // incident or an unreviewed claim for the sector.
    ...sectorSlugs.flatMap((slug) => entriesFor(`/sectors/${slug}`, now, 'weekly', 0.6)),
  ];
}
