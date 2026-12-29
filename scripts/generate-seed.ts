import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import {
  INCIDENT_FIXTURES,
  ORGANIZATION_FIXTURES,
  RAW_ITEM_FIXTURES,
  THREAT_ACTOR_FIXTURES,
} from '../data/fixtures';
import { confidenceFor } from '../src/config/claim-signals';
import { DATA_TYPES } from '../src/config/data-types';
import { DEFAULT_SOURCES } from '../src/config/sources';
import { detectDuplicate, toCandidate } from '../src/lib/feeds/dedupe';
import { scoreBelgiumRelevance } from '../src/lib/feeds/scoring/belgium-score';
import { canonicalizeUrl } from '../src/lib/security/url-guard';
import { sha256, stableId } from '../src/lib/utils/hash';
import { slugify } from '../src/lib/utils/slug';
import { normalizeTitle } from '../src/lib/utils/text';
import type { RawFeedItem } from '../src/types';

const output = join(process.cwd(), 'drizzle', '0001_seed.sql');

/**
 * Seed data that depends on a schema change has to sort *after* it, because
 * migrations apply in filename order. drizzle-kit numbers each schema change
 * on its own, so every such change gets its own trailing seed file rather than
 * one growing file that would sort before the next migration:
 *
 *   0003 (columns + tables) -> 0004 (vocabulary, impact figures)
 *   0005 (claim columns)    -> 0006 (claim signals)
 */
const dataTypeOutput = join(process.cwd(), 'drizzle', '0004_data_types_seed.sql');
const claimSignalOutput = join(process.cwd(), 'drizzle', '0006_claim_signals_seed.sql');

const statements: string[] = [];
const dataTypeStatements: string[] = [];
const claimSignalStatements: string[] = [];
const now = new Date();
const nowMs = now.getTime();

/**
 * Whether to emit the sample incidents from data/fixtures.
 *
 * Off by default, and that default is the point. These fixtures invent Belgian
 * organisations -- Banque Ardenne, Clinique Saint-Remy, Gemeente Varenbeek and
 * others -- to exercise the pages during development. They were written as
 * scaffolding, but the seed carried them into the production database, where
 * fifteen fabricated incidents sat beside the five reviewed ones, several
 * marked CONFIRMED and none filtered out of the public pages, the counters or
 * the map. 0008_drop_fixture_incidents.sql removed them; this keeps them from
 * being seeded again.
 *
 * A site whose purpose is to avoid presenting an unverified claim as a fact
 * must not ship invented ones. Pass --with-fixtures for a local database to
 * demonstrate or lay out against; never for one that will be published.
 */
const WITH_FIXTURES = process.argv.includes('--with-fixtures');

const threatActorFixtures = WITH_FIXTURES ? THREAT_ACTOR_FIXTURES : [];
const organizationFixtures = WITH_FIXTURES ? ORGANIZATION_FIXTURES : [];
const incidentFixtures = WITH_FIXTURES ? INCIDENT_FIXTURES : [];
const rawItemFixtures = WITH_FIXTURES ? RAW_ITEM_FIXTURES : [];

function value(input: unknown): string {
  if (input === null || input === undefined) return 'NULL';
  if (typeof input === 'boolean') return input ? 'true' : 'false';
  if (typeof input === 'number') return String(input);
  if (input instanceof Date) return `'${input.toISOString()}'`;
  const text = typeof input === 'string' ? input : JSON.stringify(input);
  return `'${text.replaceAll("'", "''")}'`;
}

function statementFor(table: string, row: Record<string, unknown>): string {
  const columns = Object.keys(row).map((key) => `"${key}"`).join(', ');
  const values = Object.values(row).map(value).join(', ');
  return `INSERT INTO "${table}" (${columns}) VALUES (${values}) ON CONFLICT DO NOTHING;`;
}

function insert(table: string, row: Record<string, unknown>): void {
  statements.push(statementFor(table, row));
}

function insertLate(table: string, row: Record<string, unknown>): void {
  dataTypeStatements.push(statementFor(table, row));
}

for (const source of DEFAULT_SOURCES) {
  insert('sources', {
    id: stableId('src', source.slug),
    name: source.name,
    slug: source.slug,
    type: source.type,
    connector: source.connector,
    base_url: source.baseUrl,
    feed_url: source.feedUrl,
    enabled: source.enabled,
    poll_interval: source.pollInterval,
    language: source.language,
    country: source.country,
    logo_url: null,
    trust_level: source.trustLevel,
    config: source.config ?? null,
    description: source.description,
    consecutive_errors: 0,
    last_run_at: null,
    last_success_at: null,
    last_error_message: null,
    created_at: now,
    updated_at: now,
  });
}

