import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * The one rule every public read of collected items has to obey, against a
 * real database rather than against a reading of the SQL.
 *
 * It has been got wrong three times, each time by writing the gate out again
 * somewhere new: the live feed shipped without one and put rejected items on
 * an indexed page; the advisories page was written on the assumption that its
 * rows are never promoted to records, which is true of every row today and is
 * not a property anything enforces. So the gate now lives in one place, and
 * this file holds it to the case that keeps being missed — a record withdrawn
 * so that an organisation stops being named, with the row that named it still
 * sitting in a feed.
 */

const dataDir = mkdtempSync(join(tmpdir(), 'bb-gate-'));
process.env.PGLITE_DATA_DIR = join(dataDir, 'pglite');
delete process.env.DATABASE_URL;

type Mod = {
  sources: typeof import('@/lib/db/queries/sources');
  raw: typeof import('@/lib/db/queries/raw-items');
  incidents: typeof import('@/lib/db/queries/incidents');
  live: typeof import('@/lib/db/queries/live');
  advisories: typeof import('@/lib/db/queries/advisories');
  hash: typeof import('@/lib/utils/hash');
};

let m: Mod;
let incidentSourceId: string;
let advisorySourceId: string;

const sourceShape = {
  type: 'api' as const,
  connector: 'manual',
  baseUrl: null,
  feedUrl: null,
  enabled: true,
  pollInterval: 30,
  language: 'en',
  country: 'BE',
  logoUrl: null,
  config: null,
  description: null,
};

async function addItem(sourceId: string, externalId: string, title: string): Promise<string> {
  const [row] = await m.raw.insertRawItems([
    {
      id: m.hash.randomId('raw'),
      sourceId,
      externalId,
      title,
      description: null,
      content: null,
      url: `https://example.test/${externalId}`,
      canonicalUrl: `https://example.test/${externalId}`,
      author: null,
      publishedAt: new Date(),
      discoveredAt: new Date(),
      imageUrl: null,
      domain: 'example.test',
      language: 'en',
      countryCode: 'BE',
      normalizedTitle: title.toLowerCase(),
      rawPayload: null,
      contentHash: externalId,
      belgiumScore: 80,
      scoreReasons: [],
      matchedKeywords: [],
      status: 'NEW' as const,
      possibleDuplicate: false,
      duplicateOfId: null,
      duplicateReason: null,
      incidentId: null,
    },
  ]);
  return row!.id;
}

beforeAll(async () => {
  m = {
    sources: await import('@/lib/db/queries/sources'),
    raw: await import('@/lib/db/queries/raw-items'),
    incidents: await import('@/lib/db/queries/incidents'),
    live: await import('@/lib/db/queries/live'),
    advisories: await import('@/lib/db/queries/advisories'),
    hash: await import('@/lib/utils/hash'),
  };

  const { setupTestDatabase } = await import('./database');
  await setupTestDatabase();

  const incidentSource = await m.sources.createSource({
    ...sourceShape,
    name: 'Test incident feed',
    slug: 'test-incidents',
    trustLevel: 'CRIMINAL_CLAIM',
    publishes: 'INCIDENTS',
  });
  incidentSourceId = incidentSource.id;

  const advisorySource = await m.sources.createSource({
    ...sourceShape,
    name: 'Test advisory feed',
    slug: 'test-advisories',
    trustLevel: 'OFFICIAL',
    publishes: 'ADVISORIES',
  });
  advisorySourceId = advisorySource.id;
}, 120_000);

afterAll(() => {
  rmSync(dataDir, { recursive: true, force: true });
});

