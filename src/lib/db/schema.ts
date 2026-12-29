import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

import {
  CLAIM_CONFIDENCES,
  ENTITY_SCOPES,
  IMPACT_BASES,
  INCIDENT_STATUSES,
  INCIDENT_UPDATE_KINDS,
  INCIDENT_TYPES,
  INGESTION_STATUSES,
  RAW_ITEM_STATUSES,
  REDACTION_REASONS,
  REGULATOR_LINK_RELATIONS,
  SEVERITIES,
  SOURCE_TYPES,
  SUBSCRIPTION_FREQUENCIES,
  SUBSCRIPTION_STATUSES,
  SOURCE_PUBLISHES,
  TRUST_LEVELS,
  VERIFICATION_STATUSES,
} from '@/types/enums';

/* ------------------------------------------------------------------------ */
/* Sources & ingestion                                                       */
/* ------------------------------------------------------------------------ */

export const sources = pgTable(
  'sources',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    type: text('type', { enum: SOURCE_TYPES }).notNull(),
    connector: text('connector').notNull(),
    baseUrl: text('base_url'),
    feedUrl: text('feed_url'),
    enabled: boolean('enabled').notNull().default(true),
    pollInterval: integer('poll_interval').notNull().default(30),
    language: text('language'),
    country: text('country'),
    logoUrl: text('logo_url'),
    trustLevel: text('trust_level', { enum: TRUST_LEVELS }).notNull().default('MEDIUM'),
    /** Incidents, or advice and self-reporting. See drizzle/0013. */
    publishes: text('publishes', { enum: SOURCE_PUBLISHES }).notNull().default('INCIDENTS'),
    config: jsonb('config').$type<Record<string, unknown>>(),
    description: text('description'),
    consecutiveErrors: integer('consecutive_errors').notNull().default(0),
    lastRunAt: timestamp('last_run_at', { withTimezone: true }),
    lastSuccessAt: timestamp('last_success_at', { withTimezone: true }),
    lastErrorMessage: text('last_error_message'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    slugIdx: uniqueIndex('sources_slug_idx').on(table.slug),
    enabledIdx: index('sources_enabled_idx').on(table.enabled),
  }),
);

export const ingestionRuns = pgTable(
  'ingestion_runs',
  {
    id: text('id').primaryKey(),
    sourceId: text('source_id')
      .notNull()
      .references(() => sources.id, { onDelete: 'cascade' }),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    status: text('status', { enum: INGESTION_STATUSES }).notNull().default('RUNNING'),
    itemsFetched: integer('items_fetched').notNull().default(0),
    itemsCreated: integer('items_created').notNull().default(0),
    duplicates: integer('duplicates').notNull().default(0),
    errors: integer('errors').notNull().default(0),
    errorMessage: text('error_message'),
    durationMs: integer('duration_ms'),
  },
  (table) => ({
    sourceIdx: index('ingestion_runs_source_idx').on(table.sourceId),
    startedIdx: index('ingestion_runs_started_idx').on(table.startedAt),
  }),
);

/* ------------------------------------------------------------------------ */
/* Raw inbox                                                                 */
/* ------------------------------------------------------------------------ */