for (const actor of threatActorFixtures) {
  insert('threat_actors', {
    id: stableId('act', actor.slug),
    name: actor.name,
    slug: actor.slug,
    aliases: actor.aliases,
    description: actor.description,
    website: null,
    external_references: actor.externalReferences,
    first_seen_at: new Date(actor.firstSeen),
    created_at: now,
    updated_at: now,
  });
}

for (const org of organizationFixtures) {
  insert('organizations', {
    id: stableId('org', org.slug),
    name: org.name,
    slug: org.slug,
    legal_name: org.legalName,
    website: org.website,
    domain: org.domain,
    logo_url: null,
    sector: org.sector,
    country: 'BE',
    city: org.city,
    province: org.province,
    latitude: org.latitude,
    longitude: org.longitude,
    description: org.description,
    created_at: now,
    updated_at: now,
  });
}

const tagNames = [...new Set(incidentFixtures.flatMap((incident) => incident.tags))];
for (const name of tagNames) {
  const slug = slugify(name);
  insert('tags', { id: stableId('tag', slug), name, slug });
}

for (const fixture of incidentFixtures) {
  const incidentId = stableId('inc', fixture.slug);
  const attackDate = new Date(nowMs - fixture.daysAgo * 86_400_000);
  const discoveredDate = new Date(
    nowMs - Math.max(0, fixture.daysAgo - fixture.discoveredOffsetDays) * 86_400_000,
  );
  insert('incidents', {
    id: incidentId,
    slug: fixture.slug,
    title: fixture.title,
    short_description: fixture.shortDescription,
    description: fixture.description,
    incident_type: fixture.incidentType,
    verification_status: fixture.verificationStatus,
    severity: fixture.severity,
    organization_id: fixture.organisationSlug ? stableId('org', fixture.organisationSlug) : null,
    threat_actor_id: fixture.threatActorSlug ? stableId('act', fixture.threatActorSlug) : null,
    country: 'BE',
    city: fixture.city,
    province: fixture.province,
    latitude: fixture.latitude,
    longitude: fixture.longitude,
    attack_date: attackDate,
    discovered_date: discoveredDate,
    published_at: discoveredDate,
    status: 'PUBLISHED',
    featured: fixture.featured,
    hero_image_url: null,
    data_claimed: fixture.dataClaimed,
    data_volume: fixture.dataVolume,
    services_impacted: fixture.servicesImpacted,
    is_fixture: true,
    created_at: discoveredDate,
    updated_at: discoveredDate,
  });

  fixture.sources.forEach((source, index) => {
    insert('incident_sources', {
      id: stableId('isrc', `${fixture.slug}:${index}`),
      incident_id: incidentId,
      raw_feed_item_id: null,
      source_id: stableId('src', source.sourceSlug),
      url: source.url,
      title: source.title,
      published_at: discoveredDate,
      source_type: DEFAULT_SOURCES.find((entry) => entry.slug === source.sourceSlug)?.trustLevel ?? 'MEDIUM',
      is_primary: source.isPrimary,
      created_at: discoveredDate,
    });
  });

  for (const tagName of fixture.tags) {
    const tagSlug = slugify(tagName);
    insert('incident_tags', {
      incident_id: incidentId,
      tag_id: stableId('tag', tagSlug),
    });
  }
}

