import { and, desc, eq, inArray, ilike, or, sql, type SQL } from 'drizzle-orm';

import { labelsForSector } from '@/config/sectors';
import { getDb } from '@/lib/db/client';
import { atOrAfter, atOrBefore, normalizePagination, toPaged, type IncidentFilters, type Paged, type Pagination } from '@/lib/db/filters';
import {
  dataTypes as dataTypesTable,
  incidentDataTypes,
  incidentMedia,
  incidentSources,
  incidentTags,
  incidentUpdates,
  incidents,
  organizations,
  sources as sourcesTable,
  tags as tagsTable,
  threatActors,
  importSuppressions,
} from '@/lib/db/schema';
import { randomId } from '@/lib/utils/hash';
import type {
  DataType,
  EntityScope,
  Incident,
  IncidentMedia,
  IncidentSource,
  IncidentSourceWithSource,
  IncidentUpdate,
  IncidentWithRelations,
  Organization,
  RedactionReason,
  Tag,
  ThreatActor,
  IncidentTranslation,
} from '@/types';

type IncidentRow = typeof incidents.$inferSelect;
type OrganizationRow = typeof organizations.$inferSelect;
type ThreatActorRow = typeof threatActors.$inferSelect;
type IncidentSourceRow = {
  source: typeof incidentSources.$inferSelect;
  sourceName: string | null;
};

/**
 * All incident reads and writes. Filtering, ordering and pagination happen in
 * SQL so the public listing never loads more rows than it renders (spec §38).
 */

function buildConditions(filters: IncidentFilters): SQL[] {
  const conditions: SQL[] = [];

  if (filters.status) conditions.push(eq(incidents.status, filters.status));
  if (filters.types?.length) conditions.push(inArray(incidents.incidentType, filters.types));
  if (filters.verificationStatuses?.length) {
    conditions.push(inArray(incidents.verificationStatus, filters.verificationStatuses));
  }
  if (filters.severities?.length) conditions.push(inArray(incidents.severity, filters.severities));
  if (filters.province) conditions.push(eq(incidents.province, filters.province));
  if (filters.featured !== undefined) conditions.push(eq(incidents.featured, filters.featured));
  if (filters.from) conditions.push(atOrAfter(incidentDate(), filters.from));
  if (filters.to) conditions.push(atOrBefore(incidentDate(), filters.to));
  if (filters.threatActorSlug) conditions.push(eq(threatActors.slug, filters.threatActorSlug));
  if (filters.organisationSlug) conditions.push(eq(organizations.slug, filters.organisationSlug));
  if (filters.sector) conditions.push(eq(organizations.sector, filters.sector));
  if (filters.sectorSlug) {
    const labels = labelsForSector(filters.sectorSlug);
    // An unknown slug must return nothing rather than everything: `inArray`
    // with an empty list is a SQL error in some dialects and a no-op in others,
    // and "no filter" would show every incident on a sector page.
    conditions.push(
      labels.length > 0 ? inArray(organizations.sector, labels) : sql`1 = 0`,
    );
  }

  if (filters.foreignParent) {
    // "Abroad" rather than "set": a Belgian organisation owned by a Belgian
    // group is recorded the same way, and it is not a cross-border record.
    conditions.push(
      sql`${organizations.parentCountry} is not null and upper(${organizations.parentCountry}) <> 'BE'`,
    );
  }
  if (filters.parentCountry) {
    conditions.push(sql`upper(${organizations.parentCountry}) = ${filters.parentCountry.toUpperCase()}`);
  }
  if (filters.entityScopes?.length) {
    conditions.push(inArray(incidents.entityScope, filters.entityScopes));
  }

  if (filters.search) {
    const needle = `%${filters.search.trim()}%`;
    const clause = or(
      ilike(incidents.title, needle),
      ilike(incidents.shortDescription, needle),
      ilike(incidents.city, needle),
      ilike(organizations.name, needle),
      ilike(threatActors.name, needle),
    );
    if (clause) conditions.push(clause);
  }

  if (filters.tagSlug) {
    conditions.push(
      sql`exists (select 1 from ${incidentTags}
                    join ${tagsTable} on ${tagsTable.id} = ${incidentTags.tagId}
                   where ${incidentTags.incidentId} = ${incidents.id}
                     and ${tagsTable.slug} = ${filters.tagSlug})`,
    );
  }

  if (filters.sourceSlug) {
    conditions.push(
      sql`exists (select 1 from ${incidentSources}
                    join ${sourcesTable} on ${sourcesTable.id} = ${incidentSources.sourceId}
                   where ${incidentSources.incidentId} = ${incidents.id}
                     and ${sourcesTable.slug} = ${filters.sourceSlug})`,
    );
  }

  return conditions;
}

