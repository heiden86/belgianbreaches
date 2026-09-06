'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import type { ActionState, TestConnectionState } from '@/app/admin/action-state';
import { requireAdmin } from '@/lib/auth/guard';
import { logAudit } from '@/lib/db/queries/audit';
import {
  createOrganization,
  createThreatActor,
  setIncidentTags,
  updateOrganization,
  updateThreatActor,
} from '@/lib/db/queries/entities';
import { CLAIM_SIGNAL_BY_SLUG, confidenceFor } from '@/config/claim-signals';
import { setIncidentDataTypes } from '@/lib/db/queries/data-types';
import {
  addIncidentSource,
  addIncidentUpdate,
  createIncident,
  deleteIncident,
  getIncidentById,
  listAllIncidentSlugs,
  redactIncident,
  removeIncidentSource,
  removeIncidentUpdate,
  restoreIncident,
  updateIncident,
} from '@/lib/db/queries/incidents';
import { deleteRawItem, getRawItem, updateRawItem } from '@/lib/db/queries/raw-items';
import { addRegulatorLink, removeRegulatorLink } from '@/lib/db/queries/regulator-links';
import { createSource, deleteSource, getSourceById, updateSource } from '@/lib/db/queries/sources';
import { resolveParent, type ParentRejection } from '@/lib/editorial/cross-border';
import { mergeRawItemIntoIncident, promoteRawItem } from '@/lib/editorial/promote';
import { buildContext, getConnector } from '@/lib/feeds/connectors';
import { ingestSourceById, runIngestion } from '@/lib/feeds/ingest';
import { safeUrlOrNull } from '@/lib/security/url-guard';
import { uniqueSlug } from '@/lib/utils/slug';
import {
  EDITABLE_INCIDENT_STATUSES,
  ENTITY_SCOPES,
  IMPACT_BASES,
  REDACTION_REASONS,
  REGULATOR_LINK_RELATIONS,
  INCIDENT_UPDATE_KINDS,
  INCIDENT_TYPES,
  SEVERITIES,
  SOURCE_TYPES,
  TRUST_LEVELS,
  VERIFICATION_STATUSES,
} from '@/types';

/**
 * Every admin mutation. All of them re-check the session server side and write
 * to the audit log — the client is never trusted (spec §42).
 */

const optionalString = z
  .string()
  .trim()
  .max(2000)
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

const optionalDate = z
  .string()
  .trim()
  .optional()
  .transform((value) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  });

const COUNT_MULTIPLIERS: Record<string, number> = {
  k: 1_000,
  m: 1_000_000,
  md: 1_000_000_000,
  mrd: 1_000_000_000,
  b: 1_000_000_000,
};

/**
 * People-impacted figures as sources actually write them: "5 300", "5,300",
 * "6,8 M", "1.2M", "80k". Stored as a plain integer so statistics can sum them.
 * Anything unparseable becomes null rather than a wrong number.
 */
const optionalCount = z
  .string()
  .trim()
  .optional()
  .transform((value) => {
    if (!value) return null;

    const compact = value.replace(/\s/g, '');
    const match = compact.match(/^([0-9]+(?:[.,][0-9]+)?)(k|m|md|mrd|b)?$/i);
    if (!match) return null;

    const [, rawNumber = '', suffix] = match;
    // A comma is a decimal separator in French and Dutch, a thousands separator
    // in English. Reading it as decimal is the safe choice: it can only
    // under-count, never inflate the figure.
    const base = Number(rawNumber.replace(',', '.'));
    if (!Number.isFinite(base)) return null;

    const multiplier = suffix ? (COUNT_MULTIPLIERS[suffix.toLowerCase()] ?? 1) : 1;
    const total = Math.round(base * multiplier);
    return total >= 0 && total <= 10_000_000_000 ? total : null;
  });

const optionalNumber = z
  .string()
  .trim()
  .optional()
  .transform((value) => {
    if (!value) return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  });

function fail(error: unknown): ActionState {
  return { status: 'error', message: error instanceof Error ? error.message : String(error) };
}

/* ---------------------------------------------------------------------- */
/* Raw inbox                                                               */
/* ---------------------------------------------------------------------- */

