import { addIncidentMedia, addIncidentSource, createIncident, getIncidentById, listAllIncidentSlugs } from '@/lib/db/queries/incidents';
import { ensureOrganization, ensureThreatActor } from '@/lib/db/queries/entities';
import { setIncidentDataTypes } from '@/lib/db/queries/data-types';
import { getRawItem, updateRawItem } from '@/lib/db/queries/raw-items';
import { logAudit } from '@/lib/db/queries/audit';
import { truncate } from '@/lib/utils/text';
import { uniqueSlug } from '@/lib/utils/slug';
import type {
  ImpactBasis,
  Incident,
  IncidentType,
  RawFeedItemWithSource,
  Severity,
  VerificationStatus,
} from '@/types';

/**
 * Turning an inbox item into an incident (spec §11 action "transform into
 * incident", §24).
 *
 * The editorial guarantee of spec §3 is enforced here: an item coming from a
 * criminal leak site defaults to CLAIMED and cannot be promoted straight to
 * CONFIRMED without an explicit editor choice.
 */

export interface PromoteInput {
  rawItemId: string;
  title?: string;
  shortDescription?: string;
  description?: string | null;
  incidentType: IncidentType;
  verificationStatus?: VerificationStatus;
  severity?: Severity;
  organisationName?: string | null;
  threatActorName?: string | null;
  city?: string | null;
  province?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  attackDate?: Date | null;
  peopleImpacted?: number | null;
  /** Defaults to CLAIMED when the figure comes with a leak-site listing. */
  peopleImpactedBasis?: ImpactBasis | null;
  dataTypeSlugs?: string[];
  publish?: boolean;
  userId: string;
}

export function defaultVerificationFor(item: RawFeedItemWithSource): VerificationStatus {
  if (item.source?.trustLevel === 'CRIMINAL_CLAIM') return 'CLAIMED';
  if (item.source?.trustLevel === 'OFFICIAL') return 'CONFIRMED';
  return 'REPORTED';
}

export function suggestedTypeFor(item: RawFeedItemWithSource): IncidentType {
  const raw = item.rawPayload ?? {};
  if (item.source?.connector === 'ransomware-live' || 'group_name' in raw) return 'RANSOMWARE';
  const haystack = `${item.title} ${item.description ?? ''}`.toLowerCase();
  if (/ransom|lockbit|qilin|akira|cl0p|clop/.test(haystack)) return 'RANSOMWARE';
  if (/phishing|smishing|hamecon|hameçon/.test(haystack)) return 'PHISHING';
  if (/ddos/.test(haystack)) return 'DDOS';
  if (/data ?breach|leak|fuite de donn|datalek/.test(haystack)) return 'DATA_BREACH';
  if (/malware|trojan|infostealer/.test(haystack)) return 'MALWARE';
  if (/supply ?chain/.test(haystack)) return 'SUPPLY_CHAIN';
  if (/outage|disruption|panne|storing/.test(haystack)) return 'SERVICE_DISRUPTION';
  return 'OTHER';
}

