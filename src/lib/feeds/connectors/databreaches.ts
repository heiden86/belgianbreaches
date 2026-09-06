import { safeFetch } from '@/lib/security/safe-fetch';
import { parseFeed } from '@/lib/feeds/normalize/rss';
import { extractDomain } from '@/lib/security/url-guard';
import type { ConnectionResult, ConnectorContext, FeedConnector, RawFeedPayload } from '@/types';

import { configuredSince, hasExplicitBelgiumEvidence, isOnOrAfter } from './external-source-utils';

async function load(ctx: ConnectorContext) {
  if (!ctx.feedUrl) throw new Error('No DataBreaches feed URL configured');
  const response = await safeFetch(ctx.feedUrl);
  if (!response.ok) throw new Error(response.error ?? `HTTP ${response.status}`);
  return parseFeed(response.body, ctx.feedUrl);
}

export function filterDataBreaches(items: RawFeedPayload[], ctx: ConnectorContext): RawFeedPayload[] {
  const since = configuredSince(ctx.config);
  return items
    .filter((item) => isOnOrAfter(item.publishedAt ?? null, since))
    .filter((item) => hasExplicitBelgiumEvidence({
      title: item.title,
      description: item.description,
      content: item.content,
      // This is the article URL (the publisher), so only textual evidence is
      // accepted here; databreaches.net itself is not a Belgian target.
      domain: extractDomain(item.url)?.endsWith('databreaches.net') ? null : extractDomain(item.url),
    }))
    .map((item) => ({ ...item, countryCode: 'BE', language: item.language ?? 'en' }));
}

export const dataBreachesConnector: FeedConnector = {
  id: 'databreaches',
  name: 'DataBreaches.net',
  type: 'rss',
  async testConnection(ctx): Promise<ConnectionResult> {
    try {
      const feed = await load(ctx);
      const items = filterDataBreaches(feed.items, ctx);
      const latest = items.map((item) => item.publishedAt).filter((date): date is Date => Boolean(date)).sort((a, b) => b.getTime() - a.getTime())[0];
      return { ok: true, message: 'Connection successful', detectedFormat: `${feed.format} (Belgium-filtered)`, itemCount: items.length, latestItemAt: latest ?? null };
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : String(error) };
    }
  },
  async fetchItems(ctx): Promise<RawFeedPayload[]> {
    const feed = await load(ctx);
    return filterDataBreaches(feed.items, ctx);
  },
};