const rawStatusSchema = z.object({
  id: z.string().min(1).max(64),
  status: z.enum(['NEW', 'REVIEWING', 'ACCEPTED', 'IGNORED', 'IRRELEVANT', 'MERGED']),
});

export async function setRawItemStatus(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/inbox');
  const parsed = rawStatusSchema.parse({
    id: formData.get('id'),
    status: formData.get('status'),
  });

  const before = await getRawItem(parsed.id);
  await updateRawItem(parsed.id, { status: parsed.status });
  await logAudit({
    userId: session.userId,
    action: 'set_raw_status',
    entityType: 'raw_feed_item',
    entityId: parsed.id,
    before: { status: before?.status ?? null },
    after: { status: parsed.status },
  });

  revalidatePath('/admin/inbox');
}

export async function removeRawItem(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/inbox');
  const id = z.string().min(1).max(64).parse(formData.get('id'));

  const before = await getRawItem(id);
  await deleteRawItem(id);
  await logAudit({
    userId: session.userId,
    action: 'delete_raw_item',
    entityType: 'raw_feed_item',
    entityId: id,
    before: before ? { title: before.title, url: before.url } : null,
  });

  revalidatePath('/admin/inbox');
  redirect('/admin/inbox');
}

const promoteSchema = z.object({
  rawItemId: z.string().min(1).max(64),
  title: z.string().trim().min(3).max(300),
  shortDescription: z.string().trim().min(10).max(400),
  description: optionalString,
  incidentType: z.enum(INCIDENT_TYPES),
  verificationStatus: z.enum(VERIFICATION_STATUSES),
  severity: z.enum(SEVERITIES),
  organisationName: optionalString,
  threatActorName: optionalString,
  city: optionalString,
  province: optionalString,
  latitude: optionalNumber,
  longitude: optionalNumber,
  attackDate: optionalDate,
  publish: z.union([z.literal('on'), z.literal('')]).optional(),
});

export async function promoteToIncident(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin('/admin/inbox');

  const parsed = promoteSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Invalid form data.' };
  }

  let slug: string;
  try {
    const incident = await promoteRawItem({
      ...parsed.data,
      publish: formData.get('publish') === 'on',
      userId: session.userId,
    });
    slug = incident.slug;
  } catch (error) {
    return fail(error);
  }

  revalidatePath('/admin/inbox');
  revalidatePath('/admin/incidents');
  revalidatePath('/incidents');
  redirect(`/admin/incidents?created=${slug}`);
}

export async function mergeIntoIncident(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/inbox');
  const rawItemId = z.string().min(1).max(64).parse(formData.get('rawItemId'));
  const incidentId = z.string().min(1).max(64).parse(formData.get('incidentId'));

  await mergeRawItemIntoIncident(rawItemId, incidentId, session.userId);

  revalidatePath('/admin/inbox');
  revalidatePath('/admin/incidents');
  redirect(`/admin/incidents/${incidentId}`);
}

/* ---------------------------------------------------------------------- */
/* Incidents                                                               */
/* ---------------------------------------------------------------------- */

const incidentSchema = z.object({
  title: z.string().trim().min(3).max(300),
  shortDescription: z.string().trim().min(10).max(400),
  description: optionalString,
  incidentType: z.enum(INCIDENT_TYPES),
  verificationStatus: z.enum(VERIFICATION_STATUSES),
  severity: z.enum(SEVERITIES),
  // REDACTED is excluded on purpose: it is reached through redactIncident,
  // which requires a reason, and never by picking it out of a dropdown.
  status: z.enum(EDITABLE_INCIDENT_STATUSES),
  organizationId: optionalString,
  threatActorId: optionalString,
  city: optionalString,
  province: optionalString,
  latitude: optionalNumber,
  longitude: optionalNumber,
  attackDate: optionalDate,
  discoveredDate: optionalDate,
  dataVolume: optionalString,
  servicesImpacted: optionalString,
  peopleImpacted: optionalCount,
  peopleImpactedBasis: z
    .enum(IMPACT_BASES)
    .optional()
    .transform((value) => value ?? null),
  heroImageUrl: optionalString,
  // Empty means "not decided", which is a real answer here and the default one.
  entityScope: z
    .enum(ENTITY_SCOPES)
    .or(z.literal(''))
    .optional()
    .transform((value) => (value ? value : null)),
  tags: optionalString,
  featured: z.union([z.literal('on'), z.literal('')]).optional(),
  dataClaimed: z.union([z.literal('on'), z.literal('')]).optional(),
});

