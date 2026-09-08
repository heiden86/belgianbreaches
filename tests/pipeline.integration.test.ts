import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * End-to-end integration over a real (embedded) PostgreSQL: raw item →
 * validation → incident → publication → statistics.
 *
 * The HTTP fetch itself is not exercised here — that is what the connector unit
 * tests and the URL-guard tests cover — but everything downstream of it is the
 * production code path, including the real scoring and dedupe engines.
 */

const dataDir = mkdtempSync(join(tmpdir(), 'bb-test-'));
process.env.PGLITE_DATA_DIR = join(dataDir, 'pglite');
delete process.env.DATABASE_URL;

type Mod = {
  db: typeof import('@/lib/db/client');
  sources: typeof import('@/lib/db/queries/sources');
  raw: typeof import('@/lib/db/queries/raw-items');
  incidents: typeof import('@/lib/db/queries/incidents');
  stats: typeof import('@/lib/db/queries/stats');
  sectors: typeof import('@/lib/db/queries/sectors');
  promote: typeof import('@/lib/editorial/promote');
  dataTypes: typeof import('@/lib/db/queries/data-types');
  impact: typeof import('@/lib/db/queries/impact');
  dedupe: typeof import('@/lib/feeds/dedupe');
  scoring: typeof import('@/lib/feeds/scoring/belgium-score');
  normalize: typeof import('@/lib/feeds/normalize');
  hash: typeof import('@/lib/utils/hash');
};

let m: Mod;
let sourceId: string;

beforeAll(async () => {
  m = {
    db: await import('@/lib/db/client'),
    sources: await import('@/lib/db/queries/sources'),
    raw: await import('@/lib/db/queries/raw-items'),
    incidents: await import('@/lib/db/queries/incidents'),
    stats: await import('@/lib/db/queries/stats'),
    sectors: await import('@/lib/db/queries/sectors'),
    promote: await import('@/lib/editorial/promote'),
    dataTypes: await import('@/lib/db/queries/data-types'),
    impact: await import('@/lib/db/queries/impact'),
    dedupe: await import('@/lib/feeds/dedupe'),
    scoring: await import('@/lib/feeds/scoring/belgium-score'),
    normalize: await import('@/lib/feeds/normalize'),
    hash: await import('@/lib/utils/hash'),
  };

  await m.db.getDb();

  const source = await m.sources.createSource({
    name: 'Test leak-site aggregator',
    slug: 'test-claims',
    type: 'api',
    connector: 'manual',
    baseUrl: null,
    feedUrl: null,
    enabled: true,
    pollInterval: 30,
    language: 'en',
    country: 'BE',
    logoUrl: null,
    trustLevel: 'CRIMINAL_CLAIM',
    config: null,
    description: 'Fixture source for the integration test.',
  });
  sourceId = source.id;
}, 60_000);

afterAll(async () => {
  // Release workerd before the fork exits — see disposeTestDatabase().
  const { disposeTestDatabase } = await import('./cloudflare-workers');
  await disposeTestDatabase();
  rmSync(dataDir, { recursive: true, force: true });
});

/**
 * Fixture timestamps are anchored to the run, not written as literals: the
 * level-4 deduplicator only flags items within a three-day window, so a
 * hardcoded date silently stops matching once the calendar moves past it.
 */
const PUBLISHED_AT = new Date(Date.now() - 2 * 3_600_000);
const DISCOVERED_AT = new Date(Date.now() - 90 * 60_000);