/** The date an incident is sorted and bucketed by, with sensible fallbacks. */
function incidentDate(): SQL<Date> {
  return sql<Date>`coalesce(${incidents.attackDate}, ${incidents.publishedAt}, ${incidents.discoveredDate}, ${incidents.createdAt})`;
}

export async function listIncidents(
  filters: IncidentFilters = {},
  pagination?: Partial<Pagination>,
): Promise<Paged<IncidentWithRelations>> {
  const db = await getDb();
  const page = normalizePagination(pagination);
  const conditions = buildConditions(filters);
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = await db
    .select({ incident: incidents, organization: organizations, threatActor: threatActors })
    .from(incidents)
    .leftJoin(organizations, eq(incidents.organizationId, organizations.id))
    .leftJoin(threatActors, eq(incidents.threatActorId, threatActors.id))
    .where(where)
    .orderBy(desc(incidentDate()), desc(incidents.createdAt))
    .limit(page.perPage)
    .offset((page.page - 1) * page.perPage);

  const [countRow] = await db
    .select({ value: sql<number>`count(*)` })
    .from(incidents)
    .leftJoin(organizations, eq(incidents.organizationId, organizations.id))
    .leftJoin(threatActors, eq(incidents.threatActorId, threatActors.id))
    .where(where);

  const ids = rows.map((r) => r.incident.id);
  const [sourceRows, tagRows, mediaRows, dataTypeRows, updateRows] = await Promise.all([
    ids.length
      ? db
          .select({ source: incidentSources, sourceName: sourcesTable.name })
          .from(incidentSources)
          .leftJoin(sourcesTable, eq(sourcesTable.id, incidentSources.sourceId))
          .where(inArray(incidentSources.incidentId, ids))
      : [],
    ids.length
      ? db
          .select({ incidentId: incidentTags.incidentId, tag: tagsTable })
          .from(incidentTags)
          .innerJoin(tagsTable, eq(tagsTable.id, incidentTags.tagId))
          .where(inArray(incidentTags.incidentId, ids))
      : [],
    ids.length ? db.select().from(incidentMedia).where(inArray(incidentMedia.incidentId, ids)) : [],
    ids.length
      ? db
          .select({ incidentId: incidentDataTypes.incidentId, dataType: dataTypesTable })
          .from(incidentDataTypes)
          .innerJoin(dataTypesTable, eq(dataTypesTable.id, incidentDataTypes.dataTypeId))
          .where(inArray(incidentDataTypes.incidentId, ids))
      : [],
    ids.length
      ? db.select().from(incidentUpdates).where(inArray(incidentUpdates.incidentId, ids))
      : [],
  ]);

  const items = rows.map((row) =>
    hydrate(
      row.incident,
      row.organization,
      row.threatActor,
      sourceRows.filter((s) => s.source.incidentId === row.incident.id),
      tagRows.filter((t) => t.incidentId === row.incident.id).map((t) => t.tag),
      mediaRows.filter((m) => m.incidentId === row.incident.id),
      dataTypeRows.filter((d) => d.incidentId === row.incident.id).map((d) => d.dataType),
      updateRows.filter((u) => u.incidentId === row.incident.id),
    ),
  );

  return toPaged(items, countRow?.value ?? 0, page);
}

export async function getIncidentBySlug(slug: string): Promise<IncidentWithRelations | null> {
  return getIncidentBy(eq(incidents.slug, slug));
}

export async function getIncidentById(id: string): Promise<IncidentWithRelations | null> {
  return getIncidentBy(eq(incidents.id, id));
}