export const rawFeedItems = pgTable(
  'raw_feed_items',
  {
    id: text('id').primaryKey(),
    sourceId: text('source_id')
      .notNull()
      .references(() => sources.id, { onDelete: 'cascade' }),
    externalId: text('external_id').notNull(),
    title: text('title').notNull(),
    description: text('description'),
    content: text('content'),
    url: text('url').notNull(),
    canonicalUrl: text('canonical_url').notNull(),
    author: text('author'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    discoveredAt: timestamp('discovered_at', { withTimezone: true }).notNull().defaultNow(),
    imageUrl: text('image_url'),
    domain: text('domain'),
    language: text('language'),
    countryCode: text('country_code'),
    rawPayload: jsonb('raw_payload').$type<Record<string, unknown>>(),
    normalizedTitle: text('normalized_title').notNull(),
    contentHash: text('content_hash').notNull(),
    belgiumScore: integer('belgium_score').notNull().default(0),
    scoreReasons: jsonb('score_reasons')
      .$type<{ rule: string; points: number; detail: string }[]>()
      .notNull()
      .default([]),
    matchedKeywords: jsonb('matched_keywords').$type<string[]>().notNull().default([]),
    status: text('status', { enum: RAW_ITEM_STATUSES }).notNull().default('NEW'),
    possibleDuplicate: boolean('possible_duplicate').notNull().default(false),
    duplicateOfId: text('duplicate_of_id'),
    duplicateReason: text('duplicate_reason'),
    incidentId: text('incident_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    externalIdx: uniqueIndex('raw_items_source_external_idx').on(table.sourceId, table.externalId),
    canonicalIdx: index('raw_items_canonical_idx').on(table.canonicalUrl),
    hashIdx: index('raw_items_hash_idx').on(table.contentHash),
    statusIdx: index('raw_items_status_idx').on(table.status),
    discoveredIdx: index('raw_items_discovered_idx').on(table.discoveredAt),
  }),
);

/* ------------------------------------------------------------------------ */
/* Entities                                                                  */
/* ------------------------------------------------------------------------ */

export const organizations = pgTable(
  'organizations',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    legalName: text('legal_name'),
    website: text('website'),
    domain: text('domain'),
    logoUrl: text('logo_url'),
    sector: text('sector'),
    /**
     * The group this organisation belongs to, when it belongs to one abroad.
     *
     * Editor-entered and sourced — `parentSourceUrl` is required alongside it —
     * because corporate ownership is a factual claim about a named company and
     * this platform holds no company register. Nothing infers it from a domain
     * or a name.
     */
    parentName: text('parent_name'),
    /** ISO-3166 alpha-2 of the parent's country. */
    parentCountry: text('parent_country'),
    parentSourceUrl: text('parent_source_url'),
    country: text('country').notNull().default('BE'),
    city: text('city'),
    province: text('province'),
    latitude: real('latitude'),
    longitude: real('longitude'),
    description: text('description'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    slugIdx: uniqueIndex('organizations_slug_idx').on(table.slug),
    sectorIdx: index('organizations_sector_idx').on(table.sector),
    parentCountryIdx: index('organizations_parent_country_idx').on(table.parentCountry),
  }),
);

export const threatActors = pgTable(
  'threat_actors',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    aliases: jsonb('aliases').$type<string[]>().notNull().default([]),
    description: text('description'),
    website: text('website'),
    externalReferences: jsonb('external_references').$type<string[]>().notNull().default([]),
    firstSeenAt: timestamp('first_seen_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    slugIdx: uniqueIndex('threat_actors_slug_idx').on(table.slug),
  }),
);

