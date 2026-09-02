import {
  BELGIAN_DOMAIN_PATTERNS,
  BELGIUM_COUNTRY_CODES,
  CITY_KEYWORDS,
  COUNTRY_KEYWORDS,
  FOREIGN_CONTEXT_KEYWORDS,
  INSTITUTION_KEYWORDS,
  REGION_KEYWORDS,
} from '@/config/belgium-keywords';

/**
 * The deterministic rules engine behind the Belgium filter (spec §10).
 *
 * A `FilterRuleSet` is data, not code: it can be built from the config file, an
 * admin form or a database row without changing this module.
 */
export interface FilterRuleSet {
  includeKeywords: string[];
  excludeKeywords: string[];
  countryCodes: string[];
  domainPatterns: string[];
  locationKeywords: string[];
  organizationKeywords: string[];
}

export const DEFAULT_RULE_SET: FilterRuleSet = {
  includeKeywords: [...COUNTRY_KEYWORDS],
  excludeKeywords: [...FOREIGN_CONTEXT_KEYWORDS],
  countryCodes: [...BELGIUM_COUNTRY_CODES],
  domainPatterns: [...BELGIAN_DOMAIN_PATTERNS],
  locationKeywords: [...CITY_KEYWORDS, ...REGION_KEYWORDS],
  organizationKeywords: [...INSTITUTION_KEYWORDS],
};

/** Diacritic-insensitive, case-insensitive haystack used for matching. */
export function foldForMatching(input: string): string {
  return input
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

/**
 * Word-boundary match. Guards against "commune" matching inside "communement"
 * and against a two-letter token matching mid-word.
 */
export function matchesKeyword(haystack: string, keyword: string): boolean {
  const needle = foldForMatching(keyword);
  if (needle.length === 0) return false;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    const before = index === 0 ? '' : haystack[index - 1] ?? '';
    const after = haystack[index + needle.length] ?? '';
    if (!isWordChar(before) && !isWordChar(after)) return true;
    index = haystack.indexOf(needle, index + 1);
  }
  return false;
}

function isWordChar(char: string): boolean {
  return /[a-z0-9]/.test(char);
}

export function findMatches(haystack: string, keywords: readonly string[]): string[] {
  const folded = foldForMatching(haystack);
  return keywords.filter((keyword) => matchesKeyword(folded, keyword));
}

export function domainMatches(domain: string | null, patterns: readonly string[]): boolean {
  if (!domain) return false;
  const lower = domain.toLowerCase();
  return patterns.some((pattern) => lower.endsWith(pattern.toLowerCase()));
}

export function countryMatches(code: string | null, codes: readonly string[]): boolean {
  if (!code) return false;
  return codes.some((c) => c.toUpperCase() === code.toUpperCase());
}
