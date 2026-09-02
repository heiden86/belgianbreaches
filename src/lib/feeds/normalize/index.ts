import { canonicalizeUrl, extractDomain, safeUrlOrNull } from '@/lib/security/url-guard';
import { sha256 } from '@/lib/utils/hash';
import { normalizeTitle, stripHtml, truncate } from '@/lib/utils/text';
import type { NormalizedFeedItem, RawFeedPayload } from '@/types';

export { parseFeed, parseDate } from './rss';

/**
 * Turns a connector payload into the canonical shape stored in the inbox:
 * sanitised text, a canonical URL, a domain, a normalised title and a content
 * hash. Everything downstream (scoring, dedupe, UI) works on this shape only.
 */
export function normalizeItem(payload: RawFeedPayload): NormalizedFeedItem | null {
  const url = safeUrlOrNull(payload.url);
  if (!url) return null;

  const title = truncate(stripHtml(payload.title) || '(untitled)', 300);
  const description = payload.description ? truncate(stripHtml(payload.description), 1200) : null;
  const content = payload.content ? truncate(stripHtml(payload.content), 6000) : null;
  const canonicalUrl = canonicalizeUrl(url);
  const normalizedTitle = normalizeTitle(title);

  return {
    ...payload,
    url,
    title,
    description,
    content,
    canonicalUrl,
    domain: extractDomain(url),
    normalizedTitle,
    // Level 3 of the deduplicator is deliberately source-agnostic: an exact
    // normalised headline must collapse even when two outlets publish it.
    contentHash: sha256(normalizedTitle),
    imageUrl: payload.imageUrl ? safeUrlOrNull(payload.imageUrl) : null,
    author: payload.author ? truncate(stripHtml(payload.author), 160) : null,
  };
}

export function normalizeAll(payloads: RawFeedPayload[]): NormalizedFeedItem[] {
  const out: NormalizedFeedItem[] = [];
  for (const payload of payloads) {
    const normalized = normalizeItem(payload);
    if (normalized) out.push(normalized);
  }
  return out;
}