export async function saveIncident(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin('/admin/incidents');
  const id = formData.get('id');
  const parsed = incidentSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Invalid form data.' };
  }

  const data = parsed.data;
  const heroImageUrl = data.heroImageUrl ? safeUrlOrNull(data.heroImageUrl) : null;
  if (data.heroImageUrl && !heroImageUrl) {
    return { status: 'error', message: 'The hero image URL was rejected by the URL guard.' };
  }
  const featured = formData.get('featured') === 'on';
  const dataClaimed = formData.get('dataClaimed') === 'on';
  const tags = (data.tags ?? '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 12);

  // Repeated checkboxes again: read them off the FormData, keep only slugs that
  // exist in the published grid, and *derive* the level. The confidence column
  // is never taken from the form — that is what makes the rating checkable.
  const claimSignals = formData
    .getAll('claimSignal')
    .filter((value): value is string => typeof value === 'string')
    .filter((slug) => CLAIM_SIGNAL_BY_SLUG.has(slug));
  const claimConfidence = confidenceFor(claimSignals);

  let incidentId: string;

  try {
    if (typeof id === 'string' && id.length > 0) {
      const before = await getIncidentById(id);
      if (!before) return { status: 'error', message: 'Incident not found.' };

      await updateIncident(id, {
        ...data,
        heroImageUrl,
        featured,
        dataClaimed,
        claimSignals,
        claimConfidence,
        publishedAt:
          data.status === 'PUBLISHED' ? (before.publishedAt ?? new Date()) : before.publishedAt,
      });
      incidentId = id;

      await logAudit({
        userId: session.userId,
        action: 'update_incident',
        entityType: 'incident',
        entityId: id,
        before: {
          status: before.status,
          verificationStatus: before.verificationStatus,
          claimConfidence: before.claimConfidence,
        },
        after: {
          status: data.status,
          verificationStatus: data.verificationStatus,
          claimConfidence,
        },
      });
    } else {
      const slug = uniqueSlug(data.title, await listAllIncidentSlugs());
      const created = await createIncident({
        ...data,
        slug,
        country: 'BE',
        featured,
        dataClaimed,
        claimSignals,
        claimConfidence,
        heroImageUrl,
        publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
        isFixture: false,
      });
      incidentId = created.id;

      await logAudit({
        userId: session.userId,
        action: 'create_incident',
        entityType: 'incident',
        entityId: created.id,
        after: { slug: created.slug, status: created.status },
      });
    }

    await setIncidentTags(incidentId, tags);
    // Repeated checkbox inputs: `Object.fromEntries` keeps only the last value,
    // so the selection has to come off the FormData directly.
    await setIncidentDataTypes(
      incidentId,
      formData
        .getAll('dataType')
        .filter((value): value is string => typeof value === 'string')
        .map((value) => value.trim())
        .filter(Boolean),
    );
  } catch (error) {
    return fail(error);
  }

  revalidatePath('/admin/incidents');
  revalidatePath('/incidents');
  redirect(`/admin/incidents/${incidentId}?saved=1`);
}

/* ---------------------------------------------------------------------- */
/* Editorial trail                                                         */
/* ---------------------------------------------------------------------- */

const incidentUpdateSchema = z.object({
  incidentId: z.string().min(1).max(64),
  kind: z.enum(INCIDENT_UPDATE_KINDS),
  body: z.string().trim().min(10).max(2000),
  publishedAt: optionalDate,
});

/**
 * Appends a dated entry to a record's public trail.
 *
 * Never rewrites the incident itself. A correction that edited the original
 * text would erase the fact that a named organisation was described wrongly for
 * a while, which is exactly what this trail exists to prevent.
 */
