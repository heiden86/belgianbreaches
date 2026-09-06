import { z } from 'zod';

import { safeFetch } from '@/lib/security/safe-fetch';
import { stripHtml, truncate } from '@/lib/utils/text';
import type { ConnectionResult, ConnectorContext, FeedConnector, RawFeedPayload } from '@/types';

import { configuredSince, hasExplicitBelgiumEvidence, isOnOrAfter, parseExternalDate } from './external-source-utils';

const breachSchema = z.object({
  Name: z.string(),
  Title: z.string(),
  Domain: z.string().optional().nullable(),
  BreachDate: z.string(),
  AddedDate: z.string().optional().nullable(),
  ModifiedDate: z.string().optional().nullable(),
  PwnCount: z.number().optional().nullable(),
  Description: z.string().optional().nullable(),
  DisclosureUrl: z.string().optional().nullable(),
  DataClasses: z.array(z.string()).optional().default([]),
  IsVerified: z.boolean().optional().nullable(),
  IsFabricated: z.boolean().optional().nullable(),
  IsSensitive: z.boolean().optional().nullable(),
  IsRetired: z.boolean().optional().nullable(),
});

type HibpBreach = z.infer<typeof breachSchema>;

export function parseHibp(body: string): HibpBreach[] {
  const parsed = z.array(breachSchema).safeParse(JSON.parse(body));
  if (!parsed.success) throw new Error('Unexpected Have I Been Pwned payload shape');
  return parsed.data;
}

function endpoint(ctx: ConnectorContext): string {
  return ctx.feedUrl ?? process.env.HIBP_API_URL ?? 'https://haveibeenpwned.com/api/v3/breaches';
}

async function load(ctx: ConnectorContext): Promise<HibpBreach[]> {
  const response = await safeFetch(endpoint(ctx), {
    headers: { accept: 'application/json' },
    userAgent: process.env.HIBP_USER_AGENT ?? 'BelgianBreaches/1.0 (+https://belgianbreaches.be/methodology)',
  });
  if (!response.ok) throw new Error(response.error ?? `HTTP ${response.status}`);
  return parseHibp(response.body);
}

export function mapHibp(breaches: HibpBreach[], ctx: ConnectorContext): RawFeedPayload[] {
  const since = configuredSince(ctx.config);

  return breaches.flatMap((breach) => {
    const publishedAt = parseExternalDate(breach.BreachDate);
    const domain = breach.Domain?.trim().toLowerCase() || null;
    const description = stripHtml(breach.Description ?? '');
    if (!isOnOrAfter(publishedAt, since)) return [];
    if (!hasExplicitBelgiumEvidence({ title: breach.Title, description, domain })) return [];

    return [{
      externalId: truncate(breach.Name, 255),
      // The query component keeps canonical URLs distinct after fragments are
      // removed by the global deduplicator.
      url: `https://haveibeenpwned.com/PwnedWebsites?breach=${encodeURIComponent(breach.Name)}#${encodeURIComponent(breach.Name)}`,
      title: `${breach.Title} data breach`,
      description: truncate(description || `Have I Been Pwned recorded a breach affecting ${breach.Title}.`, 1200),
      content: null,
      author: 'Have I Been Pwned',
      publishedAt,
      imageUrl: null,
      language: 'en',
      countryCode: 'BE',
      suggestedIncidentType: 'DATA_BREACH',
      raw: {
        breach_name: breach.Name,
        victim: breach.Title,
        domain,
        breach_date: breach.BreachDate,
        added_date: breach.AddedDate ?? null,
        modified_date: breach.ModifiedDate ?? null,
        affected_accounts: breach.PwnCount ?? null,
        data_classes: breach.DataClasses,
        verified: breach.IsVerified ?? null,
        fabricated: breach.IsFabricated ?? null,
        sensitive: breach.IsSensitive ?? null,
        retired: breach.IsRetired ?? null,
        disclosure_url: breach.DisclosureUrl ?? null,
      },
    } satisfies RawFeedPayload];
  });
}

export const hibpConnector: FeedConnector = {
  id: 'hibp',
  name: 'Have I Been Pwned',
  type: 'api',
  async testConnection(ctx): Promise<ConnectionResult> {
    try {
      const items = mapHibp(await load(ctx), ctx);
      const latest = items.map((item) => item.publishedAt).filter((date): date is Date => Boolean(date)).sort((a, b) => b.getTime() - a.getTime())[0];
      return { ok: true, message: 'Connection successful', detectedFormat: 'HIBP breach catalogue (Belgium-filtered)', itemCount: items.length, latestItemAt: latest ?? null };
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : String(error) };
    }
  },
  async fetchItems(ctx): Promise<RawFeedPayload[]> {
    return mapHibp(await load(ctx), ctx);
  },
};
