import { z } from 'zod';

import { safeFetch } from '@/lib/security/safe-fetch';
import { safeUrlOrNull } from '@/lib/security/url-guard';
import { truncate } from '@/lib/utils/text';
import type { ConnectionResult, ConnectorContext, FeedConnector, RawFeedPayload } from '@/types';

import { configuredSince, isOnOrAfter, parseExternalDate } from './external-source-utils';

const victimSchema = z.object({
  page: z.object({
    id: z.string().optional().nullable(),
    foundAt: z.string().optional().nullable(),
    detectionDate: z.string().optional().nullable(),
    ingestionDate: z.string().optional().nullable(),
  }).optional().nullable(),
  ransomwareGroup: z.string().optional().nullable(),
  companyName: z.string().optional().nullable(),
  companyAddress: z.string().optional().nullable(),
  companyLink: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  naics: z.string().optional().nullable(),
  industry: z.string().optional().nullable(),
});

const responseSchema = z.object({
  data: z.object({ total: z.number().optional(), hits: z.array(victimSchema) }),
  error: z.unknown().optional().nullable(),
});

type VysionVictim = z.infer<typeof victimSchema>;

export function parseVysion(body: string): VysionVictim[] {
  const parsed = responseSchema.safeParse(JSON.parse(body));
  if (!parsed.success) throw new Error('Unexpected Vysion payload shape');
  return parsed.data.data.hits;
}

function apiKey(): string {
  const key = process.env.VYSION_API_KEY?.trim();
  if (!key) throw new Error('VYSION_API_KEY is required');
  return key;
}

function endpoint(ctx: ConnectorContext): string {
  const base = ctx.feedUrl ?? process.env.VYSION_API_URL ?? 'https://api.vysion.ai/api/v2/victim/search';
  const url = new URL(base);
  url.searchParams.set('country', 'Belgium');
  url.searchParams.set('gte', configuredSince(ctx.config).toISOString().slice(0, 10));
  url.searchParams.set('time_field', 'detectionDate');
  url.searchParams.set('page', '1');
  url.searchParams.set('page_size', String(Math.min(1000, Math.max(1, Number(ctx.config.limit ?? 1000)))));
  return url.toString();
}

async function load(ctx: ConnectorContext): Promise<VysionVictim[]> {
  const response = await safeFetch(endpoint(ctx), {
    headers: { accept: 'application/json', 'x-api-key': apiKey() },
  });
  if (!response.ok) throw new Error(response.error ?? `HTTP ${response.status}`);
  return parseVysion(response.body);
}

export function mapVysion(victims: VysionVictim[], ctx: ConnectorContext): RawFeedPayload[] {
  const since = configuredSince(ctx.config);

  return victims.flatMap((record) => {
    const publishedAt = parseExternalDate(record.page?.detectionDate ?? record.page?.foundAt ?? record.page?.ingestionDate);
    const country = (record.country ?? '').toUpperCase();
    if (!isOnOrAfter(publishedAt, since) || !['BE', 'BELGIUM'].includes(country)) return [];

    const victim = (record.companyName ?? 'Unknown victim').trim();
    const group = (record.ransomwareGroup ?? 'unknown').trim();
    const victimUrl = safeUrlOrNull(record.companyLink);

    const externalId = truncate(record.page?.id ?? `${group}:${victim}:${publishedAt?.toISOString() ?? 'na'}`, 255);

    return [{
      externalId,
      // The darknet page URL and its contents are deliberately never stored.
      url: victimUrl ?? `https://vysion.ai/?claim=${encodeURIComponent(externalId)}`,
      title: `${victim} listed by ${group}`,
      description: truncate(`${group} claims to have compromised ${victim}. Vysion detected the listing; the claim is not independently verified.`, 1200),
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
        country: 'BE',
        activity: record.industry ?? null,
        company_address: record.companyAddress ?? null,
        website: record.companyLink ?? null,
        naics: record.naics ?? null,
        detected_at: publishedAt?.toISOString() ?? null,
        provider_id: record.page?.id ?? null,
      },
    } satisfies RawFeedPayload];
  });
}

export const vysionConnector: FeedConnector = {
  id: 'vysion',
  name: 'Vysion',
  type: 'api',
  async testConnection(ctx): Promise<ConnectionResult> {
    try {
      const items = mapVysion(await load(ctx), ctx);
      const latest = items.map((item) => item.publishedAt).filter((date): date is Date => Boolean(date)).sort((a, b) => b.getTime() - a.getTime())[0];
      return { ok: true, message: 'Connection successful', detectedFormat: 'Vysion ransomware victims JSON (Belgium)', itemCount: items.length, latestItemAt: latest ?? null };
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : String(error) };
    }
  },
  async fetchItems(ctx): Promise<RawFeedPayload[]> {
    return mapVysion(await load(ctx), ctx);
  },
};