export async function appendIncidentUpdate(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/incidents');
  const parsed = incidentUpdateSchema.parse(Object.fromEntries(formData.entries()));

  const created = await addIncidentUpdate({
    incidentId: parsed.incidentId,
    kind: parsed.kind,
    body: parsed.body,
    publishedAt: parsed.publishedAt ?? new Date(),
  });

  await logAudit({
    userId: session.userId,
    action: 'append_incident_update',
    entityType: 'incident',
    entityId: parsed.incidentId,
    after: { updateId: created.id, kind: created.kind },
  });

  revalidatePath(`/admin/incidents/${parsed.incidentId}`);
  revalidatePath('/incidents');
}

export async function deleteIncidentUpdate(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/incidents');
  const id = z.string().min(1).max(64).parse(formData.get('id'));
  const incidentId = z.string().min(1).max(64).parse(formData.get('incidentId'));

  await removeIncidentUpdate(id);
  // Removing a published entry is an editorial act, so it is logged as one.
  await logAudit({
    userId: session.userId,
    action: 'delete_incident_update',
    entityType: 'incident',
    entityId: incidentId,
    before: { updateId: id },
  });

  revalidatePath(`/admin/incidents/${incidentId}`);
  revalidatePath('/incidents');
}

const redactionSchema = z.object({
  id: z.string().min(1).max(64),
  reason: z.enum(REDACTION_REASONS),
  note: z.string().trim().min(10).max(2000),
});

/**
 * Withdraws a published record.
 *
 * Not a delete: the row stays, the URL stays, and the page answers 200 with the
 * reason. What it stops being is *findable* — every listing, statistic, search,
 * feed and digest on this platform filters `status = 'PUBLISHED'`, so the record
 * leaves all of them at once without any of them knowing this state exists.
 *
 * The note is required, and the schema is what makes it required. A tombstone
 * that says a record was withdrawn without saying why reads exactly like a
 * withdrawal made to please whoever complained loudest.
 */
export async function redactPublishedIncident(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin('/admin/incidents');
  const parsed = redactionSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return {
      status: 'error',
      message: parsed.error.issues[0]?.message ?? 'A reason and a public note are both required.',
    };
  }

  const before = await getIncidentById(parsed.data.id);
  if (!before) return { status: 'error', message: 'Incident not found.' };

  await redactIncident(parsed.data.id, { reason: parsed.data.reason, note: parsed.data.note });

  await logAudit({
    userId: session.userId,
    action: 'redact_incident',
    entityType: 'incident',
    entityId: parsed.data.id,
    before: { status: before.status, slug: before.slug, title: before.title },
    after: { status: 'REDACTED', reason: parsed.data.reason },
  });

  revalidatePath(`/admin/incidents/${parsed.data.id}`);
  revalidatePath('/incidents');
  revalidatePath(`/incidents/${before.slug}`);
  return { status: 'success', message: 'The record was withdrawn.' };
}

/** Lifts a withdrawal. Back to DRAFT, never straight back onto the public site. */
export async function restoreRedactedIncident(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/incidents');
  const id = z.string().min(1).max(64).parse(formData.get('id'));

  const before = await getIncidentById(id);
  await restoreIncident(id);

  await logAudit({
    userId: session.userId,
    action: 'restore_incident',
    entityType: 'incident',
    entityId: id,
    before: before ? { status: before.status, reason: before.redactionReason } : null,
    after: { status: 'DRAFT' },
  });

  revalidatePath(`/admin/incidents/${id}`);
  revalidatePath('/incidents');
  if (before) revalidatePath(`/incidents/${before.slug}`);
}

const regulatorLinkSchema = z.object({
  incidentId: z.string().min(1).max(64),
  rawFeedItemId: z.string().min(1).max(64),
  relation: z.enum(REGULATOR_LINK_RELATIONS),
  note: optionalString,
});

/**
 * Attaches a regulator publication to a record.
 *
 * Always a human act. The matcher proposes candidates by name and stops there,
 * because a name match is not a case match: the same organisation appears in
 * decisions about marketing lists and access requests far more often than about
 * a breach, and asserting otherwise on a page that names it would be inventing
 * a regulatory finding.
 */
