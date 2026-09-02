import { normalizeTitle } from '@/lib/utils/text';
import type { NormalizedFeedItem, RawFeedItem } from '@/types';

/**
 * Five-level deduplication (spec §13).
 *
 * Levels 1-3 are exact and used to *skip* an insert. Levels 4-5 are fuzzy and
 * only flag `possibleDuplicate` — the final merge is always a human decision.
 */

export type DuplicateLevel =
  | 'source-external-id'
  | 'canonical-url'
  | 'title-hash'
  | 'organisation-window'
  | 'title-similarity';

export interface DuplicateVerdict {
  isDuplicate: boolean;
  possibleDuplicate: boolean;
  level: DuplicateLevel | null;
  duplicateOfId: string | null;
  reason: string | null;
}

export const NOT_DUPLICATE: DuplicateVerdict = {
  isDuplicate: false,
  possibleDuplicate: false,
  level: null,
  duplicateOfId: null,
  reason: null,
};

/** Window used by level 4 — same subject, close in time. */
const TEMPORAL_WINDOW_MS = 3 * 86_400_000;

/**
 * Jaccard threshold above which two headlines are flagged as near-identical.
 * Tuned against cross-outlet pickups of the same event, which typically land
 * between 0.60 and 0.80 once stopwords are removed. It only raises a flag —
 * nothing is discarded on similarity alone.
 */
export const SIMILARITY_THRESHOLD = 0.6;

export interface DedupeCandidate {
  id: string;
  sourceId: string;
  externalId: string;
  canonicalUrl: string;
  contentHash: string;
  normalizedTitle: string;
  publishedAt: Date | null;
  discoveredAt: Date;
}

export function toCandidate(item: RawFeedItem): DedupeCandidate {
  return {
    id: item.id,
    sourceId: item.sourceId,
    externalId: item.externalId,
    canonicalUrl: item.canonicalUrl,
    contentHash: item.contentHash,
    normalizedTitle: item.normalizedTitle,
    publishedAt: item.publishedAt,
    discoveredAt: item.discoveredAt,
  };
}

export function detectDuplicate(
  item: NormalizedFeedItem & { sourceId: string },
  candidates: DedupeCandidate[],
): DuplicateVerdict {
  // Level 1 — same source, same external id.
  const sameExternal = candidates.find(
    (c) => c.sourceId === item.sourceId && c.externalId === item.externalId,
  );
  if (sameExternal) {
    return verdict(true, 'source-external-id', sameExternal.id, 'Same source and external id');
  }

  // Level 2 — same canonical URL, whatever the source.
  const sameUrl = candidates.find((c) => c.canonicalUrl === item.canonicalUrl);
  if (sameUrl) {
    return verdict(true, 'canonical-url', sameUrl.id, 'Identical canonical URL');
  }

  // Level 3 — same normalised-title hash.
  const sameHash = candidates.find((c) => c.contentHash === item.contentHash);
  if (sameHash) {
    return verdict(true, 'title-hash', sameHash.id, 'Identical normalised title hash');
  }

  const itemDate = item.publishedAt ?? new Date();

  // Level 4 — same subject within a short window: two outlets covering one
  // event. The subject is approximated by the distinctive tokens the headlines
  // share (organisation and place names survive; incident vocabulary does not).
  // Flagged, never auto-skipped.
  const subject = distinctiveTokens(item.normalizedTitle);
  if (subject.size > 0) {
    for (const candidate of candidates) {
      const other = (candidate.publishedAt ?? candidate.discoveredAt).getTime();
      if (Math.abs(other - itemDate.getTime()) > TEMPORAL_WINDOW_MS) continue;

      const shared = sharedTokens(subject, distinctiveTokens(candidate.normalizedTitle));
      const similar = titleSimilarity(item.normalizedTitle, candidate.normalizedTitle);
      // Two shared distinctive words are enough on their own; one is only
      // enough when the headlines also overlap substantially.
      if (shared.length >= 2 || (shared.length === 1 && similar >= 0.3)) {
        return verdict(
          false,
          'organisation-window',
          candidate.id,
          `Same subject (${shared.slice(0, 3).join(', ')}) within 3 days`,
          true,
        );
      }
    }
  }

  // Level 5 — headline similarity.
  let best: { id: string; score: number } | null = null;
  for (const candidate of candidates) {
    const score = titleSimilarity(item.normalizedTitle, candidate.normalizedTitle);
    if (score >= SIMILARITY_THRESHOLD && (!best || score > best.score)) {
      best = { id: candidate.id, score };
    }
  }
  if (best) {
    return verdict(
      false,
      'title-similarity',
      best.id,
      `Title similarity ${(best.score * 100).toFixed(0)}%`,
      true,
    );
  }

  return NOT_DUPLICATE;
}

function verdict(
  isDuplicate: boolean,
  level: DuplicateLevel,
  duplicateOfId: string,
  reason: string,
  possible = false,
): DuplicateVerdict {
  return { isDuplicate, possibleDuplicate: possible || isDuplicate, level, duplicateOfId, reason };
}

const STOPWORDS = new Set([
  'the', 'a', 'an', 'of', 'in', 'on', 'at', 'to', 'for', 'and', 'or', 'by', 'with', 'from',
  'de', 'het', 'een', 'van', 'la', 'le', 'les', 'des', 'du', 'et', 'en', 'au', 'aux',
  'after', 'says', 'said', 'new', 'is', 'are', 'was', 'were', 'be', 'has', 'have',
]);

export function tokenize(title: string): string[] {
  return normalizeTitle(title)
    .split(' ')
    .filter((word) => word.length > 2 && !STOPWORDS.has(word));
}

/**
 * Jaccard similarity over content words. Cheap, deterministic and good enough
 * to flag "Company X hit by ransomware" against "Ransomware attack on Company X".
 */
export function titleSimilarity(a: string, b: string): number {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const token of setA) if (setB.has(token)) intersection += 1;
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Vocabulary that describes *what happened* rather than *who it happened to*.
 * Excluding it is what makes the level-4 subject key behave like a crude entity
 * extractor without any model behind it.
 */
const INCIDENT_VOCABULARY = new Set([
  'ransomware', 'attack', 'attacks', 'attacked', 'cyber', 'cyberattack', 'incident',
  'incidents', 'breach', 'breached', 'data', 'leak', 'leaked', 'hack', 'hacked',
  'hackers', 'hit', 'victim', 'victims', 'claim', 'claims', 'claimed', 'listed',
  'lists', 'listing', 'confirms', 'confirmed', 'denies', 'denied', 'reports',
  'reported', 'discloses', 'disclosed', 'warns', 'warning', 'security', 'systems',
  'network', 'networks', 'group', 'gang', 'exposed', 'exposure', 'outage',
  'disruption', 'phishing', 'malware', 'vulnerability', 'patch', 'update',
]);

/**
 * The tokens of a headline that plausibly identify the subject: content words
 * that are neither stopwords nor generic incident vocabulary.
 */
export function distinctiveTokens(normalizedTitle: string): Set<string> {
  return new Set(
    tokenize(normalizedTitle).filter(
      (token) => token.length >= 4 && !INCIDENT_VOCABULARY.has(token),
    ),
  );
}

export function sharedTokens(a: Set<string>, b: Set<string>): string[] {
  const out: string[] = [];
  for (const token of a) if (b.has(token)) out.push(token);
  return out;
}
