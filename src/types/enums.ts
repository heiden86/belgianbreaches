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

/** Publication state of an incident record. */
export const INCIDENT_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const;
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number];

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
