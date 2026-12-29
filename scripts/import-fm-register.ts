/**
 * Import the Belgian register published by FM CyberSecurity.
 *
 * https://fmcybersecurity.com/fr/ressources/cyberattaques/belgique/
 *
 * The register is open data under CC BY 4.0 and is refreshed daily, which is
 * why it is imported rather than scraped: the licence asks for attribution and
 * a link, both of which every record carries here. One row per attack, with the
 * date it became public, the organisation, its sector, the kind of attack, a
 * summary, the outlets that reported it and their URLs.
 *
 * Two things this importer will not do.
 *
 * It does not mark anything CONFIRMED. The register is maintained by an AI from
 * open sources; its entries are reported, not independently verified, and
 * promoting an aggregator's judgement to a confirmation is exactly the laundering
 * this platform exists to avoid. Everything lands as REPORTED and an editor can
 * raise a record once they have looked at the sources themselves.
 *
 * It does not drop the caveat. Where the register says the cause is unknown or
 * that nothing indicates the data was read, that line is carried onto the record
 * and shown beside it.
 *
 * Re-running is safe: records are keyed on the register's own stable id, so a
 * second run updates in place rather than duplicating.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { config as loadEnv } from 'dotenv';
import { eq, inArray } from 'drizzle-orm';

import { getDb } from '../src/lib/db/client';
import {
  incidentSources,
  incidents,
  organizations,
  sources,
} from '../src/lib/db/schema';
import { slugify } from '../src/lib/utils/slug';
import type { IncidentType, Sector } from '../src/types';

loadEnv({ path: ['.env.local', '.env'], quiet: true });

const REGISTER_URL = 'https://fmcybersecurity.com/data/attacks/c-be-en.csv';
const REGISTER_PAGE = 'https://fmcybersecurity.com/en/resources/cyberattacks/belgium/';
const SOURCE_ID = 'src_fm_cybersecurity';

/** Their vocabulary to ours. Anything unmapped falls back, loudly. */
const SECTOR_MAP: Record<string, Sector> = {
  'Public sector': 'Public administration',
  Healthcare: 'Healthcare',
  Education: 'Education',
  Finance: 'Finance',
  'IT and technology': 'Technology',
  Manufacturing: 'Manufacturing',
  Industry: 'Manufacturing',
  Retail: 'Retail',
  Transport: 'Transport & Logistics',
  Energy: 'Energy & Utilities',
  Telecoms: 'Telecom',
  'Legal services': 'Legal & Professional services',
  Media: 'Media',
  'Civil society': 'Non-profit',
  Services: 'Other',
  'Several sectors': 'Other',
  Gaming: 'Other',
};

const TYPE_MAP: Record<string, IncidentType> = {
  'Data breach': 'DATA_BREACH',
  'Data leak': 'DATA_BREACH',
  'Personal data incident': 'DATA_BREACH',
  Ransomware: 'RANSOMWARE',
  'Phishing and CEO fraud': 'PHISHING',
  'Denial of service (DDoS)': 'DDOS',
  'Website defacement': 'INTRUSION',
  'Attack on control systems': 'INTRUSION',
  'State operation': 'INTRUSION',
  'Insider threat': 'OTHER',
};

interface Row {
  date: string;
  id: string;
  title: string;
  countries: string;
  tags: string;
  summary: string;
  details: string;
  caveat: string;
  sources: string;
  source_urls: string;
}

/** RFC 4180 enough for this file: quoted fields, doubled quotes, embedded commas. */
function parseCsv(text: string): Row[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  const body = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

  for (let i = 0; i < body.length; i += 1) {
    const c = body[i];
    if (quoted) {
      if (c === '"') {
        if (body[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  const [header, ...rest] = rows;
  if (!header) return [];
  return rest
    .filter((r) => r.length >= header.length && r.some((v) => v.trim()))
    .map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? '').trim()])) as unknown as Row);
}

/**
 * Their tag list mixes countries, sector and attack type in one string. Rather
 * than trust position, each tag is classified by what it is; anything we do not
 * recognise is a country name and ignored here, because `countries` already
 * carries those as ISO codes.
 */
function classify(tags: string): { sector: Sector | null; type: IncidentType | null; unconfirmed: boolean } {
  let sector: Sector | null = null;
  let type: IncidentType | null = null;
  let unconfirmed = false;
  for (const raw of tags.split(';')) {
    const tag = raw.trim();
    if (!tag) continue;
    if (tag === 'Not confirmed') unconfirmed = true;
    else if (TYPE_MAP[tag]) type = TYPE_MAP[tag] ?? null;
    else if (SECTOR_MAP[tag]) sector = SECTOR_MAP[tag] ?? null;
  }
  return { sector, type, unconfirmed };
}

/** "ENGIE Belgium (via Basware)" → the organisation, without the vector. */
function organisationName(title: string): string {
  return title.replace(/\s*\((?:via|through)\s[^)]*\)\s*$/i, '').trim() || title.trim();
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function stableId(prefix: string, key: string): string {
  return `${prefix}_${createHash('sha256').update(key).digest('hex').slice(0, 20)}`;
}

