import type { MetadataRoute } from 'next';

import { listOrganizations, listThreatActors } from '@/lib/db/queries/entities';
import { listIncidents } from '@/lib/db/queries/incidents';

const SITE_URL = process.env.SITE_URL ?? 'http://localhost:3000';

const STATIC_PATHS = [
  '',
  '/incidents',
  '/organisations',
  '/groups',
  '/statistics',
  '/map',
  '/alerts',
  '/sources',
  '/methodology',
  '/about',
  '/legal',
  '/report-error',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [incidents, organisations, actors] = await Promise.all([
    listIncidents({ status: 'PUBLISHED' }, { page: 1, perPage: 100 }),
    listOrganizations({ limit: 200 }),
    listThreatActors(100),
  ]);

  return [
    ...STATIC_PATHS.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: path === '' ? 1 : 0.7,
    })),
    ...incidents.items.map((incident) => ({
      url: `${SITE_URL}/incidents/${incident.slug}`,
      lastModified: incident.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...organisations.filter((org) => org.incidentCount > 0).map((org) => ({
      url: `${SITE_URL}/organisations/${org.slug}`,
      lastModified: org.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    })),
    ...actors.filter((actor) => actor.incidentCount > 0).map((actor) => ({
      url: `${SITE_URL}/groups/${actor.slug}`,
      lastModified: actor.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    })),
  ];
}
