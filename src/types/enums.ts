/**
 * Domain enumerations shared by the database schema, the feed engine and the UI.
 * Every enum is declared once here and re-exported through `@/types`.
 */

export const INCIDENT_TYPES = [
  'RANSOMWARE',
  'DATA_BREACH',
  'INTRUSION',
  'DDOS',
  'PHISHING',
  'MALWARE',
  'SUPPLY_CHAIN',
  'ACCOUNT_COMPROMISE',
  'SERVICE_DISRUPTION',
  'VULNERABILITY_EXPLOITATION',
  'OTHER',
] as const;
export type IncidentType = (typeof INCIDENT_TYPES)[number];

/**
 * Editorial verification state — the backbone of the platform (spec §3).
 * A ransomware-group claim is never promoted to CONFIRMED automatically.
 */
export const VERIFICATION_STATUSES = [
  'CLAIMED',
  'REPORTED',
  'CONFIRMED',
  'DISPUTED',
  'RESOLVED',
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

/**
 * Where a "people impacted" figure comes from. The distinction matters: an
 * attacker's own count is marketing, not measurement, and must never be
 * presented with the same weight as a figure the organisation confirmed.
 */
export const IMPACT_BASES = ['CLAIMED', 'CONFIRMED', 'ESTIMATED'] as const;
export type ImpactBasis = (typeof IMPACT_BASES)[number];

/**
 * How well a claim holds up under the documented signal grid in
 * src/config/claim-signals.ts. Derived from the signals an editor recorded,
 * never typed in directly, and absent (null) while nobody has assessed it.
 *
 * This is a separate axis from VERIFICATION_STATUSES: a HIGH-confidence claim
 * is still a claim until an official source confirms it.
 */
export const CLAIM_CONFIDENCES = ['LOW', 'MEDIUM', 'HIGH'] as const;
export type ClaimConfidence = (typeof CLAIM_CONFIDENCES)[number];

/**
 * Which entity a record actually concerns.
 *
 * Belgium is a small open economy: a large share of the organisations named
 * here are subsidiaries of a French, Dutch, German or Luxembourgish group, and
 * an extortion group lists the brand it recognises rather than the legal entity
 * it breached. So a listing that reads "Acme" may mean the Belgian company, or
 * the group with a Belgian arm nobody has said anything about.
 *
 * BELGIAN_ENTITY — the source named the Belgian entity itself.
 * GROUP          — the source named the group or a foreign entity of it, and
 *                  what that means for Belgium is inferred rather than stated.
 *
 * Null while nobody has decided. This is a separate axis from the verification
 * status: a GROUP record can be perfectly well confirmed and still say nothing
 * about whether Belgian data was in the dump.
 */
export const ENTITY_SCOPES = ['BELGIAN_ENTITY', 'GROUP'] as const;
export type EntityScope = (typeof ENTITY_SCOPES)[number];

/**
 * Kinds of editorial follow-up written on a record after publication.
 *
 * A CORRECTION is not an edit. Silently rewriting a page that named an
 * organisation would erase the fact that we got it wrong, so a correction is an
 * appended, dated entry that says what was wrong — the original text stays put
 * and the trail is public.
 */
export const INCIDENT_UPDATE_KINDS = [
  'UPDATE',
  'CORRECTION',
  'CLARIFICATION',
  'RESPONSE',
] as const;
export type IncidentUpdateKind = (typeof INCIDENT_UPDATE_KINDS)[number];

/**
 * How a regulator publication relates to an incident record.
 *
 * SAME_CASE is the strong one and the rare one: the decision is about this
 * incident. SAME_ORGANISATION says only that the same organisation appears,
 * about some other matter — which is the honest reading of most matches,
 * because a data-protection decision is usually about a marketing list or a
 * refused access request, not about the breach we recorded. RELATED is for a
 * decision an editor judged worth reading beside the record without claiming
 * either of the above.
 *
 * There is deliberately no "NOTIFIED" relation. Article 33 breach
 * notifications to the authority are not published, so nothing in a public
 * feed could ever support that claim.
 */
export const REGULATOR_LINK_RELATIONS = ['SAME_CASE', 'SAME_ORGANISATION', 'RELATED'] as const;
export type RegulatorLinkRelation = (typeof REGULATOR_LINK_RELATIONS)[number];

/**
 * Lifecycle of an email subscription.
 *
 * PENDING is the default and nothing is ever sent to it but the confirmation
 * itself: this is double opt-in, which the GDPR effectively requires for
 * consent-based mail and which a platform about data protection cannot
 * plausibly skip. UNSUBSCRIBED rows are kept rather than deleted so a later
 * re-subscription cannot be forged and so the record of the withdrawal survives.
 */
export const SUBSCRIPTION_STATUSES = ['PENDING', 'ACTIVE', 'UNSUBSCRIBED'] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const SUBSCRIPTION_FREQUENCIES = ['DAILY', 'WEEKLY'] as const;
export type SubscriptionFrequency = (typeof SUBSCRIPTION_FREQUENCIES)[number];

export const SEVERITIES = ['INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'UNKNOWN'] as const;
export type Severity = (typeof SEVERITIES)[number];

/**
 * Publication state of an incident record.
 *
 * REDACTED is not deletion. A record that named an organisation and turned out
 * to be wrong, or that a court told us to take down, cannot simply vanish: the
 * page has been linked, quoted and cached, and a 404 tells a reader arriving
 * from one of those links only that we would rather they had not come. So the
 * URL survives, answers 200, and says what was withdrawn and why — while every
 * query on this platform filters `status = 'PUBLISHED'` and therefore drops it
 * from listings, statistics, search, the map, the sitemap, the feed and the
 * mail digests without any of them needing to know the state exists.
 */
export const INCIDENT_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'REDACTED'] as const;
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number];

