import { z } from 'zod';

import { safeFetch } from '@/lib/security/safe-fetch';
import { safeUrlOrNull } from '@/lib/security/url-guard';
import { stripHtml, truncate } from '@/lib/utils/text';
import type { ConnectionResult, ConnectorContext, FeedConnector, RawFeedPayload } from '@/types';

import { configuredSince, isOnOrAfter, parseExternalDate } from './external-source-utils';

const recordSchema = z.object({
  id: z.union([z.string(), z.number()]).optional().nullable(),
  date: z.string().optional().nullable(),
  victim: z.string().optional().nullable(),
  gang: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  website: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  victim_notes: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  region: z.string().optional().nullable(),
  work_sector: z.string().optional().nullable(),
  dataset_pub: z.string().optional().nullable(),
});

type RansomfeedRecord = z.infer<typeof recordSchema>;

function baseUrl(ctx: ConnectorContext): string {
  return (ctx.feedUrl ?? process.env.RANSOMFEED_API_URL ?? 'https://api.ransomfeed.it').replace(/\/+$/, '');
}

function yearsSince(ctx: ConnectorContext): number[] {
  const first = configuredSince(ctx.config).getUTCFullYear();
  const current = new Date().getUTCFullYear();
  return Array.from({ length: Math.max(1, current - first + 1) }, (_, index) => first + index);
}

function endpoint(ctx: ConnectorContext, year: number): string {
  const limit = Math.min(1000, Math.max(1, Number(ctx.config.limit ?? 1000)));
  return `${baseUrl(ctx)}/date/${year}/country/Belgium/offset/${limit}`;
}

export function parseRansomfeed(body: string): RansomfeedRecord[] {
  const parsed = z.array(recordSchema).safeParse(JSON.parse(body));
  if (!parsed.success) throw new Error('Unexpected Ransomfeed payload shape');
  return parsed.data;
}

async function load(ctx: ConnectorContext): Promise<RansomfeedRecord[]> {
  const pages = await Promise.all(
    yearsSince(ctx).map(async (year) => {
      const response = await safeFetch(endpoint(ctx, year), { headers: { accept: 'application/json' } });
      if (!response.ok) throw new Error(response.error ?? `HTTP ${response.status}`);
      return parseRansomfeed(response.body);
    }),
  );
  return pages.flat();
}

export function mapRansomfeed(records: RansomfeedRecord[], ctx: ConnectorContext): RawFeedPayload[] {
  const since = configuredSince(ctx.config);

  return records.flatMap((record) => {
    const publishedAt = parseExternalDate(record.date);
    if (!isOnOrAfter(publishedAt, since) || record.country?.toLowerCase() !== 'belgium') return [];

    const victim = (record.victim ?? record.website ?? 'Unknown victim').trim();
    const group = (record.gang ?? 'unknown').trim();
    const website = record.website?.trim() || null;
    const victimUrl = website
      ? safeUrlOrNull(/^https?:\/\//i.test(website) ? website : `https://${website}`)
      : null;
    const description = stripHtml(record.description ?? record.victim_notes ?? '');

    const externalId = truncate(String(record.id ?? `${group}:${victim}:${record.date ?? 'na'}`), 255);

    return [{
      externalId,
      url: victimUrl ?? `https://ransomfeed.it/?claim=${encodeURIComponent(externalId)}`,
      title: `${victim} listed by ${group}`,
      description: truncate(
        description || `${group} claims to have compromised ${victim}. Claim not independently verified.`,
        1200,
      ),
      content: null,
      author: group,
      publishedAt,
      imageUrl: null,
      language: 'en',
      countryCode: 'BE',
      suggestedIncidentType: 'RANSOMWARE',
      raw: {
        victim,
        group_name: group,
        country: 'Belgium',
        city: record.city ?? null,
        region: record.region ?? null,
        activity: record.work_sector ?? null,
        website,
        published: record.date ?? null,
        dataset_published: record.dataset_pub ?? null,
      },
    } satisfies RawFeedPayload];
  });
}

export const ransomfeedConnector: FeedConnector = {
  id: 'ransomfeed',
  name: 'Ransomfeed',
  type: 'api',
  async testConnection(ctx): Promise<ConnectionResult> {
    try {
      const items = mapRansomfeed(await load(ctx), ctx);
      const latest = items.map((item) => item.publishedAt).filter((date): date is Date => Boolean(date)).sort((a, b) => b.getTime() - a.getTime())[0];
      return { ok: true, message: 'Connection successful', detectedFormat: 'Ransomfeed JSON (Belgium)', itemCount: items.length, latestItemAt: latest ?? null };
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : String(error) };
    }
  },
  async fetchItems(ctx): Promise<RawFeedPayload[]> {
    return mapRansomfeed(await load(ctx), ctx);
  },
};
