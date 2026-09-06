import { z } from 'zod';

import { safeFetch } from '@/lib/security/safe-fetch';
import { truncate } from '@/lib/utils/text';
import type { ConnectionResult, ConnectorContext, FeedConnector, RawFeedPayload } from '@/types';

import { configuredSince, isOnOrAfter, parseExternalDate } from './external-source-utils';

const eventSchema = z.object({
  event_type: z.string().optional().nullable(),
  event_source: z.string().optional().nullable(),
  event_fingerprint: z.string().optional().nullable(),
  time: z.string().optional().nullable(),
  leak: z.object({
    stage: z.string().optional().nullable(),
    type: z.string().optional().nullable(),
    severity: z.string().optional().nullable(),
    dataset: z.object({
      rows: z.number().optional().nullable(),
      files: z.number().optional().nullable(),
      size: z.number().optional().nullable(),
      collections: z.number().optional().nullable(),
      infected: z.boolean().optional().nullable(),
    }).optional().nullable(),
  }).optional().nullable(),
  geoip: z.object({
    country_iso_code: z.string().optional().nullable(),
    country_name: z.string().optional().nullable(),
    region_name: z.string().optional().nullable(),
    city_name: z.string().optional().nullable(),
  }).optional().nullable(),
});

type LeakixEvent = z.infer<typeof eventSchema>;

export function parseLeakix(body: string): LeakixEvent[] {
  const parsed = z.array(eventSchema).safeParse(JSON.parse(body));
  if (!parsed.success) throw new Error('Unexpected LeakIX payload shape');
  return parsed.data;
}

function apiKey(): string {
  const key = process.env.LEAKIX_API_KEY?.trim();
  if (!key) throw new Error('LEAKIX_API_KEY is required');
  return key;
}

function endpoint(ctx: ConnectorContext): string {
  const base = ctx.feedUrl ?? process.env.LEAKIX_API_URL ?? 'https://leakix.net/search';
  const url = new URL(base);
  // LeakIX's public query syntax is server-side, so irrelevant countries never
  // cross the ingestion boundary. Date is checked locally as a second guard.
  url.searchParams.set('q', '+country:Belgium');
  url.searchParams.set('scope', 'leak');
  url.searchParams.set('page', '0');
  return url.toString();
}

async function load(ctx: ConnectorContext): Promise<LeakixEvent[]> {
  const response = await safeFetch(endpoint(ctx), {
    headers: { accept: 'application/json', 'api-key': apiKey() },
  });
  if (!response.ok) throw new Error(response.error ?? `HTTP ${response.status}`);
  return parseLeakix(response.body);
}

export function mapLeakix(events: LeakixEvent[], ctx: ConnectorContext): RawFeedPayload[] {
  const since = configuredSince(ctx.config);

  return events.flatMap((event) => {
    const publishedAt = parseExternalDate(event.time);
    const country = (event.geoip?.country_iso_code ?? '').toUpperCase();
    const countryName = (event.geoip?.country_name ?? '').toLowerCase();
    if (!isOnOrAfter(publishedAt, since) || (country !== 'BE' && countryName !== 'belgium')) return [];

    const source = event.event_source?.trim() || 'unknown detector';
    const severity = event.leak?.severity?.trim() || 'unknown';
    const dataset = event.leak?.dataset;
    const measures = [
      dataset?.rows ? `${dataset.rows} rows` : null,
      dataset?.files ? `${dataset.files} files` : null,
      dataset?.size ? `${dataset.size} bytes` : null,
    ].filter(Boolean).join(', ');

    return [{
      externalId: truncate(event.event_fingerprint ?? `${source}:${event.time ?? 'na'}`, 255),
      // Do not expose the affected host or IP. The platform records the signal,
      // not a ready-made target list.
      url: `https://leakix.net/search?scope=leak&q=%2Bcountry%3ABelgium&event=${encodeURIComponent(event.event_fingerprint ?? `${source}:${event.time ?? 'na'}`)}`,
      title: `Belgian exposure signal: ${source}`,
      description: truncate(`LeakIX detected a ${severity}-severity exposure in Belgium${measures ? ` (${measures})` : ''}. This is a technical signal, not proof of an attack.`, 1200),
      content: null,
      author: 'LeakIX',
      publishedAt,
      imageUrl: null,
      language: 'en',
      countryCode: 'BE',
      suggestedIncidentType: null,
      raw: {
        stream: 'alerts',
        event_fingerprint: event.event_fingerprint ?? null,
        detector: source,
        severity,
        stage: event.leak?.stage ?? null,
        leak_type: event.leak?.type ?? null,
        dataset_rows: dataset?.rows ?? null,
        dataset_files: dataset?.files ?? null,
        dataset_size: dataset?.size ?? null,
        dataset_collections: dataset?.collections ?? null,
        infected: dataset?.infected ?? null,
        country: 'BE',
        region: event.geoip?.region_name ?? null,
        city: event.geoip?.city_name ?? null,
        detected_at: event.time ?? null,
      },
    } satisfies RawFeedPayload];
  });
}

export const leakixConnector: FeedConnector = {
  id: 'leakix',
  name: 'LeakIX',
  type: 'api',
  async testConnection(ctx): Promise<ConnectionResult> {
    try {
      const items = mapLeakix(await load(ctx), ctx);
      const latest = items.map((item) => item.publishedAt).filter((date): date is Date => Boolean(date)).sort((a, b) => b.getTime() - a.getTime())[0];
      return { ok: true, message: 'Connection successful', detectedFormat: 'LeakIX l9event JSON (Belgium)', itemCount: items.length, latestItemAt: latest ?? null };
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : String(error) };
    }
  },
  async fetchItems(ctx): Promise<RawFeedPayload[]> {
    return mapLeakix(await load(ctx), ctx);
  },
};