export async function attachRegulatorLink(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/incidents');
  const parsed = regulatorLinkSchema.parse(Object.fromEntries(formData.entries()));

  const created = await addRegulatorLink({
    incidentId: parsed.incidentId,
    rawFeedItemId: parsed.rawFeedItemId,
    relation: parsed.relation,
    note: parsed.note,
  });

  await logAudit({
    userId: session.userId,
    action: 'attach_regulator_link',
    entityType: 'incident',
    entityId: parsed.incidentId,
    after: { linkId: created?.id ?? null, relation: parsed.relation },
  });

  revalidatePath(`/admin/incidents/${parsed.incidentId}`);
  revalidatePath('/incidents');
}

export async function detachRegulatorLink(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/incidents');
  const id = z.string().min(1).max(64).parse(formData.get('id'));
  const incidentId = z.string().min(1).max(64).parse(formData.get('incidentId'));

  await removeRegulatorLink(id);
  await logAudit({
    userId: session.userId,
    action: 'detach_regulator_link',
    entityType: 'incident',
    entityId: incidentId,
    before: { linkId: id },
  });

  revalidatePath(`/admin/incidents/${incidentId}`);
  revalidatePath('/incidents');
}

export async function removeIncident(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/incidents');
  const id = z.string().min(1).max(64).parse(formData.get('id'));

  const before = await getIncidentById(id);
  await deleteIncident(id);
  await logAudit({
    userId: session.userId,
    action: 'delete_incident',
    entityType: 'incident',
    entityId: id,
    before: before ? { slug: before.slug, title: before.title } : null,
  });

  revalidatePath('/admin/incidents');
  revalidatePath('/incidents');
  redirect('/admin/incidents');
}

const incidentSourceSchema = z.object({
  incidentId: z.string().min(1).max(64),
  url: z.string().trim().max(2048),
  title: z.string().trim().min(3).max(300),
  sourceType: z.enum(TRUST_LEVELS),
  publishedAt: optionalDate,
});

export async function addSourceToIncident(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/incidents');
  const parsed = incidentSourceSchema.parse(Object.fromEntries(formData.entries()));

  const url = safeUrlOrNull(parsed.url);
  if (!url) throw new Error('The source URL was rejected by the URL guard.');

  await addIncidentSource({
    incidentId: parsed.incidentId,
    rawFeedItemId: null,
    sourceId: null,
    url,
    title: parsed.title,
    publishedAt: parsed.publishedAt,
    sourceType: parsed.sourceType,
    isPrimary: false,
  });

  await logAudit({
    userId: session.userId,
    action: 'add_incident_source',
    entityType: 'incident',
    entityId: parsed.incidentId,
    after: { url, title: parsed.title },
  });

  revalidatePath(`/admin/incidents/${parsed.incidentId}`);
}

export async function deleteIncidentSource(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/incidents');
  const id = z.string().min(1).max(64).parse(formData.get('id'));
  const incidentId = z.string().min(1).max(64).parse(formData.get('incidentId'));

  await removeIncidentSource(id);
  await logAudit({
    userId: session.userId,
    action: 'remove_incident_source',
    entityType: 'incident',
    entityId: incidentId,
    before: { sourceId: id },
  });

  revalidatePath(`/admin/incidents/${incidentId}`);
}

/* ---------------------------------------------------------------------- */
/* Organisations & threat actors                                           */
/* ---------------------------------------------------------------------- */

const organisationSchema = z.object({
  id: optionalString,
  name: z.string().trim().min(2).max(190),
  legalName: optionalString,
  sector: optionalString,
  city: optionalString,
  province: optionalString,
  domain: optionalString,
  website: optionalString,
  logoUrl: optionalString,
  latitude: optionalNumber,
  longitude: optionalNumber,
  description: optionalString,
  parentName: optionalString,
  parentCountry: optionalString,
  parentSourceUrl: optionalString,
});

const PARENT_ERRORS: Record<ParentRejection, string> = {
  SOURCE_REJECTED: 'The ownership source URL was rejected.',
  SOURCE_REQUIRED: 'A parent group needs a source URL saying where the ownership comes from.',
  COUNTRY_REQUIRED: 'A parent group needs its country as an ISO-3166 alpha-2 code, e.g. FR or NL.',
  COUNTRY_INVALID: 'The country code must be two letters, e.g. FR or NL.',
};