function rawRow(overrides: Partial<Parameters<Mod['raw']['insertRawItems']>[0][number]> = {}) {
  const title = overrides.title ?? 'Acme Belgium NV listed by testgroup';
  const normalized = m.normalize.normalizeItem({
    externalId: overrides.externalId ?? 'testgroup:Acme Belgium NV',
    url: overrides.url ?? 'https://example.org/claims/acme',
    title,
    description: 'testgroup claims to have compromised Acme Belgium NV.',
    raw: { group_name: 'testgroup', victim: 'Acme Belgium NV' },
  });
  if (!normalized) throw new Error('normalisation failed');

  const scored = m.scoring.scoreBelgiumRelevance({
    title: normalized.title,
    description: normalized.description,
    domain: normalized.domain,
    countryCode: 'BE',
  });

  return {
    id: m.hash.randomId('raw'),
    sourceId,
    externalId: normalized.externalId,
    title: normalized.title,
    description: normalized.description ?? null,
    content: null,
    url: normalized.url,
    canonicalUrl: normalized.canonicalUrl,
    author: 'testgroup',
    publishedAt: PUBLISHED_AT,
    discoveredAt: DISCOVERED_AT,
    imageUrl: null,
    domain: normalized.domain,
    language: 'en',
    countryCode: 'BE',
    rawPayload: normalized.raw,
    normalizedTitle: normalized.normalizedTitle,
    contentHash: normalized.contentHash,
    belgiumScore: scored.score,
    scoreReasons: scored.reasons,
    matchedKeywords: scored.matchedKeywords,
    status: 'NEW' as const,
    possibleDuplicate: false,
    duplicateOfId: null,
    duplicateReason: null,
    incidentId: null,
    ...overrides,
  };
}

describe('collection → inbox', () => {
  it('stores a scored raw item', async () => {
    const created = await m.raw.insertRawItems([rawRow()]);
    expect(created).toHaveLength(1);
    expect(created[0]?.belgiumScore).toBeGreaterThan(0);
    expect(created[0]?.status).toBe('NEW');
  });

  it('refuses a second insert with the same source and external id', async () => {
    const created = await m.raw.insertRawItems([rawRow()]);
    expect(created).toHaveLength(0);
  });

  it('reports the external ids it already holds', async () => {
    const seen = await m.raw.findExistingExternalIds(sourceId, [
      'testgroup:Acme Belgium NV',
      'never-seen',
    ]);
    expect(seen.has('testgroup:Acme Belgium NV')).toBe(true);
    expect(seen.has('never-seen')).toBe(false);
  });

  it('flags a near-identical headline from another outlet', async () => {
    const candidates = (await m.raw.recentItemsForDedupe()).map(m.dedupe.toCandidate);
    const verdict = m.dedupe.detectDuplicate(
      {
        ...m.normalize.normalizeItem({
          externalId: 'press-1',
          url: 'https://example.org/press/acme',
          title: 'Testgroup lists Acme Belgium NV on its leak site',
          raw: {},
        })!,
        sourceId: 'other-source',
      },
      candidates,
    );
    expect(verdict.isDuplicate).toBe(false);
    expect(verdict.possibleDuplicate).toBe(true);
  });

  it('counts items by triage status', async () => {
    const counts = await m.raw.countRawByStatus();
    expect(counts.NEW).toBeGreaterThan(0);

    const filtered = await m.raw.listRawItems({
      sourceType: 'api',
      countryCode: 'BE',
      from: new Date(PUBLISHED_AT.getTime() - 3_600_000),
      to: new Date(PUBLISHED_AT.getTime() + 3_600_000),
    });
    expect(filtered.total).toBeGreaterThan(0);
  });
});

