import type {
  ClaimConfidence,
  EntityScope,
  ImpactBasis,
  IncidentStatus,
  IncidentUpdateKind,
  SubscriptionFrequency,
  SubscriptionStatus,
  IncidentType,
  IngestionStatus,
  RawItemStatus,
  RedactionReason,
  RegulatorLinkRelation,
  Severity,
  SourceType,
  SourcePublishes,
  TrustLevel,
  VerificationStatus,
} from './enums';

/** Shared shape for every persisted entity. */
export interface Timestamped {
  createdAt: Date;
  updatedAt: Date;
}

export interface Source extends Timestamped {
  id: string;
  name: string;
  slug: string;
  type: SourceType;
  baseUrl: string | null;
  feedUrl: string | null;
  enabled: boolean;
  /** Minutes between two polls. */
  pollInterval: number;
  language: string | null;
  country: string | null;
  logoUrl: string | null;
  trustLevel: TrustLevel;
  /**
   * Whether this source reports incidents or publishes advice. Distinct from
   * trustLevel: the advisory sources are the most trusted on the site and
   * carry almost no incidents. See drizzle/0013_source_publishes.sql.
   */
  publishes: SourcePublishes;
  /** Connector implementation key, see src/lib/feeds/connectors. */
  connector: string;
  /** Free-form connector options (e.g. ransomware.live country filter). */
  config: Record<string, unknown> | null;
  description: string | null;
  consecutiveErrors: number;
  lastRunAt: Date | null;
  lastSuccessAt: Date | null;
  lastErrorMessage: string | null;
}

export interface IngestionRun {
  id: string;
  sourceId: string;
  startedAt: Date;
  completedAt: Date | null;
  status: IngestionStatus;
  itemsFetched: number;
  itemsCreated: number;
  duplicates: number;
  errors: number;
  errorMessage: string | null;
  durationMs: number | null;
}

/** A single scoring rule that fired while grading an item. */
export interface ScoreReason {
  rule: string;
  points: number;
  detail: string;
}

export interface RawFeedItem extends Timestamped {
  id: string;
  sourceId: string;
  externalId: string;
  title: string;
  description: string | null;
  content: string | null;
  url: string;
  canonicalUrl: string;
  author: string | null;
  publishedAt: Date | null;
  discoveredAt: Date;
  imageUrl: string | null;
  domain: string | null;
  language: string | null;
  countryCode: string | null;
  rawPayload: Record<string, unknown> | null;
  normalizedTitle: string;
  contentHash: string;
  belgiumScore: number;
  scoreReasons: ScoreReason[];
  matchedKeywords: string[];
  status: RawItemStatus;
  possibleDuplicate: boolean;
  duplicateOfId: string | null;
  duplicateReason: string | null;
  incidentId: string | null;
}

export interface Organization extends Timestamped {
  id: string;
  name: string;
  slug: string;
  legalName: string | null;
  website: string | null;
  domain: string | null;
  logoUrl: string | null;
  sector: string | null;
  /** The group this organisation belongs to abroad, with the source that says so. */
  parentName: string | null;
  parentCountry: string | null;
  parentSourceUrl: string | null;
  country: string;
  city: string | null;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
}

export interface ThreatActor extends Timestamped {
  id: string;
  name: string;
  slug: string;
  aliases: string[];
  description: string | null;
  website: string | null;
  externalReferences: string[];
  firstSeenAt: Date | null;
}