export async function saveOrganisation(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin('/admin/organisations');
  const parsed = organisationSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Invalid form data.' };
  }

  const { id, website, logoUrl, parentName, parentCountry, parentSourceUrl, ...rest } =
    parsed.data;
  const safeWebsite = website ? safeUrlOrNull(website) : null;
  const safeLogoUrl = logoUrl ? safeUrlOrNull(logoUrl) : null;
  if (website && !safeWebsite) {
    return { status: 'error', message: 'The organisation website URL was rejected.' };
  }
  if (logoUrl && !safeLogoUrl) {
    return { status: 'error', message: 'The organisation logo URL was rejected.' };
  }

  // Ownership is validated by a rule that lives outside this action so it can
  // be tested without an admin session — see lib/editorial/cross-border.ts.
  const resolved = resolveParent(
    { parentName, parentCountry, parentSourceUrl },
    (url) => safeUrlOrNull(url),
  );
  if (!resolved.ok) return { status: 'error', message: PARENT_ERRORS[resolved.reason] };
  const parent = resolved.value;

  try {
    if (id) {
      await updateOrganization(id, {
        ...rest,
        ...parent,
        website: safeWebsite,
        logoUrl: safeLogoUrl,
      });
      await logAudit({
        userId: session.userId,
        action: 'update_organisation',
        entityType: 'organization',
        entityId: id,
        after: { name: rest.name },
      });
    } else {
      const created = await createOrganization({
        ...rest,
        ...parent,
        slug: uniqueSlug(rest.name, []),
        logoUrl: safeLogoUrl,
        country: 'BE',
        website: safeWebsite,
      });
      await logAudit({
        userId: session.userId,
        action: 'create_organisation',
        entityType: 'organization',
        entityId: created.id,
        after: { name: created.name },
      });
    }
  } catch (error) {
    return fail(error);
  }

  revalidatePath('/admin/organisations');
  revalidatePath('/organisations');
  return { status: 'success', message: 'Organisation saved.' };
}

const actorSchema = z.object({
  id: optionalString,
  name: z.string().trim().min(2).max(120),
  aliases: optionalString,
  description: optionalString,
});

export async function saveThreatActor(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin('/admin/groups');
  const parsed = actorSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Invalid form data.' };
  }

  const aliases = (parsed.data.aliases ?? '')
    .split(',')
    .map((alias) => alias.trim())
    .filter(Boolean)
    .slice(0, 12);

  try {
    if (parsed.data.id) {
      await updateThreatActor(parsed.data.id, {
        name: parsed.data.name,
        aliases,
        description: parsed.data.description,
      });
      await logAudit({
        userId: session.userId,
        action: 'update_threat_actor',
        entityType: 'threat_actor',
        entityId: parsed.data.id,
        after: { name: parsed.data.name },
      });
    } else {
      const created = await createThreatActor({
        name: parsed.data.name,
        slug: uniqueSlug(parsed.data.name, []),
        aliases,
        description: parsed.data.description,
        website: null,
        externalReferences: [],
        firstSeenAt: new Date(),
      });
      await logAudit({
        userId: session.userId,
        action: 'create_threat_actor',
        entityType: 'threat_actor',
        entityId: created.id,
        after: { name: created.name },
      });
    }
  } catch (error) {
    return fail(error);
  }

  revalidatePath('/admin/groups');
  revalidatePath('/groups');
  return { status: 'success', message: 'Threat actor saved.' };
}

/* ---------------------------------------------------------------------- */
/* Sources & ingestion                                                     */
/* ---------------------------------------------------------------------- */

const sourceSchema = z.object({
  id: optionalString,
  name: z.string().trim().min(2).max(160),
  type: z.enum(SOURCE_TYPES),
  connector: z.string().trim().min(1).max(60),
  feedUrl: optionalString,
  baseUrl: optionalString,
  language: optionalString,
  country: optionalString,
  trustLevel: z.enum(TRUST_LEVELS),
  pollInterval: z.coerce.number().int().min(0).max(10_080),
  description: optionalString,
  enabled: z.union([z.literal('on'), z.literal('')]).optional(),
});