async function main(): Promise<void> {
  const local = process.argv.find((a) => a.startsWith('--file='))?.slice('--file='.length);
  const csv = local
    ? readFileSync(local, 'utf8')
    : await fetch(REGISTER_URL, {
        headers: { accept: 'text/csv' },
      }).then((r) => {
        if (!r.ok) throw new Error(`register fetch failed: ${r.status}`);
        return r.text();
      });

  const rows = parseCsv(csv);
  if (rows.length === 0) throw new Error('register parsed to zero rows — refusing to touch the database');
  console.log(`[fm] ${rows.length} rows in the register`);

  const db = await getDb();

  // The register itself, as a source, so every record can point at its licence.
  await db
    .insert(sources)
    .values({
      id: SOURCE_ID,
      name: 'FM CyberSecurity',
      slug: 'fm-cybersecurity',
      type: 'json',
      connector: 'fm-register',
      baseUrl: REGISTER_PAGE,
      feedUrl: REGISTER_URL,
      enabled: true,
      language: 'en',
      country: 'BE',
      // An aggregator of press and authority reporting, maintained by an AI.
      // Useful and well sourced, but not itself a primary account.
      trustLevel: 'MEDIUM',
      description:
        'Open register of publicly known cyberattacks, CC BY 4.0. Compiled from media, CERT and authority reporting. Imported with attribution; entries are reported, not independently verified.',
    })
    .onConflictDoUpdate({
      target: sources.id,
      set: { lastSuccessAt: new Date(), updatedAt: new Date() },
    });

  const unmapped = new Set<string>();
  let createdIncidents = 0;
  let updatedIncidents = 0;
  let createdOrgs = 0;

  for (const row of rows) {
    const { sector, type, unconfirmed } = classify(row.tags);
    for (const raw of row.tags.split(';')) {
      const tag = raw.trim();
      if (tag && tag !== 'Not confirmed' && !TYPE_MAP[tag] && !SECTOR_MAP[tag]) unmapped.add(tag);
    }

    const orgName = organisationName(row.title);
    const orgSlug = slugify(orgName);
    const orgId = stableId('org_fm', orgSlug);
    const countries = row.countries
      .split(/[,;]/)
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean);

    const existingOrg = await db.select().from(organizations).where(eq(organizations.id, orgId));
    if (existingOrg.length === 0) {
      await db
        .insert(organizations)
        .values({
          id: orgId,
          name: orgName,
          slug: orgSlug,
          sector: sector ?? null,
          country: countries.includes('BE') ? 'BE' : (countries[0] ?? 'BE'),
        })
        .onConflictDoNothing();
      createdOrgs += 1;
    } else if (sector && !existingOrg[0]?.sector) {
      await db.update(organizations).set({ sector }).where(eq(organizations.id, orgId));
    }

    const publishedAt = new Date(`${row.date}T12:00:00Z`);
    if (Number.isNaN(publishedAt.getTime())) {
      console.warn(`[fm] skipping ${row.id}: unreadable date ${row.date}`);
      continue;
    }

    const incidentId = stableId('inc_fm', row.id);
    const description = [row.summary, row.details].filter(Boolean).join('\n\n');

    const values = {
      id: incidentId,
      slug: slugify(row.id),
      title: orgName,
      shortDescription: row.summary.slice(0, 400),
      description: description || null,
      incidentType: type ?? ('OTHER' as IncidentType),
      // Never CONFIRMED from an import. See the note at the top of this file.
      verificationStatus: 'REPORTED' as const,
      severity: 'UNKNOWN' as const,
      organizationId: orgId,
      country: 'BE',
      // The register dates publication, not the attack. Leaving attackDate null
      // is the honest reading: nothing here says when the intrusion happened.
      publishedAt,
      status: 'PUBLISHED' as const,
      sourceCaveat: row.caveat || (unconfirmed ? 'The organisation has not confirmed this report.' : null),
      // Their own country tagging, not an inference of ours: an entry tagged
      // with several countries names a group, not the Belgian entity alone.
      entityScope: countries.length === 1 && countries[0] === 'BE' ? ('BELGIAN_ENTITY' as const) : ('GROUP' as const),
      updatedAt: new Date(),
    };

    const existing = await db.select({ id: incidents.id }).from(incidents).where(eq(incidents.id, incidentId));
    if (existing.length === 0) {
      await db.insert(incidents).values(values).onConflictDoNothing();
      createdIncidents += 1;
    } else {
      // Deliberately narrow: an editor may have raised the verification status
      // or rewritten the title, and a daily re-import must not undo that.
      await db
        .update(incidents)
        .set({
          shortDescription: values.shortDescription,
          description: values.description,
          sourceCaveat: values.sourceCaveat,
          updatedAt: values.updatedAt,
        })
        .where(eq(incidents.id, incidentId));
      updatedIncidents += 1;
    }

    // Citations: the outlets that actually reported it, each with its link.
    const urls = row.source_urls.split(/\s+/).filter((u) => u.startsWith('http'));
    const names = row.sources.split(';').map((n) => n.trim()).filter(Boolean);
    const existingUrls = new Set(
      (
        await db
          .select({ url: incidentSources.url })
          .from(incidentSources)
          .where(eq(incidentSources.incidentId, incidentId))
      ).map((r) => r.url),
    );
    for (const [i, url] of urls.entries()) {
      if (existingUrls.has(url)) continue;
      await db
        .insert(incidentSources)
        .values({
          id: stableId('isrc', `${incidentId}:${url}`),
          incidentId,
          sourceId: SOURCE_ID,
          url,
          title: names[i] ?? hostnameOf(url),
          publishedAt,
          sourceType: 'MEDIUM',
          isPrimary: i === 0,
        })
        .onConflictDoNothing();
    }
  }

  if (unmapped.size > 0) {
    console.log(`[fm] tags treated as countries: ${[...unmapped].sort().join(', ')}`);
  }
  console.log(
    `[fm] ${createdIncidents} incidents created, ${updatedIncidents} refreshed, ${createdOrgs} organisations created`,
  );

  const published = await db
    .select({ id: incidents.id })
    .from(incidents)
    .where(inArray(incidents.status, ['PUBLISHED']));
  console.log(`[fm] ${published.length} published incidents in total`);
}

main().then(
  () => process.exit(0),
  (error: unknown) => {
    console.error('[fm] import failed:', error);
    process.exit(1);
  },
);
