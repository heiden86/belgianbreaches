import type { ConnectionResult, ConnectorContext, FeedConnector, RawFeedPayload } from '@/types';

import { apdConnector } from './apd';
import { circlMispConnector } from './circl-misp';
import { dataBreachesConnector } from './databreaches';
import { hibpConnector } from './hibp';
import { leakixConnector } from './leakix';
import { ransomfeedConnector } from './ransomfeed';
import { ransomwareLiveConnector } from './ransomware-live';
import { rssConnector } from './rss';
import { vysionConnector } from './vysion';

/**
 * Connector registry (spec §8).
 *
 * Sources reference a connector by key. A missing key degrades that one source
 * only — the ingest loop catches it and keeps going, so a broken connector can
 * never take the pipeline down.
 */

/** Placeholder for editor-entered content; it never polls anything. */
export const manualConnector: FeedConnector = {
  id: 'manual',
  name: 'Manual entry',
  type: 'manual',
  async testConnection(): Promise<ConnectionResult> {
    return { ok: true, message: 'Manual source — nothing to test', itemCount: 0 };
  },
  async fetchItems(): Promise<RawFeedPayload[]> {
    return [];
  },
};

const REGISTRY = new Map<string, FeedConnector>([
  [rssConnector.id, rssConnector],
  [ransomwareLiveConnector.id, ransomwareLiveConnector],
  [ransomfeedConnector.id, ransomfeedConnector],
  [hibpConnector.id, hibpConnector],
  [dataBreachesConnector.id, dataBreachesConnector],
  [leakixConnector.id, leakixConnector],
  [vysionConnector.id, vysionConnector],
  [circlMispConnector.id, circlMispConnector],
  [apdConnector.id, apdConnector],
  [manualConnector.id, manualConnector],
]);

export function getConnector(key: string): FeedConnector | null {
  return REGISTRY.get(key) ?? null;
}

export function listConnectors(): FeedConnector[] {
  return [...REGISTRY.values()];
}

export function buildContext(source: {
  id: string;
  feedUrl: string | null;
  config: Record<string, unknown> | null;
  trustLevel: ConnectorContext['trustLevel'];
  language: string | null;
  country: string | null;
}): ConnectorContext {
  return {
    sourceId: source.id,
    feedUrl: source.feedUrl,
    trustLevel: source.trustLevel,
    config: {
      ...(source.config ?? {}),
      language: source.language,
      country: source.country,
    },
  };
}

export {
  apdConnector,
  circlMispConnector,
  dataBreachesConnector,
  hibpConnector,
  leakixConnector,
  ransomfeedConnector,
  ransomwareLiveConnector,
  rssConnector,
  vysionConnector,
};