export const incidents = pgTable(
  'incidents',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    shortDescription: text('short_description').notNull(),
    description: text('description'),
    incidentType: text('incident_type', { enum: INCIDENT_TYPES }).notNull(),
    verificationStatus: text('verification_status', { enum: VERIFICATION_STATUSES }).notNull().default('REPORTED'),
    severity: text('severity', { enum: SEVERITIES }).notNull().default('UNKNOWN'),
    organizationId: text('organization_id').references(() => organizations.id, {
      onDelete: 'set null',
    }),
    threatActorId: text('threat_actor_id').references(() => threatActors.id, {
      onDelete: 'set null',
    }),
    country: text('country').notNull().default('BE'),
    city: text('city'),
    province: text('province'),
    latitude: real('latitude'),
    longitude: real('longitude'),
    attackDate: timestamp('attack_date', { withTimezone: true }),
    discoveredDate: timestamp('discovered_date', { withTimezone: true }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    status: text('status', { enum: INCIDENT_STATUSES }).notNull().default('DRAFT'),
    featured: boolean('featured').notNull().default(false),
    heroImageUrl: text('hero_image_url'),
    dataClaimed: boolean('data_claimed').notNull().default(false),
    dataVolume: text('data_volume'),
    servicesImpacted: text('services_impacted'),
    /**
     * The limit the source itself put on its account — "the cause has not been
     * given", "no sign the data has been read". Rendered beside the record, not
     * folded into the description: a hedge that reads as prose stops being a
     * hedge. Null when the source stated none, which is not the same as the
     * source being sure.
     */
    sourceCaveat: text('source_caveat'),
    /**
     * Hash of the text an importer last wrote here, so a daily re-import can
     * tell an untouched record from one an editor has since rewritten and
     * refresh only the former. Null on anything no importer created.
     */
    /**
     * Per-language text, keyed by locale. Imported records are written in the
     * register's language, which is not the reader's; an editor's own record
     * carries nothing here and renders as written. Resolution and fallback
     * live in lib/editorial/localize.ts.
     */
    translations: jsonb('translations')
      .$type<Record<string, IncidentTranslation>>()
      .notNull()
      .default({}),
    importFingerprint: text('import_fingerprint'),
    /** People whose data is affected. Null when no figure is available. */
    peopleImpacted: integer('people_impacted'),
    /** Where that figure comes from — never conflate a claim with a count. */
    peopleImpactedBasis: text('people_impacted_basis', { enum: IMPACT_BASES }),
    /**
     * Derived from `claimSignals` by confidenceFor(); materialised so the
     * statistics can group on it in SQL. Never set by hand.
     */
    claimConfidence: text('claim_confidence', { enum: CLAIM_CONFIDENCES }),
    /** Signal slugs from src/config/claim-signals.ts — the published reasons. */
    claimSignals: jsonb('claim_signals').$type<string[]>().notNull().default([]),
    /**
     * Whether the source named the Belgian entity or the group it belongs to.
     * Null while nobody has decided — see ENTITY_SCOPES.
     */
    entityScope: text('entity_scope', { enum: ENTITY_SCOPES }),
    isFixture: boolean('is_fixture').notNull().default(false),
    /**
     * Withdrawal, when `status` is REDACTED. Kept on the row rather than in a
     * side table so a record can never be redacted without carrying the reason
     * with it — the tombstone has nothing else to show, and "removed" with no
     * reason reads exactly like a removal made to please someone.
     */
    redactedAt: timestamp('redacted_at', { withTimezone: true }),
    redactionReason: text('redaction_reason', { enum: REDACTION_REASONS }),
    /** Published on the tombstone. Must not restate what was withdrawn. */
    redactionNote: text('redaction_note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    slugIdx: uniqueIndex('incidents_slug_idx').on(table.slug),
    statusIdx: index('incidents_status_idx').on(table.status),
    typeIdx: index('incidents_type_idx').on(table.incidentType),
    publishedIdx: index('incidents_published_idx').on(table.publishedAt),
    provinceIdx: index('incidents_province_idx').on(table.province),
    impactIdx: index('incidents_people_impacted_idx').on(table.peopleImpacted),
    confidenceIdx: index('incidents_claim_confidence_idx').on(table.claimConfidence),
  }),
);

export const incidentSources = pgTable(
  'incident_sources',
  {
    id: text('id').primaryKey(),
    incidentId: text('incident_id')
      .notNull()
      .references(() => incidents.id, { onDelete: 'cascade' }),
    rawFeedItemId: text('raw_feed_item_id'),
    sourceId: text('source_id').references(() => sources.id, {
      onDelete: 'set null',
    }),
    url: text('url').notNull(),
    title: text('title').notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    sourceType: text('source_type', { enum: TRUST_LEVELS }).notNull().default('MEDIUM'),
    isPrimary: boolean('is_primary').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    incidentIdx: index('incident_sources_incident_idx').on(table.incidentId),
  }),
);

