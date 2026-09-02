import { XMLParser } from 'fast-xml-parser';

import { decodeEntities, stripHtml, truncate } from '@/lib/utils/text';
import { safeUrlOrNull } from '@/lib/security/url-guard';
import type { RawFeedPayload } from '@/types';

/**
 * RSS 2.0 / Atom parsing.
 *
 * fast-xml-parser is a pure data parser — it never evaluates entities or
 * executes anything — which is exactly what spec §43 asks for. Every text field
 * that reaches the database goes through `stripHtml` first, so no feed markup
 * is ever stored or rendered.
 */

export type FeedFormat = 'RSS 2.0' | 'Atom 1.0' | 'RDF' | 'unknown';

// Entity expansion is left to our own decoder: fast-xml-parser caps expansions
// at 1000 per document as a billion-laughs guard, and feeds such as Safeonweb
// legitimately exceed that because their descriptions are escaped HTML blobs.
// Decoding downstream keeps the guard's intent (we never expand recursively)
// without rejecting valid feeds.
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
  parseTagValue: false,
  processEntities: false,
  htmlEntities: false,
});

interface ParsedFeed {
  format: FeedFormat;
  title: string | null;
  items: RawFeedPayload[];
}

export function parseFeed(xml: string, feedUrl: string): ParsedFeed {
  let doc: Record<string, unknown>;
  try {
    doc = parser.parse(xml) as Record<string, unknown>;
  } catch (error) {
    throw new Error(`XML parse error: ${error instanceof Error ? error.message : String(error)}`);
  }

  const rss = asRecord(doc.rss);
  if (rss) {
    const channel = asRecord(rss.channel);
    return {
      format: 'RSS 2.0',
      title: text(channel?.title),
      items: toArray(channel?.item).map((item) => mapRssItem(asRecord(item) ?? {}, feedUrl)),
    };
  }

  const feed = asRecord(doc.feed);
  if (feed) {
    return {
      format: 'Atom 1.0',
      title: text(feed.title),
      items: toArray(feed.entry).map((entry) => mapAtomEntry(asRecord(entry) ?? {}, feedUrl)),
    };
  }

  const rdf = asRecord(doc['rdf:RDF']);
  if (rdf) {
    return {
      format: 'RDF',
      title: text(asRecord(rdf.channel)?.title),
      items: toArray(rdf.item).map((item) => mapRssItem(asRecord(item) ?? {}, feedUrl)),
    };
  }

  throw new Error('Unrecognised feed: no <rss>, <feed> or <rdf:RDF> root element');
}

function mapRssItem(item: Record<string, unknown>, feedUrl: string): RawFeedPayload {
  const link = text(item.link) ?? text(asRecord(item.link)?.['@_href']) ?? '';
  const guidRecord = asRecord(item.guid);
  const guid = text(item.guid) ?? text(guidRecord?.['#text']) ?? link;
  const description = stripHtml(text(item.description) ?? '');
  const content = stripHtml(text(item['content:encoded']) ?? '');

  return {
    externalId: truncate(guid || link || text(item.title) || 'unknown', 255),
    url: link || feedUrl,
    title: stripHtml(text(item.title) ?? '(untitled)') || '(untitled)',
    description: description || null,
    content: content || null,
    author: text(item['dc:creator']) ?? text(item.author) ?? null,
    publishedAt: parseDate(text(item.pubDate) ?? text(item['dc:date'])),
    imageUrl: extractImage(item),
    language: null,
    countryCode: null,
    raw: sanitizeRaw(item),
  };
}

function mapAtomEntry(entry: Record<string, unknown>, feedUrl: string): RawFeedPayload {
  const links = toArray(entry.link)
    .map((l) => asRecord(l))
    .filter((l): l is Record<string, unknown> => Boolean(l));
  const alternate =
    links.find((l) => l['@_rel'] === 'alternate' || l['@_rel'] === undefined) ?? links[0];
  const link = text(alternate?.['@_href']) ?? '';

  return {
    externalId: truncate((text(entry.id) ?? link) || 'unknown', 255),
    url: link || feedUrl,
    title: stripHtml(text(entry.title) ?? text(asRecord(entry.title)?.['#text']) ?? '(untitled)') || '(untitled)',
    description: stripHtml(text(entry.summary) ?? text(asRecord(entry.summary)?.['#text']) ?? '') || null,
    content: stripHtml(text(entry.content) ?? text(asRecord(entry.content)?.['#text']) ?? '') || null,
    author: text(asRecord(entry.author)?.name) ?? null,
    publishedAt: parseDate(text(entry.published) ?? text(entry.updated)),
    imageUrl: null,
    language: null,
    countryCode: null,
    raw: sanitizeRaw(entry),
  };
}

/** Pulls an image from enclosure / media:content / media:thumbnail, if safe. */
function extractImage(item: Record<string, unknown>): string | null {
  const candidates = [
    asRecord(item.enclosure)?.['@_url'],
    asRecord(item['media:content'])?.['@_url'],
    asRecord(item['media:thumbnail'])?.['@_url'],
    asRecord(toArray(item['media:content'])[0])?.['@_url'],
  ];
  for (const candidate of candidates) {
    const value = text(candidate);
    if (!value) continue;
    const safe = safeUrlOrNull(value);
    if (safe) return safe;
  }
  return null;
}

export function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const cleaned = value.trim();
  const direct = new Date(cleaned);
  if (!Number.isNaN(direct.getTime())) return direct;
  // Two-digit years appear in some Drupal feeds ("Tue, 01 Sep 26 17:13:22 +0200").
  const twoDigit = cleaned.replace(/(\d{2}\s+\w{3}\s+)(\d{2})(\s)/, (_m, a: string, y: string, z: string) => `${a}20${y}${z}`);
  const retry = new Date(twoDigit);
  return Number.isNaN(retry.getTime()) ? null : retry;
}

/**
 * Keeps only scalar leaves from the original payload. Nested XML objects are
 * dropped so `rawPayload` stays small and free of parser artefacts.
 */
function sanitizeRaw(item: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(item)) {
    if (typeof value === 'string') out[key] = truncate(value, 2000);
    else if (typeof value === 'number' || typeof value === 'boolean') out[key] = value;
  }
  return out;
}

/* --------------------------- small XML helpers --------------------------- */

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function toArray(value: unknown): unknown[] {
  if (value === null || value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function text(value: unknown): string | null {
  if (typeof value === 'string') return decodeEntities(value).trim() || null;
  if (typeof value === 'number') return String(value);
  const record = asRecord(value);
  if (record && typeof record['#text'] === 'string') {
    return decodeEntities(record['#text']).trim() || null;
  }
  return null;
}