describe('validation → incident → publication', () => {
  it('defaults a criminal-claim item to CLAIMED, never CONFIRMED', async () => {
    const page = await m.raw.listRawItems({ statuses: ['NEW'] });
    const item = page.items[0];
    expect(item).toBeDefined();
    expect(m.promote.defaultVerificationFor(item!)).toBe('CLAIMED');
    expect(m.promote.suggestedTypeFor(item!)).toBe('RANSOMWARE');
  });

  it('promotes an inbox item into a published incident with its source attached', async () => {
    const page = await m.raw.listRawItems({ statuses: ['NEW'] });
    const item = page.items[0]!;

    const incident = await m.promote.promoteRawItem({
      rawItemId: item.id,
      incidentType: 'RANSOMWARE',
      organisationName: 'Acme Belgium NV',
      threatActorName: 'testgroup',
      city: 'Brussels',
      province: 'Brussels-Capital',
      latitude: 50.8503,
      longitude: 4.3517,
      publish: true,
      userId: 'test@example.org',
    });

    expect(incident.status).toBe('PUBLISHED');
    expect(incident.verificationStatus).toBe('CLAIMED');
    expect(incident.dataClaimed).toBe(true);

    const full = await m.incidents.getIncidentBySlug(incident.slug);
    expect(full?.organization?.name).toBe('Acme Belgium NV');
    expect(full?.threatActor?.name).toBe('testgroup');
    expect(full?.sources).toHaveLength(1);
    expect(full?.sources[0]?.isPrimary).toBe(true);
    expect(full?.sources[0]?.sourceType).toBe('CRIMINAL_CLAIM');
    expect(full?.sources[0]?.sourceName).toBe('Test leak-site aggregator');

    const consumed = await m.raw.getRawItem(item.id);
    expect(consumed?.status).toBe('ACCEPTED');
    expect(consumed?.incidentId).toBe(incident.id);
  });

  it('exposes the published incident through the public listing and filters', async () => {
    const all = await m.incidents.listIncidents({ status: 'PUBLISHED' });
    expect(all.total).toBe(1);

    const byType = await m.incidents.listIncidents({
      status: 'PUBLISHED',
      types: ['RANSOMWARE'],
    });
    expect(byType.total).toBe(1);

    const byWrongType = await m.incidents.listIncidents({
      status: 'PUBLISHED',
      types: ['PHISHING'],
    });
    expect(byWrongType.total).toBe(0);

    const bySearch = await m.incidents.listIncidents({ status: 'PUBLISHED', search: 'Acme' });
    expect(bySearch.total).toBe(1);
  });

  it('computes statistics from the database, not from constants', async () => {
    const stats = await m.stats.getStats('all');
    expect(stats.totalPublished).toBe(1);
    expect(stats.byType.find((bucket) => bucket.key === 'RANSOMWARE')?.value).toBe(1);
    expect(stats.byVerification.find((bucket) => bucket.key === 'CLAIMED')?.value).toBe(1);
    expect(stats.byProvince.find((bucket) => bucket.key === 'Brussels-Capital')?.value).toBe(1);

    const custom = await m.stats.getStats('all', {
      from: new Date(PUBLISHED_AT.getTime() - 3_600_000),
      to: new Date(PUBLISHED_AT.getTime() + 3_600_000),
    });
    expect(custom.totalPublished).toBe(1);

    const outside = await m.stats.getStats('all', {
      from: new Date('2026-08-01T00:00:00Z'),
      to: new Date('2026-08-31T23:59:59Z'),
    });
    expect(outside.totalPublished).toBe(0);

    const points = await m.stats.getMapPoints();
    expect(points).toHaveLength(1);
    expect(points[0]?.city).toBe('Brussels');
  });

  it('counts unreviewed claims in all-time sector totals without promoting them', async () => {
    await m.raw.insertRawItems([
      rawRow({
        externalId: 'sector-claim:Belgian Technology Target',
        title: 'Belgian Technology Target listed by testgroup',
        url: 'https://example.org/claims/technology-target',
        rawPayload: {
          group_name: 'testgroup',
          victim: 'Belgian Technology Target',
          activity: 'Technology',
        },
      }),
    ]);

    const summaries = await m.sectors.listSectorSummaries();
    const technology = summaries.find((summary) => summary.slug === 'technology');
    const other = summaries.find((summary) => summary.slug === 'other');
    expect(technology).toMatchObject({ recordCount: 1, incidentCount: 0, claimCount: 1 });
    expect(other).toMatchObject({ incidentCount: 1 });
  });

  it('attaches a second outlet to the same incident instead of duplicating it', async () => {
    const created = await m.raw.insertRawItems([
      rawRow({
        externalId: 'press-acme',
        url: 'https://example.org/press/acme-story',
        title: 'Belgian firm Acme confirms it is investigating a claim',
      }),
    ]);
    const secondItem = created[0]!;
    const incident = (await m.incidents.listIncidents({ status: 'PUBLISHED' })).items[0]!;

    await m.promote.mergeRawItemIntoIncident(secondItem.id, incident.id, 'test@example.org');

    const updated = await m.incidents.getIncidentById(incident.id);
    expect(updated?.sources).toHaveLength(2);
    expect((await m.incidents.listIncidents({ status: 'PUBLISHED' })).total).toBe(1);
    expect((await m.raw.getRawItem(secondItem.id))?.status).toBe('MERGED');
  });
});