/**
 * The states an editor can pick from a dropdown.
 *
 * REDACTED is not one of them. It is reached through its own action, which
 * insists on a reason and a public note — a status select that could set it
 * would produce tombstones saying a record was withdrawn and refusing to say
 * why, which is the one thing a withdrawal must never do.
 */
export const EDITABLE_INCIDENT_STATUSES = [
  'DRAFT',
  'PUBLISHED',
  'ARCHIVED',
] as const satisfies readonly IncidentStatus[];
export type EditableIncidentStatus = (typeof EDITABLE_INCIDENT_STATUSES)[number];

/**
 * Why a record was withdrawn.
 *
 * Published on the tombstone, because "this page was removed" without a reason
 * is indistinguishable from a page removed to make someone happy. The list is
 * deliberately short and each entry says something different about who was
 * wrong: FACTUAL_ERROR is us, UNSUBSTANTIATED_CLAIM is a claim that never
 * materialised, SOURCE_WITHDRAWN is the source, LEGAL_REQUEST is an order we
 * complied with, DISPROPORTIONATE_HARM is a judgement we made about naming, and
 * DUPLICATE is housekeeping.
 */
export const REDACTION_REASONS = [
  'FACTUAL_ERROR',
  'UNSUBSTANTIATED_CLAIM',
  'SOURCE_WITHDRAWN',
  'LEGAL_REQUEST',
  'DISPROPORTIONATE_HARM',
  'DUPLICATE',
] as const;
export type RedactionReason = (typeof REDACTION_REASONS)[number];

/** Triage state of a raw feed item inside the inbox. */
export const RAW_ITEM_STATUSES = [
  'NEW',
  'REVIEWING',
  'ACCEPTED',
  'IGNORED',
  'IRRELEVANT',
  'MERGED',
] as const;
export type RawItemStatus = (typeof RAW_ITEM_STATUSES)[number];

export const SOURCE_TYPES = ['rss', 'api', 'json', 'manual'] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

/**
 * What a source publishes, as opposed to how it is fetched or how far it is
 * trusted. An advisory source is official and reliable and still carries no
 * incidents: it warns, advises or reports on itself. Keeping this separate
 * from trustLevel is the whole point — the feed was swamped by sources that
 * scored highly on trust and had nothing to do with Belgian breaches.
 */
export const SOURCE_PUBLISHES = ['INCIDENTS', 'ADVISORIES'] as const;
export type SourcePublishes = (typeof SOURCE_PUBLISHES)[number];

/** Editorial confidence attached to a source (drives the source badge). */
export const TRUST_LEVELS = ['OFFICIAL', 'HIGH', 'MEDIUM', 'LOW', 'CRIMINAL_CLAIM'] as const;
export type TrustLevel = (typeof TRUST_LEVELS)[number];

export const INGESTION_STATUSES = ['RUNNING', 'SUCCESS', 'PARTIAL', 'ERROR'] as const;
export type IngestionStatus = (typeof INGESTION_STATUSES)[number];

export const BELGIAN_PROVINCES = [
  'Brussels-Capital',
  'Antwerp',
  'East Flanders',
  'West Flanders',
  'Flemish Brabant',
  'Limburg',
  'Walloon Brabant',
  'Hainaut',
  'Liège',
  'Luxembourg',
  'Namur',
] as const;
export type BelgianProvince = (typeof BELGIAN_PROVINCES)[number];

export const SECTORS = [
  'Public administration',
  'Healthcare',
  'Education',
  'Finance',
  'Technology',
  'Manufacturing',
  'Retail',
  'Transport & Logistics',
  'Energy & Utilities',
  'Telecom',
  'Legal & Professional services',
  'Media',
  'Non-profit',
  'Hospitality',
  'Construction',
  'Other',
] as const;
export type Sector = (typeof SECTORS)[number];