/**
 * The public editorial trail on an incident.
 *
 * Append-only in spirit: entries are dated, attributed to a kind, and rendered
 * on the record in chronological order. Deleting one is possible from the admin
 * but is an editorial act, not a tidy-up — the whole point is that a reader can
 * see what changed and when.
 */
export const incidentUpdates = pgTable(
  'incident_updates',
  {
    id: text('id').primaryKey(),
    incidentId: text('incident_id')
      .notNull()
      .references(() => incidents.id, { onDelete: 'cascade' }),
    kind: text('kind', { enum: INCIDENT_UPDATE_KINDS }).notNull().default('UPDATE'),
    body: text('body').notNull(),
    /** When the entry was written, editable so a backdated note stays honest. */
    publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    incidentIdx: index('incident_updates_incident_idx').on(table.incidentId),
    publishedIdx: index('incident_updates_published_idx').on(table.publishedAt),
  }),
);

/**
 * Editor-made links between an incident record and a regulator publication.
 *
 * Every row here was created by a person. The matcher in
 * lib/editorial/regulator-match.ts only ever proposes candidates, and it
 * proposes very few, because the authority pseudonymises most of what it
 * publishes: a decision usually reads "X v. Y". That is why an absent link
 * means nothing at all, and why nothing on this platform infers a link.
 *
 * `note` carries the editor's reason in their own words, shown to readers
 * beside the link.
 */
export const incidentRegulatorLinks = pgTable(
  'incident_regulator_links',
  {
    id: text('id').primaryKey(),
    incidentId: text('incident_id')
      .notNull()
      .references(() => incidents.id, { onDelete: 'cascade' }),
    rawFeedItemId: text('raw_feed_item_id')
      .notNull()
      .references(() => rawFeedItems.id, { onDelete: 'cascade' }),
    relation: text('relation', { enum: REGULATOR_LINK_RELATIONS })
      .notNull()
      .default('SAME_ORGANISATION'),
    note: text('note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    incidentIdx: index('incident_regulator_links_incident_idx').on(table.incidentId),
    // One link per pair: a second row would render the same decision twice.
    pairIdx: uniqueIndex('incident_regulator_links_pair_idx').on(
      table.incidentId,
      table.rawFeedItemId,
    ),
  }),
);

/**
 * Email alert subscriptions.
 *
 * The only table here that holds personal data, so it holds as little as
 * possible: an address, a language, what the person asked to hear about, and
 * the two tokens. No name, no IP, no user agent — none of it would improve the
 * product and all of it would have to be defended.
 *
 * The confirmation token is stored as a SHA-256 hash and only ever travels in
 * the link that was mailed — the same reasoning as a password digest, applied to
 * a capability URL. The unsubscribe token is not stored at all: it is an HMAC of
 * the row id under the server secret, so every message can regenerate the link
 * without the database ever holding something that grants the capability.
 */
export const alertSubscriptions = pgTable(
  'alert_subscriptions',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull(),
    locale: text('locale').notNull().default('en'),
    status: text('status', { enum: SUBSCRIPTION_STATUSES }).notNull().default('PENDING'),
    frequency: text('frequency', { enum: SUBSCRIPTION_FREQUENCIES }).notNull().default('DAILY'),
    /** Sector slugs; empty means "every sector". */
    sectors: jsonb('sectors').$type<string[]>().notNull().default([]),
    /** Incident types; empty means "every type". */
    incidentTypes: jsonb('incident_types').$type<string[]>().notNull().default([]),
    /** Only send once a record reaches this verification state, when set. */
    confirmedOnly: boolean('confirmed_only').notNull().default(false),
    confirmTokenHash: text('confirm_token_hash'),
    confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
    unsubscribedAt: timestamp('unsubscribed_at', { withTimezone: true }),
    /** Watermark: only incidents published after this are ever included. */
    lastSentAt: timestamp('last_sent_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    emailIdx: uniqueIndex('alert_subscriptions_email_idx').on(table.email),
    statusIdx: index('alert_subscriptions_status_idx').on(table.status),
    confirmIdx: index('alert_subscriptions_confirm_idx').on(table.confirmTokenHash),
  }),
);