export async function saveSource(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin('/admin/sources');
  const parsed = sourceSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Invalid form data.' };
  }

  const data = parsed.data;
  const enabled = formData.get('enabled') === 'on';

  // Feed URLs are attacker-influenced input the server will fetch, so they go
  // through the SSRF guard before they are ever stored.
  const feedUrl = data.feedUrl ? safeUrlOrNull(data.feedUrl) : null;
  if (data.feedUrl && !feedUrl) {
    return { status: 'error', message: 'The feed URL was rejected by the URL guard.' };
  }

  try {
    if (data.id) {
      await updateSource(data.id, {
        name: data.name,
        type: data.type,
        connector: data.connector,
        feedUrl,
        baseUrl: data.baseUrl ? safeUrlOrNull(data.baseUrl) : null,
        language: data.language,
        country: data.country,
        trustLevel: data.trustLevel,
        pollInterval: data.pollInterval,
        description: data.description,
        enabled,
      });
      await logAudit({
        userId: session.userId,
        action: 'update_source',
        entityType: 'source',
        entityId: data.id,
        after: { name: data.name, enabled },
      });
    } else {
      const created = await createSource({
        name: data.name,
        slug: uniqueSlug(data.name, []),
        type: data.type,
        connector: data.connector,
        feedUrl,
        baseUrl: data.baseUrl ? safeUrlOrNull(data.baseUrl) : null,
        enabled,
        pollInterval: data.pollInterval,
        language: data.language,
        country: data.country,
        logoUrl: null,
        trustLevel: data.trustLevel,
        config: null,
        description: data.description,
      });
      await logAudit({
        userId: session.userId,
        action: 'create_source',
        entityType: 'source',
        entityId: created.id,
        after: { name: created.name },
      });
    }
  } catch (error) {
    return fail(error);
  }

  revalidatePath('/admin/sources');
  revalidatePath('/sources');
  return { status: 'success', message: 'Source saved.' };
}

export async function toggleSource(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/sources');
  const id = z.string().min(1).max(64).parse(formData.get('id'));
  const source = await getSourceById(id);
  if (!source) throw new Error('Source not found');

  await updateSource(id, { enabled: !source.enabled });
  await logAudit({
    userId: session.userId,
    action: source.enabled ? 'disable_source' : 'enable_source',
    entityType: 'source',
    entityId: id,
  });

  revalidatePath('/admin/sources');
}

export async function removeSource(formData: FormData): Promise<void> {
  const session = await requireAdmin('/admin/sources');
  const id = z.string().min(1).max(64).parse(formData.get('id'));
  const source = await getSourceById(id);

  await deleteSource(id);
  await logAudit({
    userId: session.userId,
    action: 'delete_source',
    entityType: 'source',
    entityId: id,
    before: source ? { name: source.name, slug: source.slug } : null,
  });

  revalidatePath('/admin/sources');
}

/** "Test connection" (spec §34). Runs the connector without writing anything. */
export async function testSourceConnection(
  _previous: TestConnectionState,
  formData: FormData,
): Promise<TestConnectionState> {
  await requireAdmin('/admin/sources');
  const id = z.string().min(1).max(64).parse(formData.get('id'));

  const source = await getSourceById(id);
  if (!source) return { status: 'error', message: 'Source not found.', result: null };

  const connector = getConnector(source.connector);
  if (!connector) {
    return {
      status: 'error',
      message: `No connector registered for "${source.connector}".`,
      result: null,
    };
  }

  try {
    const result = await connector.testConnection(buildContext(source));
    return {
      status: result.ok ? 'success' : 'error',
      message: result.message,
      result,
    };
  } catch (error) {
    return { ...fail(error), result: null };
  }
}

export async function syncSource(formData: FormData): Promise<void> {
  await requireAdmin('/admin/sources');
  const id = z.string().min(1).max(64).parse(formData.get('id'));
  await ingestSourceById(id, { force: true });

  revalidatePath('/admin/sources');
  revalidatePath('/admin/inbox');
  revalidatePath('/admin/ingestion');
}

export async function syncAllSources(): Promise<void> {
  await requireAdmin('/admin/ingestion');
  await runIngestion({ force: true });

  revalidatePath('/admin');
  revalidatePath('/admin/sources');
  revalidatePath('/admin/inbox');
  revalidatePath('/admin/ingestion');
}