const inserted: RawFeedItem[] = [];
for (const fixture of rawItemFixtures) {
  const discoveredAt = new Date(nowMs - fixture.daysAgo * 86_400_000);
  const normalizedTitle = normalizeTitle(fixture.title);
  const canonicalUrl = canonicalizeUrl(fixture.url);
  const contentHash = sha256(normalizedTitle);
  const scored = scoreBelgiumRelevance({
    title: fixture.title,
    description: fixture.description,
    content: null,
    domain: fixture.domain,
    countryCode: fixture.countryCode,
  });
  const verdict = detectDuplicate(
    {
      externalId: fixture.externalId,
      url: fixture.url,
      title: fixture.title,
      description: fixture.description,
      content: null,
      canonicalUrl,
      domain: fixture.domain,
      normalizedTitle,
      contentHash,
      publishedAt: discoveredAt,
      raw: fixture.rawPayload ?? {},
      sourceId: stableId('src', fixture.sourceSlug),
    },
    inserted.map(toCandidate),
  );
  const row: RawFeedItem = {
    id: stableId('raw', fixture.externalId),
    sourceId: stableId('src', fixture.sourceSlug),
    externalId: fixture.externalId,
    title: fixture.title,
    description: fixture.description,
    content: null,
    url: fixture.url,
    canonicalUrl,
    author: null,
    publishedAt: discoveredAt,
    discoveredAt,
    imageUrl: null,
    domain: fixture.domain,
    language: fixture.language,
    countryCode: fixture.countryCode,
    rawPayload: fixture.rawPayload ?? {},
    normalizedTitle,
    contentHash,
    belgiumScore: scored.score,
    scoreReasons: scored.reasons,
    matchedKeywords: scored.matchedKeywords,
    status: fixture.status,
    possibleDuplicate: verdict.possibleDuplicate,
    duplicateOfId: verdict.duplicateOfId,
    duplicateReason: verdict.reason,
    incidentId: null,
    createdAt: discoveredAt,
    updatedAt: discoveredAt,
  };
  insert('raw_feed_items', {
    id: row.id,
    source_id: row.sourceId,
    external_id: row.externalId,
    title: row.title,
    description: row.description,
    content: row.content,
    url: row.url,
    canonical_url: row.canonicalUrl,
    author: row.author,
    published_at: row.publishedAt,
    discovered_at: row.discoveredAt,
    image_url: row.imageUrl,
    domain: row.domain,
    language: row.language,
    country_code: row.countryCode,
    raw_payload: row.rawPayload,
    normalized_title: row.normalizedTitle,
    content_hash: row.contentHash,
    belgium_score: row.belgiumScore,
    score_reasons: row.scoreReasons,
    matched_keywords: row.matchedKeywords,
    status: row.status,
    possible_duplicate: row.possibleDuplicate,
    duplicate_of_id: row.duplicateOfId,
    duplicate_reason: row.duplicateReason,
    incident_id: row.incidentId,
    created_at: row.createdAt,
    updated_at: row.updatedAt,
  });
  inserted.push(row);
}

for (const dataType of DATA_TYPES) {
  insertLate('data_types', {
    id: stableId('dt', dataType.slug),
    slug: dataType.slug,
    category: dataType.category,
    label_en: dataType.labelEn,
    label_fr: dataType.labelFr,
    label_nl: dataType.labelNl,
    special: dataType.special,
  });
}

for (const fixture of incidentFixtures) {
  const incidentId = stableId('inc', fixture.slug);

  // The level is computed here from the same function the admin form uses, so
  // seeded records can never disagree with the published grid.
  if (fixture.claimSignals.length > 0) {
    claimSignalStatements.push(
      `UPDATE "incidents" SET "claim_signals" = ${value(JSON.stringify(fixture.claimSignals))}, ` +
        `"claim_confidence" = ${value(confidenceFor(fixture.claimSignals))} ` +
        `WHERE "id" = ${value(incidentId)};`,
    );
  }

  if (fixture.peopleImpacted !== null) {
    dataTypeStatements.push(
      `UPDATE "incidents" SET "people_impacted" = ${value(fixture.peopleImpacted)}, ` +
        `"people_impacted_basis" = ${value(fixture.peopleImpactedBasis)} ` +
        `WHERE "id" = ${value(incidentId)};`,
    );
  }

  for (const slug of fixture.dataTypes) {
    insertLate('incident_data_types', {
      incident_id: incidentId,
      data_type_id: stableId('dt', slug),
    });
  }
}

await writeFile(output, `${statements.join('\n--> statement-breakpoint\n')}\n`, 'utf8');
console.log(`[seed] generated ${statements.length} idempotent inserts in ${output}`);

await writeFile(
  dataTypeOutput,
  `${dataTypeStatements.join('\n--> statement-breakpoint\n')}\n`,
  'utf8',
);
console.log(
  `[seed] generated ${dataTypeStatements.length} data-type statements in ${dataTypeOutput}`,
);

await writeFile(
  claimSignalOutput,
  `${claimSignalStatements.join('\n--> statement-breakpoint\n')}\n`,
  'utf8',
);
console.log(
  `[seed] generated ${claimSignalStatements.length} claim-signal statements in ${claimSignalOutput}`,
);
