import { SCORE_MAX, SCORE_WEIGHTS } from '@/config/belgium-keywords';
import {
  DEFAULT_RULE_SET,
  countryMatches,
  domainMatches,
  findMatches,
  type FilterRuleSet,
} from '@/lib/feeds/filters/rules';
import type { ScoreReason } from '@/types';

/**
 * Deterministic Belgium relevance score (spec §12).
 *
 * The score is explainable by construction: every rule that fires appends a
 * `ScoreReason`, and the admin UI renders exactly that list. Nothing here is
 * probabilistic, so the same input always yields the same score.
 */

export interface ScoreInput {
  title: string;
  description?: string | null;
  content?: string | null;
  domain?: string | null;
  countryCode?: string | null;
}

export interface ScoreResult {
  score: number;
  reasons: ScoreReason[];
  matchedKeywords: string[];
}

export function scoreBelgiumRelevance(
  input: ScoreInput,
  rules: FilterRuleSet = DEFAULT_RULE_SET,
): ScoreResult {
  const reasons: ScoreReason[] = [];
  const matched = new Set<string>();

  const title = input.title ?? '';
  const body = [input.description ?? '', input.content ?? ''].join(' ');

  if (countryMatches(input.countryCode ?? null, rules.countryCodes)) {
    reasons.push({
      rule: 'countryCode',
      points: SCORE_WEIGHTS.countryCode,
      detail: `Country ${input.countryCode}`,
    });
  }

  if (domainMatches(input.domain ?? null, rules.domainPatterns)) {
    reasons.push({
      rule: 'belgianDomain',
      points: SCORE_WEIGHTS.belgianDomain,
      detail: `Belgian domain ${input.domain}`,
    });
  }

  const countryInTitle = findMatches(title, rules.includeKeywords);
  if (countryInTitle.length > 0) {
    countryInTitle.forEach((k) => matched.add(k));
    reasons.push({
      rule: 'countryInTitle',
      points: SCORE_WEIGHTS.countryInTitle,
      detail: `"${countryInTitle[0]}" in title`,
    });
  } else {
    const countryInBody = findMatches(body, rules.includeKeywords);
    if (countryInBody.length > 0) {
      countryInBody.forEach((k) => matched.add(k));
      reasons.push({
        rule: 'countryInBody',
        points: SCORE_WEIGHTS.countryInBody,
        detail: `"${countryInBody[0]}" in body`,
      });
    }
  }

  const cityInTitle = findMatches(title, rules.locationKeywords);
  if (cityInTitle.length > 0) {
    cityInTitle.forEach((k) => matched.add(k));
    reasons.push({
      rule: 'cityInTitle',
      points: SCORE_WEIGHTS.cityInTitle,
      detail: `Location "${cityInTitle[0]}" in title`,
    });
  } else {
    const cityInBody = findMatches(body, rules.locationKeywords);
    if (cityInBody.length > 0) {
      cityInBody.forEach((k) => matched.add(k));
      reasons.push({
        rule: 'cityInBody',
        points: SCORE_WEIGHTS.cityInBody,
        detail: `Location "${cityInBody[0]}" in body`,
      });
    }
  }

  const orgMatches = findMatches(`${title} ${body}`, rules.organizationKeywords);
  if (orgMatches.length > 0) {
    orgMatches.forEach((k) => matched.add(k));
    reasons.push({
      rule: 'knownOrganisation',
      points: SCORE_WEIGHTS.knownOrganisation,
      detail: `Known organisation "${orgMatches[0]}"`,
    });
  }

  // A foreign-context penalty only applies when there is no hard evidence
  // (country code or .be domain) — those two are stronger than any prose hint.
  const hasHardEvidence = reasons.some(
    (r) => r.rule === 'countryCode' || r.rule === 'belgianDomain',
  );
  if (!hasHardEvidence) {
    const foreign = findMatches(`${title} ${body}`, rules.excludeKeywords);
    if (foreign.length > 0) {
      reasons.push({
        rule: 'foreignContext',
        points: SCORE_WEIGHTS.foreignContext,
        detail: `Foreign context "${foreign[0]}"`,
      });
    }
  }

  const raw = reasons.reduce((sum, reason) => sum + reason.points, 0);
  const score = Math.max(0, Math.min(SCORE_MAX, raw));

  return { score, reasons, matchedKeywords: [...matched] };
}

/**
 * Threshold above which an item is worth a human look. Configurable so a noisy
 * new source can be tightened without a code change.
 */
export function belgiumScoreThreshold(): number {
  const raw = Number(process.env.BELGIUM_SCORE_THRESHOLD);
  return Number.isFinite(raw) && raw >= 0 ? raw : 25;
}

export function isBelgiumCandidate(score: number): boolean {
  return score >= belgiumScoreThreshold();
}
