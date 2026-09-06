import { DEFAULT_RULE_SET, countryMatches, domainMatches, findMatches } from '@/lib/feeds/filters/rules';

export const DEFAULT_SINCE = '2025-01-01';

export function configuredSince(config: Record<string, unknown>): Date {
  const value = typeof config.since === 'string' ? config.since : DEFAULT_SINCE;
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? new Date(`${DEFAULT_SINCE}T00:00:00Z`) : parsed;
}

export function parseExternalDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
    ? `${value.replace(' ', 'T')}Z`
    : value;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isOnOrAfter(date: Date | null, since: Date): boolean {
  return date !== null && date.getTime() >= since.getTime();
}

/**
 * Strict source-side Belgium gate for global catalogues.
 *
 * The normal ingestion scorer still runs afterwards. This first gate prevents
 * global HIBP, RSS or MISP records from being stamped BE merely because the
 * publisher is European. A literal Belgian country/location/organisation or a
 * Belgian target domain is required, and foreign-context phrases veto soft
 * textual matches.
 */
export function hasExplicitBelgiumEvidence(input: {
  title: string;
  description?: string | null;
  content?: string | null;
  domain?: string | null;
  countryCode?: string | null;
}): boolean {
  const hardEvidence =
    countryMatches(input.countryCode ?? null, DEFAULT_RULE_SET.countryCodes) ||
    domainMatches(input.domain ?? null, DEFAULT_RULE_SET.domainPatterns);
  if (hardEvidence) return true;

  const text = [input.title, input.description ?? '', input.content ?? ''].join(' ');
  if (findMatches(text, DEFAULT_RULE_SET.excludeKeywords).length > 0) return false;

  return (
    findMatches(text, DEFAULT_RULE_SET.includeKeywords).length > 0 ||
    findMatches(text, DEFAULT_RULE_SET.locationKeywords).length > 0 ||
    findMatches(text, DEFAULT_RULE_SET.organizationKeywords).length > 0
  );
}
