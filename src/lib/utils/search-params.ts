import { periodStart, type IncidentFilters, type PeriodKey, isPeriodKey } from '@/lib/db/filters';
import {
  INCIDENT_TYPES,
  SEVERITIES,
  VERIFICATION_STATUSES,
  type IncidentType,
  type Severity,
  type VerificationStatus,
} from '@/types';

/**
 * Turns the incident listing query string into typed, validated filters.
 * Unknown values are dropped rather than passed through to SQL.
 */

export type RawSearchParams = Record<string, string | string[] | undefined>;

function first(params: RawSearchParams, key: string): string | undefined {
  const value = params[key];
  if (Array.isArray(value)) return value[0];
  return value;
}

function matchEnum<T extends string>(value: string | undefined, allowed: readonly T[]): T | undefined {
  if (!value) return undefined;
  const upper = value.toUpperCase();
  return allowed.find((item) => item === upper);
}

export function parseIncidentFilters(params: RawSearchParams): {
  filters: IncidentFilters;
  page: number;
  period: PeriodKey | undefined;
} {
  const periodRaw = first(params, 'period');
  const period = isPeriodKey(periodRaw) ? periodRaw : undefined;

  const type = matchEnum<IncidentType>(first(params, 'type'), INCIDENT_TYPES);
  const status = matchEnum<VerificationStatus>(first(params, 'status'), VERIFICATION_STATUSES);
  const severity = matchEnum<Severity>(first(params, 'severity'), SEVERITIES);

  const filters: IncidentFilters = {
    status: 'PUBLISHED',
    ...(type ? { types: [type] } : {}),
    ...(status ? { verificationStatuses: [status] } : {}),
    ...(severity ? { severities: [severity] } : {}),
  };

  const actor = first(params, 'actor');
  if (actor) filters.threatActorSlug = actor;

  const organisation = first(params, 'organisation');
  if (organisation) filters.organisationSlug = organisation;

  const sector = first(params, 'sector');
  if (sector) filters.sector = sector;

  const province = first(params, 'province');
  if (province) filters.province = province;

  const source = first(params, 'source');
  if (source) filters.sourceSlug = source;

  const tag = first(params, 'tag');
  if (tag) filters.tagSlug = tag;

  const q = first(params, 'q');
  if (q && q.trim().length > 0) filters.search = q.trim().slice(0, 120);

  if (period) {
    const from = periodStart(period);
    if (from) filters.from = from;
  }

  const page = Math.max(1, Number(first(params, 'page')) || 1);

  return { filters, page, period };
}

/** Builds an href for the pagination controls, preserving the active filters. */
export function pageHref(params: RawSearchParams, page: number, basePath: string): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === 'page' || value === undefined) continue;
    search.set(key, Array.isArray(value) ? (value[0] ?? '') : value);
  }
  if (page > 1) search.set('page', String(page));
  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
}