async function getIncidentBy(condition: SQL): Promise<IncidentWithRelations | null> {
  const db = await getDb();
  const [row] = await db
    .select({ incident: incidents, organization: organizations, threatActor: threatActors })
    .from(incidents)
    .leftJoin(organizations, eq(incidents.organizationId, organizations.id))
    .leftJoin(threatActors, eq(incidents.threatActorId, threatActors.id))
    .where(condition)
    .limit(1);

  if (!row) return null;

  const [sourceRows, tagRows, mediaRows, dataTypeRows, updateRows] = await Promise.all([
    db
      .select({ source: incidentSources, sourceName: sourcesTable.name })
      .from(incidentSources)
      .leftJoin(sourcesTable, eq(sourcesTable.id, incidentSources.sourceId))
      .where(eq(incidentSources.incidentId, row.incident.id)),
    db
      .select({ tag: tagsTable })
      .from(incidentTags)
      .innerJoin(tagsTable, eq(tagsTable.id, incidentTags.tagId))
      .where(eq(incidentTags.incidentId, row.incident.id)),
    db.select().from(incidentMedia).where(eq(incidentMedia.incidentId, row.incident.id)),
    db
      .select({ dataType: dataTypesTable })
      .from(incidentDataTypes)
      .innerJoin(dataTypesTable, eq(dataTypesTable.id, incidentDataTypes.dataTypeId))
      .where(eq(incidentDataTypes.incidentId, row.incident.id)),
    db.select().from(incidentUpdates).where(eq(incidentUpdates.incidentId, row.incident.id)),
  ]);

  return hydrate(
    row.incident,
    row.organization,
    row.threatActor,
    sourceRows,
    tagRows.map((t) => t.tag),
    mediaRows,
    dataTypeRows.map((d) => d.dataType),
    updateRows,
  );
}

function hydrate(
  incident: IncidentRow,
  organization: OrganizationRow | null,
  threatActor: ThreatActorRow | null,
  sourceRows: IncidentSourceRow[],
  tagRows: (typeof tagsTable.$inferSelect)[],
  mediaRows: (typeof incidentMedia.$inferSelect)[],
  dataTypeRows: (typeof dataTypesTable.$inferSelect)[],
  updateRows: (typeof incidentUpdates.$inferSelect)[],
): IncidentWithRelations {
  return {
    ...(incident as Incident),
    organization: (organization as Organization | null) ?? null,
    threatActor: (threatActor as ThreatActor | null) ?? null,
    sources: sourceRows.map((row) => ({
      ...(row.source as IncidentSource),
      sourceName: row.sourceName,
    }) as IncidentSourceWithSource).sort(
      (a, b) => Number(b.isPrimary) - Number(a.isPrimary),
    ),
    tags: tagRows as Tag[],
    media: mediaRows as IncidentMedia[],
    // Special categories first: they are the part a reader must not miss.
    dataTypes: (dataTypeRows as DataType[])
      .slice()
      .sort(
        (a, b) =>
          Number(b.special) - Number(a.special) || a.labelEn.localeCompare(b.labelEn),
      ),
    // Newest first: a reader opening a record they already know wants to see
    // what changed since, not to re-read the original note.
    updates: (updateRows as IncidentUpdate[])
      .slice()
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()),
  };
}

/**
 * The redaction columns are optional here rather than required, because
 * creating or editing a record never withdraws it: withdrawal goes through
 * `redactIncident`, which insists on a reason. A form that could set
 * `status: 'REDACTED'` and leave the reason null would produce a tombstone
 * saying a record was withdrawn and refusing to say why.
 */
export type IncidentInput = Omit<
  Incident,
  | 'createdAt'
  | 'updatedAt'
  | 'id'
  | 'redactedAt'
  | 'redactionReason'
  | 'redactionNote'
  | 'entityScope'
  | 'sourceCaveat'
  | 'importFingerprint'
  | 'translations'
> & {
  id?: string;
  redactedAt?: Date | null;
  redactionReason?: RedactionReason | null;
  redactionNote?: string | null;
  /**
   * Optional for the same reason as the redaction columns: deciding whether a
   * source named the Belgian entity or the group it belongs to is a judgement,
   * and promotion from the inbox has nothing to base it on.
   */
  entityScope?: EntityScope | null;
  /**
   * Written by importers, not typed into the editor: a record created by hand
   * has no source caveat to carry over and no importer to fingerprint. Optional
   * so promotion from the inbox and the admin form need not mention them.
   */
  sourceCaveat?: string | null;
  importFingerprint?: string | null;
  /** Written by a translation pass, not by the editor form. */
  translations?: Record<string, IncidentTranslation>;
};

export async function createIncident(input: IncidentInput): Promise<Incident> {
  const db = await getDb();
  const now = new Date();
  const row = {
    ...input,
    id: input.id ?? randomId('inc'),
    createdAt: now,
    updatedAt: now,
  };
  const [created] = await db.insert(incidents).values(row).returning();
  return created as Incident;
}

