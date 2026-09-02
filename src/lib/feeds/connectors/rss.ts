import { safeFetch } from '@/lib/security/safe-fetch';
import { parseFeed } from '@/lib/feeds/normalize/rss';
import type { ConnectionResult, ConnectorContext, FeedConnector, RawFeedPayload } from '@/types';

/**
 * Generic RSS / Atom connector (spec §9-A, §9-B, §9-C, §9-E).
 *
 * One implementation serves every RSS source — CCB News, CCB Advisories,
 * Safeonweb and any press feed added later from the admin. The source row
 * carries the URL, the language and the trust level, so adding an outlet never
 * requires touching this file.
 */
export const rssConnector: FeedConnector = {
  id: 'rss',
  name: 'RSS / Atom',
  type: 'rss',

  async testConnection(ctx: ConnectorContext): Promise<ConnectionResult> {
    if (!ctx.feedUrl) return { ok: false, message: 'No feed URL configured' };

    const response = await safeFetch(ctx.feedUrl);
    if (!response.ok) {
      return {
        ok: false,
        message: response.error ?? `HTTP ${response.status}`,
        httpStatus: response.status,
      };
    }

    try {
      const feed = parseFeed(response.body, ctx.feedUrl);
      const dates = feed.items
        .map((i) => i.publishedAt)
        .filter((d): d is Date => d instanceof Date)
        .sort((a, b) => b.getTime() - a.getTime());
      return {
        ok: true,
        message: 'Connection successful',
        detectedFormat: feed.format,
        itemCount: feed.items.length,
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
    if (!ctx.feedUrl) throw new Error('No feed URL configured');

    const response = await safeFetch(ctx.feedUrl);
    if (!response.ok) throw new Error(response.error ?? `HTTP ${response.status}`);

    const feed = parseFeed(response.body, ctx.feedUrl);
    const language = typeof ctx.config.language === 'string' ? ctx.config.language : null;
    // A source's home country is metadata about the publisher, not proof that
    // every article concerns that country. Only an explicit per-item override
    // may become RawFeedItem.countryCode and trigger the +50 scoring rule.
    const countryCode =
      typeof ctx.config.itemCountryCode === 'string' ? ctx.config.itemCountryCode : null;

    return feed.items.map((item) => ({
      ...item,
      language: item.language ?? language,
      countryCode: item.countryCode ?? countryCode,
    }));
  },
};