export const incidentMedia = pgTable(
  'incident_media',
  {
    id: text('id').primaryKey(),
    incidentId: text('incident_id')
      .notNull()
      .references(() => incidents.id, { onDelete: 'cascade' }),
    type: text('type').notNull().default('image'),
    url: text('url').notNull(),
    thumbnailUrl: text('thumbnail_url'),
    caption: text('caption'),
    credit: text('credit'),
    sourceUrl: text('source_url'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    incidentIdx: index('incident_media_incident_idx').on(table.incidentId),
  }),
);

/**
 * Controlled vocabulary of compromised data categories, seeded from
 * src/config/data-types.ts. Rows name a *kind* of data, never a value.
 */
export const dataTypes = pgTable(
  'data_types',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    category: text('category').notNull(),
    labelEn: text('label_en').notNull(),
    labelFr: text('label_fr').notNull(),
    labelNl: text('label_nl').notNull(),
    /** GDPR special category or otherwise high-risk. */
    special: boolean('special').notNull().default(false),
  },
  (table) => ({
    slugIdx: uniqueIndex('data_types_slug_idx').on(table.slug),
    categoryIdx: index('data_types_category_idx').on(table.category),
  }),
);

export const incidentDataTypes = pgTable(
  'incident_data_types',
  {
    incidentId: text('incident_id')
      .notNull()
      .references(() => incidents.id, { onDelete: 'cascade' }),
    dataTypeId: text('data_type_id')
      .notNull()
      .references(() => dataTypes.id, { onDelete: 'cascade' }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.incidentId, table.dataTypeId] }),
  }),
);

export const tags = pgTable(
  'tags',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex('tags_slug_idx').on(table.slug),
  }),
);

export const incidentTags = pgTable(
  'incident_tags',
  {
    incidentId: text('incident_id')
      .notNull()
      .references(() => incidents.id, { onDelete: 'cascade' }),
    tagId: text('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.incidentId, table.tagId] }),
  }),
);

/** Translated text for one locale; every field optional, falling back to the record. */
export interface IncidentTranslation {
  shortDescription?: string;
  description?: string;
  sourceCaveat?: string;
  /** Fingerprint of the source text; see lib/editorial/localize.ts. */
  source?: string;
}

/**
 * Tombstones for imported records an editor deleted.
 *
 * Deleting an imported incident is a hard delete, and an importer keyed on an
 * upstream id cannot distinguish a record it has never seen from one somebody
 * removed deliberately — both look new. The delete writes a row here and the
 * importer consults it before inserting, so a removal survives the next run
 * instead of lasting until 05:17.
 */
export const importSuppressions = pgTable('import_suppressions', {
  /** The id the importer derives from the upstream id — stable across runs. */
  incidentId: text('incident_id').primaryKey(),
  sourceId: text('source_id'),
  reason: text('reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    before: jsonb('before').$type<Record<string, unknown>>(),
    after: jsonb('after').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    createdIdx: index('audit_logs_created_idx').on(table.createdAt),
  }),
);

/* ------------------------------------------------------------------------ */
/* Relations                                                                 */
/* ------------------------------------------------------------------------ */

export const sourcesRelations = relations(sources, ({ many }) => ({
  rawItems: many(rawFeedItems),
  runs: many(ingestionRuns),
}));

export const rawFeedItemsRelations = relations(rawFeedItems, ({ one }) => ({
  source: one(sources, { fields: [rawFeedItems.sourceId], references: [sources.id] }),
}));

