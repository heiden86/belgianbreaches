import type { IncidentType, TrustLevel } from './enums';

/** What a connector returns before normalisation. */
export interface RawFeedPayload {
  externalId: string;
  url: string;
  title: string;
  description?: string | null;
  content?: string | null;
  author?: string | null;
  publishedAt?: Date | null;
  imageUrl?: string | null;
  language?: string | null;
  countryCode?: string | null;
  /** Type hinted by the source itself (ransomware.live implies RANSOMWARE). */
  suggestedIncidentType?: IncidentType | null;
  raw: Record<string, unknown>;
}

/** A payload after sanitising, canonicalising and hashing. */
export interface NormalizedFeedItem extends RawFeedPayload {
  canonicalUrl: string;
  domain: string | null;
  normalizedTitle: string;
  contentHash: string;
}

export interface ConnectionResult {
  ok: boolean;
  message: string;
  detectedFormat?: string;
  itemCount?: number;
  latestItemAt?: Date | null;
  httpStatus?: number;
}

/** Runtime context handed to a connector (spec §8). */
export interface ConnectorContext {
  sourceId: string;
  feedUrl: string | null;
  config: Record<string, unknown>;
  trustLevel: TrustLevel;
}

export interface FeedConnector {
  id: string;
  name: string;
  type: 'rss' | 'api' | 'json' | 'manual';
  testConnection(ctx: ConnectorContext): Promise<ConnectionResult>;
  fetchItems(ctx: ConnectorContext): Promise<RawFeedPayload[]>;
}
