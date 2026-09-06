import { and, asc, desc, eq, inArray, like, sql } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { MAX_PAGE_SIZE } from '@/lib/db/filters';
import { incidentTags, incidents, organizations, tags, threatActors } from '@/lib/db/schema';
import { slugify } from '@/lib/utils/slug';
import { stableId } from '@/lib/utils/hash';
import type { Organization, Tag, ThreatActor } from '@/types';

/** Organisations, threat actors and tags. */

export interface OrganizationWithCounts extends Organization {
  incidentCount: number;
  lastIncidentAt: Date | null;
}

export async function listOrganizations(options: {
  search?: string;
  sector?: string;
  limit?: number;
} = {}): Promise<OrganizationWithCounts[]> {
  const db = await getDb();
  const conditions = [];
  if (options.search) conditions.push(like(organizations.name, `%${options.search.trim()}%`));
  if (options.sector) conditions.push(eq(organizations.sector, options.sector));

  const rows = await db
    .select({
      org: organizations,
      incidentCount: sql<number>`count(${incidents.id})`,
      lastIncidentAt: sql<number | null>`max(coalesce(${incidents.attackDate}, ${incidents.publishedAt}, ${incidents.createdAt}))`,
    })
    .from(organizations)
    .leftJoin(
      incidents,
      and(eq(incidents.organizationId, organizations.id), eq(incidents.status, 'PUBLISHED')),
    )
    .where(conditions.length ? and(...conditions) : undefined)
    .groupBy(organizations.id)
    .orderBy(desc(sql`count(${incidents.id})`), asc(organizations.name))
    .limit(options.limit ?? 200);

  return rows.map((r) => ({
    ...(r.org as Organization),
    incidentCount: r.incidentCount,
    lastIncidentAt: fromEpoch(r.lastIncidentAt),
  }));
}

export async function getOrganizationBySlug(slug: string): Promise<Organization | null> {
  const db = await getDb();
  const [row] = await db.select().from(organizations).where(eq(organizations.slug, slug)).limit(1);
  return (row as Organization) ?? null;
}

export async function getOrganizationById(id: string): Promise<Organization | null> {
  const db = await getDb();
  const [row] = await db.select().from(organizations).where(eq(organizations.id, id)).limit(1);
  return (row as Organization) ?? null;
}

/**
 * Parent-company fields are optional here: ingestion creates organisations from
 * a feed, and a feed never says who owns a company. Somebody has to look it up
 * and cite where they looked, so the columns stay null until an editor does.
 */
export type OrganizationInput = Omit<
  Organization,
  'id' | 'createdAt' | 'updatedAt' | 'parentName' | 'parentCountry' | 'parentSourceUrl'
> & {
  id?: string;
  parentName?: string | null;
  parentCountry?: string | null;
  parentSourceUrl?: string | null;
};