describe('the shared visibility gate', () => {
  it('shows an item nobody has judged yet', async () => {
    await addItem(incidentSourceId, 'gate-new', 'Acme listed by a group');
    const snapshot = await m.live.getLiveSnapshot(50);
    expect(snapshot.arrivals.map((a) => a.title)).toContain('Acme listed by a group');
  });

  it('hides an item an editor rejected', async () => {
    const id = await addItem(incidentSourceId, 'gate-ignored', 'Rejected as out of scope');
    await m.raw.updateRawItem(id, { status: 'IGNORED' });
    const snapshot = await m.live.getLiveSnapshot(50);
    expect(snapshot.arrivals.map((a) => a.title)).not.toContain('Rejected as out of scope');
  });

  it('hides the row behind a record that was withdrawn', async () => {
    // The case the gate exists for. A record is redacted precisely so that an
    // organisation stops being named; the row it was promoted from still
    // carries the name in its title, and a denylist of rejected statuses
    // leaves it on the page.
    const id = await addItem(incidentSourceId, 'gate-redacted', 'Withdrawn Hospital breached');
    const incident = await m.incidents.createIncident({
      slug: 'gate-redacted-record',
      title: 'Withdrawn Hospital',
      shortDescription: 'A record that will be withdrawn after publication.',
      description: null,
      incidentType: 'DATA_BREACH',
      verificationStatus: 'REPORTED',
      status: 'PUBLISHED',
      severity: 'MEDIUM',
      organizationId: null,
      threatActorId: null,
      country: 'BE',
      city: null,
      province: null,
      latitude: null,
      longitude: null,
      attackDate: null,
      discoveredDate: new Date(),
      publishedAt: new Date(),
      peopleImpacted: null,
      peopleImpactedBasis: null,
      dataClaimed: false,
      dataVolume: null,
      servicesImpacted: null,
      claimSignals: [],
      claimConfidence: null,
      featured: false,
      heroImageUrl: null,
      isFixture: false,
    });
    await m.raw.updateRawItem(id, { status: 'ACCEPTED', incidentId: incident.id });

    const published = await m.live.getLiveSnapshot(50);
    expect(published.arrivals.map((a) => a.title)).toContain('Withdrawn Hospital breached');

    await m.incidents.redactIncident(incident.id, {
      reason: 'LEGAL_REQUEST',
      note: 'Withdrawn for this test.',
    });

    const after = await m.live.getLiveSnapshot(50);
    expect(after.arrivals.map((a) => a.title)).not.toContain('Withdrawn Hospital breached');
  });
});

describe('duplicates', () => {
  it('hides a confirmed duplicate', async () => {
    const first = await addItem(incidentSourceId, 'gate-dup-a', 'Acme breach reported twice');
    const second = await addItem(incidentSourceId, 'gate-dup-b', 'Acme breach reported twice over');
    await m.raw.updateRawItem(second, { duplicateOfId: first, possibleDuplicate: false });
    const snapshot = await m.live.getLiveSnapshot(50);
    expect(snapshot.arrivals.map((a) => a.title)).not.toContain('Acme breach reported twice over');
  });

  it('still shows one the engine only suspects', async () => {
    // The engine flags these and says "never auto-skipped"; this layer used to
    // skip them regardless, which silently dropped real items whenever the
    // similarity heuristic misfired on boilerplate headlines.
    const first = await addItem(incidentSourceId, 'gate-susp-a', 'Decision 341 of 9 December');
    const second = await addItem(incidentSourceId, 'gate-susp-b', 'Decision 349 of 16 December');
    await m.raw.updateRawItem(second, { duplicateOfId: first, possibleDuplicate: true });
    const snapshot = await m.live.getLiveSnapshot(50);
    expect(snapshot.arrivals.map((a) => a.title)).toContain('Decision 349 of 16 December');
  });
});

describe('advisory and incident sources', () => {
  it('keeps advisories out of the incident feed', async () => {
    await addItem(advisorySourceId, 'gate-advisory', 'Patch your Fortinet appliance');
    const snapshot = await m.live.getLiveSnapshot(50);
    expect(snapshot.arrivals.map((a) => a.title)).not.toContain('Patch your Fortinet appliance');
  });

  it('lists them on the advisories page instead of dropping them', async () => {
    const items = await m.advisories.listAdvisories();
    expect(items.map((i) => i.title)).toContain('Patch your Fortinet appliance');
  });

  it('keeps incident items off the advisories page', async () => {
    const items = await m.advisories.listAdvisories();
    expect(items.map((i) => i.title)).not.toContain('Acme listed by a group');
  });

  it('keeps an advisory an editor pulled off the page', async () => {
    // The page is dynamic for this: a cached list would go on serving a row
    // for the rest of its window after somebody asked for it to come down.
    const id = await addItem(advisorySourceId, 'gate-pulled', 'Advisory pulled by an editor');
    expect((await m.advisories.listAdvisories()).map((i) => i.title)).toContain(
      'Advisory pulled by an editor',
    );
    await m.raw.updateRawItem(id, { status: 'IGNORED' });
    expect((await m.advisories.listAdvisories()).map((i) => i.title)).not.toContain(
      'Advisory pulled by an editor',
    );
  });

  it('counts the same rows it lists', async () => {
    const [items, count] = await Promise.all([
      m.advisories.listAdvisories(),
      m.advisories.countAdvisories(),
    ]);
    expect(count).toBe(items.length);
  });
});
