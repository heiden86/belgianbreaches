import { z } from 'zod';

import { safeFetch } from '@/lib/security/safe-fetch';
import { truncate } from '@/lib/utils/text';
import type { ConnectionResult, ConnectorContext, FeedConnector, RawFeedPayload } from '@/types';

import { configuredSince, hasExplicitBelgiumEvidence, isOnOrAfter, parseExternalDate } from './external-source-utils';

const manifestEntrySchema = z.object({
  Orgc: z.object({ name: z.string().optional().nullable() }).optional().nullable(),
  Tag: z.array(z.object({ name: z.string().optional().nullable() })).optional().default([]),
  info: z.string(),
  date: z.string(),
  analysis: z.union([z.number(), z.string()]).optional().nullable(),
  threat_level_id: z.union([z.number(), z.string()]).optional().nullable(),
  timestamp: z.union([z.number(), z.string()]).optional().nullable(),
});

type ManifestEntry = z.infer<typeof manifestEntrySchema>;

export function parseCirclManifest(body: string): Array<{ uuid: string; entry: ManifestEntry }> {
  const parsed = z.record(manifestEntrySchema).safeParse(JSON.parse(body));
  if (!parsed.success) throw new Error('Unexpected CIRCL MISP manifest shape');
  return Object.entries(parsed.data).map(([uuid, entry]) => ({ uuid, entry }));
}

function endpoint(ctx: ConnectorContext): string {
  return ctx.feedUrl ?? process.env.CIRCL_MISP_FEED_URL ?? 'https://www.circl.lu/doc/misp/feed-osint/manifest.json';
}

async function load(ctx: ConnectorContext) {
  const response = await safeFetch(endpoint(ctx), { headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(response.error ?? `HTTP ${response.status}`);
  return parseCirclManifest(response.body);
}

export function mapCirclManifest(entries: Array<{ uuid: string; entry: ManifestEntry }>, ctx: ConnectorContext): RawFeedPayload[] {
  const since = configuredSince(ctx.config);

  return entries.flatMap(({ uuid, entry }) => {
    const publishedAt = parseExternalDate(entry.date);
    const tags = entry.Tag.map((tag) => tag.name).filter((name): name is string => Boolean(name));
    if (!isOnOrAfter(publishedAt, since)) return [];
    if (!hasExplicitBelgiumEvidence({ title: entry.info, description: tags.join(' ') })) return [];

    return [{
      externalId: truncate(uuid, 255),
      url: `https://www.circl.lu/services/misp-malware-information-sharing-platform/?event=${encodeURIComponent(uuid)}`,
      title: truncate(entry.info, 300),
      description: 'CIRCL MISP OSINT event mentioning Belgium. This is technical threat intelligence, not confirmation of a Belgian incident.',
      content: null,
      author: entry.Orgc?.name ?? 'CIRCL MISP',
      publishedAt,
      imageUrl: null,
      language: 'en',
      countryCode: 'BE',
      suggestedIncidentType: null,
      raw: {
        stream: 'alerts',
        event_uuid: uuid,
        event_info: entry.info,
        event_date: entry.date,
        organisation: entry.Orgc?.name ?? null,
        tags: tags.slice(0, 30),
        analysis: entry.analysis ?? null,
        threat_level_id: entry.threat_level_id ?? null,
      },
    } satisfies RawFeedPayload];
  });
}

export const circlMispConnector: FeedConnector = {
  id: 'circl-misp',
  name: 'CIRCL MISP OSINT',
  type: 'json',
  async testConnection(ctx): Promise<ConnectionResult> {
    try {
      const items = mapCirclManifest(await load(ctx), ctx);
      const latest = items.map((item) => item.publishedAt).filter((date): date is Date => Boolean(date)).sort((a, b) => b.getTime() - a.getTime())[0];
      return { ok: true, message: 'Connection successful', detectedFormat: 'MISP manifest (Belgium-filtered alerts)', itemCount: items.length, latestItemAt: latest ?? null };
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : String(error) };
    }
  },
  async fetchItems(ctx): Promise<RawFeedPayload[]> {
    return mapCirclManifest(await load(ctx), ctx);
  },
};
