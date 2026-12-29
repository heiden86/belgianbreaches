import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import {
  incidentSources,
  incidents,
  organizations,
  sources,
  tags,
  threatActors,
} from '@/lib/db/schema';

/** Global search behind the ⌘K command palette (spec §29). */

export type SearchResultKind = 'incident' | 'organisation' | 'group' | 'tag' | 'city' | 'sector';

export interface SearchResult {
  kind: SearchResultKind;
  title: string;
  subtitle: string | null;
  href: string;
}

export async function globalSearch(query: string, limit = 8): Promise<SearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const db = await getDb();
  const needle = `%${trimmed}%`;

  const [incidentRows, orgRows, actorRows, tagRows, cityRows, sectorRows] = await Promise.all([
    db
      .select({
        slug: incidents.slug,
        title: incidents.title,
        city: incidents.city,
        type: incidents.incidentType,
      })
      .from(incidents)
      .where(
        and(
          eq(incidents.status, 'PUBLISHED'),
          or(ilike(incidents.title, needle), ilike(incidents.shortDescription, needle)),
        ),
      )
      .orderBy(desc(incidents.publishedAt))
      .limit(limit),
    db
      .select({ slug: organizations.slug, name: organizations.name, sector: organizations.sector })
      .from(organizations)
      .where(
        and(
          ilike(organizations.name, needle),
          sql`exists (select 1 from ${incidents} where ${incidents.organizationId} = ${organizations.id} and ${incidents.status} = 'PUBLISHED')`,
        ),
      )
      .limit(limit),
    db
      .select({ slug: threatActors.slug, name: threatActors.name })
      .from(threatActors)
      .where(
        and(
          ilike(threatActors.name, needle),
          sql`exists (select 1 from ${incidents} where ${incidents.threatActorId} = ${threatActors.id} and ${incidents.status} = 'PUBLISHED')`,
        ),
      )
      .limit(limit),
    db.select({ slug: tags.slug, name: tags.name }).from(tags).where(ilike(tags.name, needle)).limit(limit),
    db
      .selectDistinct({ city: incidents.city })
      .from(incidents)
      .where(and(eq(incidents.status, 'PUBLISHED'), ilike(incidents.city, needle)))
      .limit(limit),
    db
      .selectDistinct({ sector: organizations.sector })
      .from(organizations)
      .where(
        and(
          ilike(organizations.sector, needle),
          sql`exists (select 1 from ${incidents} where ${incidents.organizationId} = ${organizations.id} and ${incidents.status} = 'PUBLISHED')`,
        ),
      )
      .limit(limit),
  ]);

  const results: SearchResult[] = [
    ...incidentRows.map((r) => ({
      kind: 'incident' as const,
      title: r.title,
      subtitle: [r.type, r.city].filter(Boolean).join(' — ') || null,
      href: `/incidents/${r.slug}`,
    })),
    ...orgRows.map((r) => ({
      kind: 'organisation' as const,
      title: r.name,
      subtitle: r.sector,
      href: `/organisations/${r.slug}`,
    })),
    ...actorRows.map((r) => ({
      kind: 'group' as const,
      title: r.name,
      subtitle: 'Threat actor',
      href: `/groups/${r.slug}`,
    })),
    ...tagRows.map((r) => ({
      kind: 'tag' as const,
      title: r.name,
      subtitle: 'Tag',
      href: `/incidents?tag=${encodeURIComponent(r.slug)}`,
    })),
    ...cityRows
      .filter((r) => r.city)
      .map((r) => ({
        kind: 'city' as const,
        title: r.city as string,
        subtitle: 'City',
        href: `/incidents?q=${encodeURIComponent(r.city as string)}`,
      })),
    ...sectorRows
      .filter((r) => r.sector)
      .map((r) => ({
        kind: 'sector' as const,
        title: r.sector as string,
        subtitle: 'Sector',
        href: `/incidents?sector=${encodeURIComponent(r.sector as string)}`,
      })),
  ];

  return results.slice(0, limit * 2);
}

/** Distinct facet values used to populate the filter bar dropdowns. */
export async function getFacets(): Promise<{
  sectors: string[];
  provinces: string[];
  actors: { slug: string; name: string }[];
  organisations: { slug: string; name: string }[];
  sources: { slug: string; name: string }[];
}> {
  const db = await getDb();
  const [sectorRows, provinceRows, actorRows, organisationRows, sourceRows] = await Promise.all([
    db
      .selectDistinct({ value: organizations.sector })
      .from(organizations)
      .innerJoin(incidents, eq(incidents.organizationId, organizations.id))
      .where(and(sql`${organizations.sector} is not null`, eq(incidents.status, 'PUBLISHED'))),
    db
      .selectDistinct({ value: incidents.province })
      .from(incidents)
      .where(and(sql`${incidents.province} is not null`, eq(incidents.status, 'PUBLISHED'))),
    db
      .select({ slug: threatActors.slug, name: threatActors.name })
      .from(threatActors)
      .innerJoin(incidents, eq(incidents.threatActorId, threatActors.id))
      .where(eq(incidents.status, 'PUBLISHED'))
      .groupBy(threatActors.id)
      .orderBy(threatActors.name),
    db
      .selectDistinct({ slug: organizations.slug, name: organizations.name })
      .from(organizations)
      .innerJoin(incidents, eq(incidents.organizationId, organizations.id))
      .where(eq(incidents.status, 'PUBLISHED'))
      .orderBy(organizations.name),
    db
      .selectDistinct({ slug: sources.slug, name: sources.name })
      .from(sources)
      .innerJoin(incidentSources, eq(incidentSources.sourceId, sources.id))
      .innerJoin(incidents, eq(incidents.id, incidentSources.incidentId))
      .where(eq(incidents.status, 'PUBLISHED'))
      .orderBy(sources.name),
  ]);

  return {
    sectors: sectorRows.map((r) => r.value).filter((v): v is string => Boolean(v)).sort(),
    provinces: provinceRows.map((r) => r.value).filter((v): v is string => Boolean(v)).sort(),
    actors: actorRows,
    organisations: organisationRows,
    sources: sourceRows,
  };
}