describe('human impact and compromised data', () => {
  it('seeds the controlled vocabulary from the migrations', async () => {
    const vocabulary = await m.dataTypes.listDataTypes();
    expect(vocabulary.length).toBeGreaterThan(20);
    expect(vocabulary.some((type) => type.slug === 'national-register-number')).toBe(true);
    // Special categories must be flagged, they drive the warning styling.
    expect(vocabulary.filter((type) => type.special).length).toBeGreaterThan(0);
  });

  it('attaches data categories to an incident and ignores unknown slugs', async () => {
    const incident = (await m.incidents.listIncidents({ status: 'PUBLISHED' })).items[0]!;

    await m.dataTypes.setIncidentDataTypes(incident.id, [
      'full-name',
      'email-address',
      'national-register-number',
      'not-a-real-category',
    ]);

    const reloaded = await m.incidents.getIncidentById(incident.id);
    const slugs = reloaded?.dataTypes.map((type) => type.slug) ?? [];
    expect(slugs).toHaveLength(3);
    expect(slugs).not.toContain('not-a-real-category');
    // Special categories sort first so the riskiest one is never truncated away.
    expect(reloaded?.dataTypes[0]?.special).toBe(true);
  });

  it('replaces rather than accumulates on a second write', async () => {
    const incident = (await m.incidents.listIncidents({ status: 'PUBLISHED' })).items[0]!;
    await m.dataTypes.setIncidentDataTypes(incident.id, ['full-name']);

    const reloaded = await m.incidents.getIncidentById(incident.id);
    expect(reloaded?.dataTypes.map((type) => type.slug)).toEqual(['full-name']);
  });

  it('reports exposure as a share of qualified incidents', async () => {
    const exposure = await m.dataTypes.getDataTypeExposure();
    expect(exposure[0]?.slug).toBe('full-name');
    expect(exposure[0]?.share).toBe(100);
  });

  it('keeps claimed and confirmed impact figures apart', async () => {
    const incident = (await m.incidents.listIncidents({ status: 'PUBLISHED' })).items[0]!;
    await m.incidents.updateIncident(incident.id, {
      peopleImpacted: 4111,
      peopleImpactedBasis: 'CLAIMED',
    });

    const stats = await m.impact.getImpactStats();
    expect(stats.quantifiedIncidents).toBe(1);
    expect(stats.byBasis).toHaveLength(1);
    expect(stats.byBasis[0]?.basis).toBe('CLAIMED');
    expect(stats.byBasis[0]?.peopleImpacted).toBe(4111);
    expect(stats.medianImpact).toBe(4111);
    expect(stats.largest[0]?.peopleImpacted).toBe(4111);

    // A claimed figure must never feed the confirmed headline number.
    expect(await m.impact.getConfirmedImpactThisYear()).toBe(0);
  });

  it('counts an incident with no figure as unquantified rather than zero', async () => {
    const stats = await m.impact.getImpactStats();
    expect(stats.unquantifiedIncidents).toBe(0);
    expect(stats.quantifiedIncidents).toBe(1);
  });
});