export interface Incident extends Timestamped {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string | null;
  incidentType: IncidentType;
  verificationStatus: VerificationStatus;
  severity: Severity;
  organizationId: string | null;
  threatActorId: string | null;
  country: string;
  city: string | null;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  attackDate: Date | null;
  discoveredDate: Date | null;
  publishedAt: Date | null;
  status: IncidentStatus;
  featured: boolean;
  heroImageUrl: string | null;
  dataClaimed: boolean;
  dataVolume: string | null;
  servicesImpacted: string | null;
  /**
   * The limit the source itself placed on its account. Rendered beside the
   * record rather than folded into the description — see the column comment in
   * lib/db/schema.ts. Null means the source stated no caveat, which is not the
   * same as the source being certain.
   */
  sourceCaveat: string | null;
  /**
   * Per-locale text for records whose source wrote in another language.
   * Resolved at render time by lib/editorial/localize.ts, never in a query.
   */
  translations: Record<string, IncidentTranslation>;
  /** Set by an importer; see lib/editorial/import-refresh.ts. */
  importFingerprint: string | null;
  peopleImpacted: number | null;
  peopleImpactedBasis: ImpactBasis | null;
  /** Derived from claimSignals; null while nobody has assessed the claim. */
  claimConfidence: ClaimConfidence | null;
  /** Signal slugs from src/config/claim-signals.ts. */
  claimSignals: string[];
  /** Whether the source named the Belgian entity or the group. Null until decided. */
  entityScope: EntityScope | null;
  /** Flags fixture records so demo data is never mistaken for real reporting. */
  isFixture: boolean;
  /** Set together with status REDACTED; all three are null otherwise. */
  redactedAt: Date | null;
  redactionReason: RedactionReason | null;
  redactionNote: string | null;
}

export interface IncidentSource {
  id: string;
  incidentId: string;
  rawFeedItemId: string | null;
  sourceId: string | null;
  url: string;
  title: string;
  publishedAt: Date | null;
  sourceType: TrustLevel;
  isPrimary: boolean;
  createdAt: Date;
}

/** Incident source enriched with the configured publisher name for public UI. */
export interface IncidentSourceWithSource extends IncidentSource {
  sourceName: string | null;
}

export interface IncidentMedia {
  id: string;
  incidentId: string;
  type: 'image' | 'logo' | 'screenshot' | 'document';
  url: string;
  thumbnailUrl: string | null;
  caption: string | null;
  credit: string | null;
  sourceUrl: string | null;
  createdAt: Date;
}

/** One entry of the compromised-data vocabulary (see config/data-types.ts). */
export interface DataType {
  id: string;
  slug: string;
  category: string;
  labelEn: string;
  labelFr: string;
  labelNl: string;
  special: boolean;
}

/** One dated editorial entry appended to a published incident. */
export interface IncidentUpdate {
  id: string;
  incidentId: string;
  kind: IncidentUpdateKind;
  body: string;
  publishedAt: Date;
  createdAt: Date;
}

export interface AlertSubscription extends Timestamped {
  id: string;
  email: string;
  locale: string;
  status: SubscriptionStatus;
  frequency: SubscriptionFrequency;
  sectors: string[];
  incidentTypes: string[];
  confirmedOnly: boolean;
  confirmTokenHash: string | null;
  confirmedAt: Date | null;
  unsubscribedAt: Date | null;
  lastSentAt: Date | null;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface IncidentTag {
  incidentId: string;
  tagId: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  createdAt: Date;
}

/** Incident joined with the entities the UI always needs alongside it. */
/** Translated text for one locale; every field optional, falling back to the record. */
export interface IncidentTranslation {
  shortDescription?: string;
  description?: string;
  sourceCaveat?: string;
  /**
   * Fingerprint of the source text this translation was made from. A record
   * whose text has changed since serves its original, not a stale translation.
   * See lib/editorial/localize.ts.
   */
  source?: string;
}

export interface IncidentWithRelations extends Incident {
  organization: Organization | null;
  threatActor: ThreatActor | null;
  sources: IncidentSourceWithSource[];
  tags: Tag[];
  media: IncidentMedia[];
  dataTypes: DataType[];
  updates: IncidentUpdate[];
}

/** Raw inbox row joined with its source. */
/**
 * An editor's link between a record and a regulator publication.
 *
 * `relation` is what stops the link from over-claiming: SAME_ORGANISATION is
 * the usual, honest reading of a name match, and SAME_CASE is a separate,
 * deliberate assertion that the decision is about this incident.
 */
export interface RegulatorLink {
  id: string;
  incidentId: string;
  rawFeedItemId: string;
  relation: RegulatorLinkRelation;
  /** The editor's reason, in their words, shown beside the link. */
  note: string | null;
  createdAt: Date;
}

export interface RegulatorLinkWithItem extends RegulatorLink {
  item: RawFeedItemWithSource;
}

export interface RawFeedItemWithSource extends RawFeedItem {
  source: Source | null;
}