export const incidentsRelations = relations(incidents, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [incidents.organizationId],
    references: [organizations.id],
  }),
  threatActor: one(threatActors, {
    fields: [incidents.threatActorId],
    references: [threatActors.id],
  }),
  sources: many(incidentSources),
  incidentDataTypes: many(incidentDataTypes),
  media: many(incidentMedia),
  incidentTags: many(incidentTags),
}));

export const incidentSourcesRelations = relations(incidentSources, ({ one }) => ({
  incident: one(incidents, { fields: [incidentSources.incidentId], references: [incidents.id] }),
  source: one(sources, { fields: [incidentSources.sourceId], references: [sources.id] }),
}));

export const incidentMediaRelations = relations(incidentMedia, ({ one }) => ({
  incident: one(incidents, { fields: [incidentMedia.incidentId], references: [incidents.id] }),
}));

export const incidentTagsRelations = relations(incidentTags, ({ one }) => ({
  incident: one(incidents, { fields: [incidentTags.incidentId], references: [incidents.id] }),
  tag: one(tags, { fields: [incidentTags.tagId], references: [tags.id] }),
}));

export const dataTypesRelations = relations(dataTypes, ({ many }) => ({
  incidentDataTypes: many(incidentDataTypes),
}));

export const incidentDataTypesRelations = relations(incidentDataTypes, ({ one }) => ({
  incident: one(incidents, { fields: [incidentDataTypes.incidentId], references: [incidents.id] }),
  dataType: one(dataTypes, { fields: [incidentDataTypes.dataTypeId], references: [dataTypes.id] }),
}));

export const organizationsRelations = relations(organizations, ({ many }) => ({
  incidents: many(incidents),
}));

export const threatActorsRelations = relations(threatActors, ({ many }) => ({
  incidents: many(incidents),
}));

/**
 * Leases for work that must not run twice at once.
 *
 * The deployed Worker declares a cron trigger, but this platform has not been
 * firing it: production went from 6 September to late December without a single
 * collection. A pipeline whose only trigger is one the host may ignore is not a
 * pipeline, so collection also runs opportunistically off real traffic — and
 * that needs a lock, because every concurrent visitor would otherwise start a
 * run of their own.
 *
 * `leaseUntil` is a deadline rather than a boolean: a run that dies mid-flight
 * (an isolate evicted, a fetch that hangs) would hold a boolean for ever, while
 * a deadline simply expires and the next caller takes over.
 */
export const runtimeLocks = pgTable('runtime_locks', {
  key: text('key').primaryKey(),
  /** Unix seconds until which the current holder owns the lock. 0 = free. */
  leaseUntil: integer('lease_until').notNull().default(0),
  /**
   * Who holds it. Without this, a run whose lease expired mid-flight would
   * still clear the lock on its way out — releasing a lease a later run had
   * legitimately taken, and letting a third run start on top of it.
   */
  owner: text('owner'),
  /**
   * Unix seconds of the last run's *start*, not its end. The minimum interval
   * is meant to cap how often collection begins; measured from the end, a slow
   * run would silently extend it, and a crashed one would never record an
   * attempt at all.
   */
  lastRunAt: integer('last_run_at'),
  /** Short machine-readable outcome of that run, for the dashboard. */
  lastResult: text('last_result'),
});

export const schema = {
  runtimeLocks,
  sources,
  ingestionRuns,
  rawFeedItems,
  organizations,
  threatActors,
  incidents,
  incidentSources,
  incidentMedia,
  incidentRegulatorLinks,
  tags,
  incidentTags,
  dataTypes,
  incidentDataTypes,
  auditLogs,
  sourcesRelations,
  rawFeedItemsRelations,
  incidentsRelations,
  incidentSourcesRelations,
  incidentMediaRelations,
  incidentTagsRelations,
  dataTypesRelations,
  incidentDataTypesRelations,
  organizationsRelations,
  threatActorsRelations,
};