export async function createOrganization(input: OrganizationInput): Promise<Organization> {
  const db = await getDb();
  const now = new Date();
  const [row] = await db
    .insert(organizations)
    .values({
      ...input,
      id: input.id ?? stableId('org', input.slug),
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return row as Organization;
}

export async function updateOrganization(
  id: string,
  patch: Partial<OrganizationInput>,
): Promise<Organization | null> {
  const db = await getDb();
  const [row] = await db
    .update(organizations)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(organizations.id, id))
    .returning();
  return (row as Organization) ?? null;
}

/** Finds an organisation by slug, creating a minimal record when absent. */
export async function ensureOrganization(
  name: string,
  defaults: Partial<OrganizationInput> = {},
): Promise<Organization> {
  const slug = slugify(name);
  const existing = await getOrganizationBySlug(slug);
  if (existing) return existing;
  return createOrganization({
    name,
    slug,
    legalName: null,
    website: null,
    domain: null,
    logoUrl: null,
    sector: null,
    country: 'BE',
    city: null,
    province: null,
    latitude: null,
    longitude: null,
    description: null,
    ...defaults,
  });
}

/* ---------------------------------------------------------------------- */
/* Threat actors                                                           */
/* ---------------------------------------------------------------------- */

export interface ThreatActorWithCounts extends ThreatActor {
  incidentCount: number;
  lastActivityAt: Date | null;
  sectors: string[];
  /** Percentage change in published activity: last 30 days vs preceding 30. */
  trend: number | null;
}

export async function listThreatActors(limit = MAX_PAGE_SIZE): Promise<ThreatActorWithCounts[]> {
  const db = await getDb();
  const recentStart = new Date(Date.now() - 30 * 86_400_000);
  const previousStart = new Date(Date.now() - 60 * 86_400_000);
  const recentStartEpoch = epoch(recentStart);
  const previousStartEpoch = epoch(previousStart);
  const rows = await db
    .select({
      actor: threatActors,
      incidentCount: sql<number>`count(${incidents.id})`,
      lastActivityAt: sql<number | null>`max(coalesce(${incidents.attackDate}, ${incidents.publishedAt}, ${incidents.createdAt}))`,
      recentCount: sql<number>`count(${incidents.id}) filter (
        where coalesce(${incidents.attackDate}, ${incidents.publishedAt}, ${incidents.createdAt}) >= ${recentStartEpoch}
      )`,
      previousCount: sql<number>`count(${incidents.id}) filter (
        where coalesce(${incidents.attackDate}, ${incidents.publishedAt}, ${incidents.createdAt}) >= ${previousStartEpoch}
          and coalesce(${incidents.attackDate}, ${incidents.publishedAt}, ${incidents.createdAt}) < ${recentStartEpoch}
      )`,
    })
    .from(threatActors)
    .leftJoin(
      incidents,
      and(eq(incidents.threatActorId, threatActors.id), eq(incidents.status, 'PUBLISHED')),
    )
    .groupBy(threatActors.id)
    .orderBy(desc(sql`count(${incidents.id})`), asc(threatActors.name))
    .limit(limit);

  const ids = rows.map((r) => r.actor.id);
  const sectorRows = ids.length
    ? await db
        .select({ actorId: incidents.threatActorId, sector: organizations.sector })
        .from(incidents)
        .innerJoin(organizations, eq(organizations.id, incidents.organizationId))
        .where(
          and(inArray(incidents.threatActorId, ids), eq(incidents.status, 'PUBLISHED')),
        )
    : [];

  return rows.map((r) => ({
    ...(r.actor as ThreatActor),
    incidentCount: r.incidentCount,
    lastActivityAt: fromEpoch(r.lastActivityAt),
    trend:
      r.previousCount === 0
        ? r.recentCount > 0
          ? 100
          : null
        : Math.round(((r.recentCount - r.previousCount) / r.previousCount) * 100),
    sectors: [
      ...new Set(
        sectorRows
          .filter((s) => s.actorId === r.actor.id && s.sector)
          .map((s) => s.sector as string),
      ),
    ],
  }));
}

const epoch = (value: Date): number => Math.floor(value.getTime() / 1000);
const fromEpoch = (value: number | null): Date | null =>
  value === null ? null : new Date(value * 1000);

export async function getThreatActorBySlug(slug: string): Promise<ThreatActor | null> {
  const db = await getDb();
  const [row] = await db.select().from(threatActors).where(eq(threatActors.slug, slug)).limit(1);
  return (row as ThreatActor) ?? null;
}

export type ThreatActorInput = Omit<ThreatActor, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string;
};

export async function createThreatActor(input: ThreatActorInput): Promise<ThreatActor> {
  const db = await getDb();
  const now = new Date();
  const [row] = await db
    .insert(threatActors)
    .values({
      ...input,
      id: input.id ?? stableId('act', input.slug),
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return row as ThreatActor;
}

export async function updateThreatActor(
  id: string,
  patch: Partial<ThreatActorInput>,
): Promise<ThreatActor | null> {
  const db = await getDb();
  const [row] = await db
    .update(threatActors)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(threatActors.id, id))
    .returning();
  return (row as ThreatActor) ?? null;
}

export async function ensureThreatActor(name: string): Promise<ThreatActor> {
  const slug = slugify(name);
  const existing = await getThreatActorBySlug(slug);
  if (existing) return existing;
  return createThreatActor({
    name,
    slug,
    aliases: [],
    description: null,
    website: null,
    externalReferences: [],
    firstSeenAt: new Date(),
  });
}

/* ---------------------------------------------------------------------- */
/* Tags                                                                    */
/* ---------------------------------------------------------------------- */

export async function listTags(): Promise<Tag[]> {
  const db = await getDb();
  const rows = await db.select().from(tags).orderBy(asc(tags.name));
  return rows as Tag[];
}

export async function ensureTag(name: string): Promise<Tag> {
  const db = await getDb();
  const slug = slugify(name);
  const [existing] = await db.select().from(tags).where(eq(tags.slug, slug)).limit(1);
  if (existing) return existing as Tag;
  const [row] = await db
    .insert(tags)
    .values({ id: stableId('tag', slug), name, slug })
    .returning();
  return row as Tag;
}

export async function setIncidentTags(incidentId: string, tagNames: string[]): Promise<void> {
  const db = await getDb();
  const resolved = await Promise.all(tagNames.filter(Boolean).map((name) => ensureTag(name)));
  await db.delete(incidentTags).where(eq(incidentTags.incidentId, incidentId));
  if (resolved.length === 0) return;
  await db
    .insert(incidentTags)
    .values(resolved.map((tag) => ({ incidentId, tagId: tag.id })))
    .onConflictDoNothing();
}