export async function updateIncident(
  id: string,
  patch: Partial<IncidentInput>,
): Promise<Incident | null> {
  const db = await getDb();
  const [updated] = await db
    .update(incidents)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(incidents.id, id))
    .returning();
  return (updated as Incident) ?? null;
}

export async function deleteIncident(id: string): Promise<void> {
  const db = await getDb();

  // Every deletion leaves a tombstone, not just the ones that look imported.
  //
  // An importer keys on an upstream id and cannot tell a record it has never
  // seen from one somebody removed on purpose, so without this a deletion lasts
  // until the next run. Deciding who to write a tombstone for by reading
  // importFingerprint made the protection depend on a nullable column being
  // right: clear it, or delete a record an importer created before
  // fingerprinting, and the record quietly comes back. A tombstone nobody ever
  // looks up costs a row, so every deletion gets one and the question does not
  // need answering.
  //
  // Both in one transaction: a tombstone without a delete blocks a legitimate
  // re-import for ever, and a delete without a tombstone is the bug above.
  await db.transaction(async (tx) => {
    await tx
      .insert(importSuppressions)
      .values({ incidentId: id, reason: 'deleted_by_editor' })
      .onConflictDoNothing();
    await tx.delete(incidents).where(eq(incidents.id, id));
  });
}

export async function addIncidentSource(
  input: Omit<IncidentSource, 'id' | 'createdAt'> & { id?: string },
): Promise<IncidentSource> {
  const db = await getDb();
  const [created] = await db
    .insert(incidentSources)
    .values({ ...input, id: input.id ?? randomId('src'), createdAt: new Date() })
    .returning();
  return created as IncidentSource;
}

export async function removeIncidentSource(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(incidentSources).where(eq(incidentSources.id, id));
}

export async function addIncidentMedia(
  input: Omit<IncidentMedia, 'id' | 'createdAt'> & { id?: string },
): Promise<IncidentMedia> {
  const db = await getDb();
  const [created] = await db
    .insert(incidentMedia)
    .values({ ...input, id: input.id ?? randomId('med'), createdAt: new Date() })
    .returning();
  return created as IncidentMedia;
}

export async function listAllIncidentSlugs(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.select({ slug: incidents.slug }).from(incidents);
  return rows.map((r) => r.slug);
}

/** Published incidents only, newest first — used by the sitemap and RSS feed. */
export async function listPublishedForFeed(limit = 50): Promise<IncidentWithRelations[]> {
  const paged = await listIncidents({ status: 'PUBLISHED' }, { page: 1, perPage: limit });
  return paged.items;
}

/* ---------------------------------------------------------------------- */
/* Editorial trail                                                         */
/* ---------------------------------------------------------------------- */

export async function addIncidentUpdate(
  input: Omit<IncidentUpdate, 'id' | 'createdAt'> & { id?: string },
): Promise<IncidentUpdate> {
  const db = await getDb();
  const [created] = await db
    .insert(incidentUpdates)
    .values({ ...input, id: input.id ?? randomId('upd'), createdAt: new Date() })
    .returning();
  return created as IncidentUpdate;
}

export async function removeIncidentUpdate(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(incidentUpdates).where(eq(incidentUpdates.id, id));
}

/* ---------------------------------------------------------------------- */
/* Withdrawal                                                              */
/* ---------------------------------------------------------------------- */

/**
 * Withdraws a record without deleting it.
 *
 * The four columns move together, in one statement, which is the whole point of
 * having this function rather than a bare `updateIncident` call: a record whose
 * status said REDACTED while its reason was still null would render a tombstone
 * that announces a withdrawal and declines to explain it.
 */
export async function redactIncident(
  id: string,
  input: { reason: RedactionReason; note: string; at?: Date },
): Promise<Incident | null> {
  return updateIncident(id, {
    status: 'REDACTED',
    redactedAt: input.at ?? new Date(),
    redactionReason: input.reason,
    redactionNote: input.note,
  });
}

/**
 * Lifts a withdrawal, back to DRAFT rather than to PUBLISHED.
 *
 * Restoring straight to the public site would republish, in one click, text
 * that somebody decided was wrong enough to take down. Whoever lifts it has to
 * read it again and publish it deliberately.
 */
export async function restoreIncident(id: string): Promise<Incident | null> {
  return updateIncident(id, {
    status: 'DRAFT',
    redactedAt: null,
    redactionReason: null,
    redactionNote: null,
  });
}