export async function promoteRawItem(input: PromoteInput): Promise<Incident> {
  const item = await getRawItem(input.rawItemId);
  if (!item) throw new Error('Raw item not found');
  if (item.incidentId) {
    const existing = await getIncidentById(item.incidentId);
    if (existing) return existing;
  }

  const organisationName = input.organisationName?.trim() || null;
  const organisation = organisationName
    ? await ensureOrganization(organisationName, {
        city: input.city ?? null,
        province: input.province ?? null,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        domain: item.domain,
      })
    : null;

  const actorName = input.threatActorName?.trim() || rawGroupName(item);
  const actor = actorName ? await ensureThreatActor(actorName) : null;

  const title = (input.title ?? item.title).trim();
  const slug = uniqueSlug(title, await listAllIncidentSlugs());
  const verificationStatus = input.verificationStatus ?? defaultVerificationFor(item);
  const now = new Date();

  const incident = await createIncident({
    slug,
    title,
    shortDescription: truncate(
      input.shortDescription?.trim() || item.description || title,
      400,
    ),
    description: input.description ?? null,
    incidentType: input.incidentType,
    verificationStatus,
    severity: input.severity ?? 'UNKNOWN',
    organizationId: organisation?.id ?? null,
    threatActorId: actor?.id ?? null,
    country: 'BE',
    city: input.city ?? organisation?.city ?? null,
    province: input.province ?? organisation?.province ?? null,
    latitude: input.latitude ?? organisation?.latitude ?? null,
    longitude: input.longitude ?? organisation?.longitude ?? null,
    attackDate: input.attackDate ?? item.publishedAt ?? null,
    discoveredDate: item.discoveredAt,
    publishedAt: input.publish ? now : null,
    status: input.publish ? 'PUBLISHED' : 'DRAFT',
    featured: false,
    heroImageUrl: item.imageUrl,
    dataClaimed: verificationStatus === 'CLAIMED',
    dataVolume: rawDataSize(item),
    servicesImpacted: null,
    peopleImpacted: input.peopleImpacted ?? null,
    // A figure lifted from a leak-site listing is the attacker's own number.
    peopleImpactedBasis:
      input.peopleImpacted === null || input.peopleImpacted === undefined
        ? null
        : (input.peopleImpactedBasis ??
          (item.source?.trustLevel === 'CRIMINAL_CLAIM' ? 'CLAIMED' : 'ESTIMATED')),
    // Promotion never rates a claim. The signal grid records what an editor
    // observed, and at this point nobody has observed anything yet.
    claimConfidence: null,
    claimSignals: [],
    isFixture: false,
  });

  await addIncidentSource({
    incidentId: incident.id,
    rawFeedItemId: item.id,
    sourceId: item.sourceId,
    url: item.url,
    title: item.title,
    publishedAt: item.publishedAt,
    sourceType: item.source?.trustLevel ?? 'MEDIUM',
    isPrimary: true,
  });

  if (item.imageUrl) {
    await addIncidentMedia({
      incidentId: incident.id,
      type: 'image',
      url: item.imageUrl,
      thumbnailUrl: null,
      caption: null,
      credit: item.source?.name ?? null,
      sourceUrl: item.url,
    });
  }

  if (input.dataTypeSlugs && input.dataTypeSlugs.length > 0) {
    await setIncidentDataTypes(incident.id, input.dataTypeSlugs);
  }

  await updateRawItem(item.id, { status: 'ACCEPTED', incidentId: incident.id });
  await logAudit({
    userId: input.userId,
    action: 'promote_raw_item',
    entityType: 'incident',
    entityId: incident.id,
    before: { rawItemId: item.id },
    after: { slug: incident.slug, status: incident.status },
  });

  return incident;
}

/** Attaches an inbox item to an existing incident as an extra source. */
export async function mergeRawItemIntoIncident(
  rawItemId: string,
  incidentId: string,
  userId: string,
): Promise<void> {
  const item = await getRawItem(rawItemId);
  if (!item) throw new Error('Raw item not found');
  const incident = await getIncidentById(incidentId);
  if (!incident) throw new Error('Incident not found');

  await addIncidentSource({
    incidentId,
    rawFeedItemId: item.id,
    sourceId: item.sourceId,
    url: item.url,
    title: item.title,
    publishedAt: item.publishedAt,
    sourceType: item.source?.trustLevel ?? 'MEDIUM',
    isPrimary: false,
  });

  await updateRawItem(item.id, { status: 'MERGED', incidentId });
  await logAudit({
    userId,
    action: 'merge_raw_item',
    entityType: 'incident',
    entityId: incidentId,
    after: { rawItemId: item.id },
  });
}

function rawGroupName(item: RawFeedItemWithSource): string | null {
  const value = item.rawPayload?.group_name;
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function rawDataSize(item: RawFeedItemWithSource): string | null {
  const value = item.rawPayload?.data_size;
  if (typeof value === 'string' && value.trim().length > 0) return value.trim();
  if (typeof value === 'number') return String(value);
  return null;
}
