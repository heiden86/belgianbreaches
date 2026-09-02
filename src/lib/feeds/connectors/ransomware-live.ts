import { z } from 'zod';

import { safeFetch } from '@/lib/security/safe-fetch';
import { stripHtml, truncate } from '@/lib/utils/text';
import { safeUrlOrNull } from '@/lib/security/url-guard';
import type { ConnectionResult, ConnectorContext, FeedConnector, RawFeedPayload } from '@/types';

/**
 * ransomware.live connector (spec §9-D).
 *
 * Editorial rules baked into this connector:
 *  - only victims whose country is explicitly BE are collected;
 *  - every item is a CLAIM. The ingest pipeline stamps CLAIMED, never CONFIRMED;
 *  - `post_url` points at a leak site. It is deliberately dropped: the platform
 *    never links to stolen data (spec §27, §44). We keep the group name, the
 *    victim, the sector and the dates only.
 *
 * The base URL and the credential are environment-driven, so the connector
 * survives the provider changing host or auth scheme.
 */

const victimSchema = z.object({
  post_title: z.string().optional().nullable(),
  victim: z.string().optional().nullable(),
  group_name: z.string().optional().nullable(),
  group: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  activity: z.string().optional().nullable(),
  sector: z.string().optional().nullable(),
  website: z.string().optional().nullable(),
  domain: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  discovered: z.string().optional().nullable(),
  published: z.string().optional().nullable(),
  attackdate: z.string().optional().nullable(),
  data_size: z.union([z.string(), z.number()]).optional().nullable(),
  ransom: z.union([z.string(), z.number()]).optional().nullable(),
});

type Victim = z.infer<typeof victimSchema>;

const responseSchema = z.union([
  z.array(victimSchema),
  z.object({ victims: z.array(victimSchema) }),
  z.object({ data: z.array(victimSchema) }),
]);

function baseUrl(ctx: ConnectorContext): string {
  const configured = ctx.feedUrl ?? process.env.RANSOMWARE_API_URL ?? 'https://api.ransomware.live/v2';
  return configured.replace(/\/+$/, '');
}

function countryCode(ctx: ConnectorContext): string {
  const value = ctx.config.countryCode;
  return typeof value === 'string' && value.length === 2 ? value.toUpperCase() : 'BE';
}

function endpoint(ctx: ConnectorContext): string {
  return `${baseUrl(ctx)}/countryvictims/${countryCode(ctx)}`;
}

function authHeaders(): Record<string, string> {
  const token = process.env.RANSOMWARE_API_TOKEN?.trim();
  if (!token) return {};
  // The provider currently expects X-API-KEY; a bearer token is sent alongside
  // so a change of scheme does not require a redeploy.
  return { 'x-api-key': token, authorization: `Bearer ${token}` };
}

function parseVictims(body: string): Victim[] {
  const json: unknown = JSON.parse(body);
  const parsed = responseSchema.safeParse(json);
  if (!parsed.success) throw new Error('Unexpected ransomware.live payload shape');
  if (Array.isArray(parsed.data)) return parsed.data;
  if ('victims' in parsed.data) return parsed.data.victims;
  return parsed.data.data;
}

function toDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value.includes('T') ? value : value.replace(' ', 'T') + 'Z');
  return Number.isNaN(date.getTime()) ? null : date;
}

export const ransomwareLiveConnector: FeedConnector = {
  id: 'ransomware-live',
  name: 'ransomware.live',
  type: 'api',

  async testConnection(ctx: ConnectorContext): Promise<ConnectionResult> {
    const url = endpoint(ctx);
    const response = await safeFetch(url, { headers: authHeaders() });
    if (!response.ok) {
      return {
        ok: false,
        message: response.error ?? `HTTP ${response.status}`,
        httpStatus: response.status,
      };
    }
    try {
      const victims = parseVictims(response.body);
      const dates = victims
        .map((v) => toDate(v.discovered ?? v.published))
        .filter((d): d is Date => d instanceof Date)
        .sort((a, b) => b.getTime() - a.getTime());
      return {
        ok: true,
        message: 'Connection successful',
        detectedFormat: `JSON API (${countryCode(ctx)} victims)`,
        itemCount: victims.length,
        latestItemAt: dates[0] ?? null,
        httpStatus: response.status,
      };
    } catch (error) {
      return {
        ok: false,
        message: error instanceof Error ? error.message : String(error),
        httpStatus: response.status,
      };
    }
  },

  async fetchItems(ctx: ConnectorContext): Promise<RawFeedPayload[]> {
    const country = countryCode(ctx);
    const response = await safeFetch(endpoint(ctx), { headers: authHeaders() });
    if (!response.ok) throw new Error(response.error ?? `HTTP ${response.status}`);

    const victims = parseVictims(response.body);

    return victims
      .filter((victim) => (victim.country ?? '').toUpperCase() === country)
      .map((victim) => {
        const name = (victim.post_title ?? victim.victim ?? victim.website ?? 'Unknown victim').trim();
        const group = (victim.group_name ?? victim.group ?? 'unknown').trim();
        const discovered = toDate(victim.discovered);
        const published = toDate(victim.published) ?? discovered;
        const site = victim.website ?? victim.domain ?? null;
        const victimUrl = site ? safeUrlOrNull(site.startsWith('http') ? site : `https://${site}`) : null;

        return {
          // Stable across polls: the provider has no numeric id on this endpoint.
          externalId: truncate(`${group}:${name}:${published?.toISOString().slice(0, 10) ?? 'na'}`, 255),
          // We link to the victim's own site, never to the leak-site post.
          url: victimUrl ?? 'https://www.ransomware.live/',
          title: `${name} listed by ${group}`,
          description: truncate(
            stripHtml(victim.description ?? '') ||
              `${group} claims to have compromised ${name}. Claim not independently verified.`,
            1200,
          ),
          content: null,
          author: group,
          publishedAt: published,
          imageUrl: null,
          language: 'en',
          countryCode: country,
          suggestedIncidentType: 'RANSOMWARE' as const,
          raw: {
            group_name: group,
            victim: name,
            country: victim.country ?? null,
            activity: victim.activity ?? victim.sector ?? null,
            website: site,
            discovered: victim.discovered ?? null,
            published: victim.published ?? null,
            attackdate: victim.attackdate ?? null,
            data_size: victim.data_size ?? null,
            // post_url intentionally omitted — see the module header.
          },
        } satisfies RawFeedPayload;
      });
  },
};
