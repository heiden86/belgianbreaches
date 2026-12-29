import { and, eq, inArray, isNull, or, sql, type SQL } from 'drizzle-orm';

import { incidents, rawFeedItems } from '@/lib/db/schema';

import type {
  EntityScope,
  IncidentStatus,
  IncidentType,
  RawItemStatus,
  Severity,
  SourceType,
  VerificationStatus,
} from '@/types';
import { getDictionary, type Locale } from '@/i18n';

/** Query filters shared by the public listing, the admin table and the API. */
export interface IncidentFilters {
  status?: IncidentStatus;
  types?: IncidentType[];
  verificationStatuses?: VerificationStatus[];
  severities?: Severity[];
  threatActorSlug?: string;
  organisationSlug?: string;
  sector?: string;
  /**
   * A slug from config/sectors.ts. Expands to every stored spelling of that
   * sector, unlike `sector` which matches one exact string.
   */
  sectorSlug?: string;
  province?: string;
  sourceSlug?: string;
  tagSlug?: string;
  search?: string;
  from?: Date;
  to?: Date;
  featured?: boolean;
  /** Records whose organisation belongs to a group outside Belgium. */
  foreignParent?: boolean;
  /** ISO-3166 alpha-2 of that group's country. */
  parentCountry?: string;
  entityScopes?: EntityScope[];
}

export interface RawItemFilters {
  sourceSlug?: string;
  sourceType?: SourceType;
  statuses?: RawItemStatus[];
  possibleDuplicate?: boolean;
  countryCode?: string;
  search?: string;
  minScore?: number;
  from?: Date;
  to?: Date;
}

export interface Pagination {
  page: number;
  perPage: number;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  pageCount: number;
}

export const DEFAULT_PAGE_SIZE = 20;

/** Upper bound on a page, kept under D1's 100 bound-parameter limit. */
export const MAX_PAGE_SIZE = 90;

export function normalizePagination(input: Partial<Pagination> | undefined): Pagination {
  const page = Math.max(1, Math.floor(Number(input?.page) || 1));
  const raw = Math.floor(Number(input?.perPage) || DEFAULT_PAGE_SIZE);
  // A page of results is fanned out into follow-up queries that bind one
  // parameter per row id, and D1 rejects a statement past 100 bound parameters.
  // Capping the page below that ceiling keeps those joins within budget.
  const perPage = Math.min(MAX_PAGE_SIZE, Math.max(1, raw));
  return { page, perPage };
}

export function toPaged<T>(items: T[], total: number, pagination: Pagination): Paged<T> {
  return {
    items,
    total,
    page: pagination.page,
    perPage: pagination.perPage,
    pageCount: Math.max(1, Math.ceil(total / pagination.perPage)),
  };
}

/** Named reporting windows used by /statistics and the KPI strip. */
export const PERIODS = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  '365d': 365,
  all: 0,
} as const;

export type PeriodKey = keyof typeof PERIODS;

/**
 * English fallback kept for non-UI callers (logs, admin). The public site uses
 * `periodLabels(locale)` so the buttons speak the reader's language.
 */
export const PERIOD_LABELS: Record<PeriodKey, string> = {
  '7d': '7 days',
  '30d': '30 days',
  '90d': '90 days',
  '365d': '12 months',
  all: 'All time',
};

export function periodLabels(locale: Locale): Record<PeriodKey, string> {
  const t = getDictionary(locale).filters;
  return {
    '7d': t.days7,
    '30d': t.days30,
    '90d': t.days90,
    '365d': t.months12,
    all: t.allTime,
  };
}

export function isPeriodKey(value: string | undefined | null): value is PeriodKey {
  return value !== null && value !== undefined && value in PERIODS;
}

export function periodStart(period: PeriodKey, now = new Date()): Date | null {
  const days = PERIODS[period];
  if (days === 0) return null;
  return new Date(now.getTime() - days * 86_400_000);
}

/**
 * A Date rendered as a typed SQL value, for hand-written fragments only.
 *
 * Inside a raw sql`` template drizzle has no column to infer a type from, so a
 * bare Date reaches the driver as an untyped parameter it cannot serialise, and
 * the query fails at runtime having compiled perfectly. Comparisons built from
 * drizzle's own operators (gte, lt and friends) read the column's mapper and
 * need none of this.
 *
 * The cast is explicit rather than implied: an ISO string on its own would be
 * resolved by Postgres from context, and context is exactly what a fragment
 * spliced into a larger expression does not reliably have.
 */
export function timestamp(value: Date): SQL {
  if (Number.isNaN(value.getTime())) {
    // Invalid Dates arrive from arithmetic on an unmapped key, and an ISO cast
    // would otherwise fail deep in the driver with no hint of the caller.
    throw new TypeError('timestamp() was given an invalid Date');
  }
  return sql`${value.toISOString()}::timestamptz`;
}

/**
 * `expression >= value` and `expression <= value` for a date, where the left
 * side is a SQL expression rather than a column.
 *
 * drizzle's gte/lte read the mapper off the column they are given. Handed a
 * SQL<Date> -- a coalesce over several date columns, say -- there is no column
 * and no mapper, so the Date goes to the driver untyped and the query throws at
 * runtime having type-checked cleanly. These two take the typed route through
 * timestamp(), so the trap is not reachable from the call site.
 */
export function atOrAfter(expression: SQL, value: Date): SQL {
  return sql`${expression} >= ${timestamp(value)}`;
}

export function atOrBefore(expression: SQL, value: Date): SQL {
  return sql`${expression} <= ${timestamp(value)}`;
}


/**
 * Whether a collected item may be shown to the public.
 *
 * One predicate, shared by every public read of raw_feed_items, because this
 * gate has now been got wrong three times by writing it again somewhere new.
 * The live feed had none at first and put rejected items on an indexed page;
 * the advisories page was written assuming its rows are never promoted, which
 * is true today and is not a property anything enforces.
 *
 * It is an allowlist, deliberately. A row shows if nobody has judged it yet
 * and it carries no record, or if it was promoted and that record is actually
 * PUBLISHED. Everything else is hidden by construction — including a row whose
 * record was later withdrawn, which is the case a denylist keeps missing: a
 * record is redacted precisely so an organisation stops being named, and the
 * row that produced it still carries the name in its title.
 *
 * A denylist would also silently admit every status added after it was written.
 *
 * Callers must left join `incidents` on `rawFeedItems.incidentId`.
 */
export function visibleRawItem(): SQL {
  return and(
    or(
      and(inArray(rawFeedItems.status, ['NEW', 'REVIEWING']), isNull(rawFeedItems.incidentId)),
      and(eq(rawFeedItems.status, 'ACCEPTED'), eq(incidents.status, 'PUBLISHED')),
    ),
    // A confirmed duplicate is the same item a second time. A *suspected* one
    // is a note for an editor, and the dedupe engine says so itself: levels 4
    // and 5 return `possibleDuplicate` with the comment "Flagged, never
    // auto-skipped". This layer skipped them anyway, which is worse than noise
    // -- the heuristics match on shared distinctive words, and the regulator's
    // headlines are boilerplate ("Décision quant au fond n° 341/2026 du 9
    // décembre 2026"), so "2026" and "décembre" read as a shared subject and
    // fifteen separate APD decisions were flagged against each other. Hiding
    // an unreviewed suspicion means the site drops real items silently every
    // time the heuristic misfires, and nobody sees that it did.
    or(
      isNull(rawFeedItems.duplicateOfId),
      eq(rawFeedItems.possibleDuplicate, true),
    ),
    // ...unless the row it was flagged against became a record that is not
    // public. If the flag is right, the two cover one event, so a name taken
    // off the site is still printed here.
    //
    // The test is "not PUBLISHED", not "is REDACTED", so that restoring a
    // withdrawn record to DRAFT does not quietly put this row back: the
    // reason for the withdrawal has not gone away just because the status
    // moved. It matches how the allowlist above treats a promoted row.
    //
    // Narrow on purpose: it asks what happened to the *record*, not whether an
    // editor rejected the original row. A rejected original means "this item
    // is not for us", which says nothing about the item flagged against it;
    // suppressing on that would restore the silent-loss bug this file was just
    // fixed for, where decision 349 disappears because something happened to
    // warning 354.
    //
    // Both directions. A flag is an undirected claim that two rows are one
    // event, and which of them the dedupe engine happened to call the original
    // is an accident of arrival order. Checking only the row this one points
    // at left the mirror case open: promote and withdraw the *later* row and
    // the earlier one, still unjudged, goes on naming the organisation.
    //
    // A missing record counts as not public. `raw_feed_items.incident_id`
    // carries no foreign key (schema.ts), so hard-deleting a record leaves the
    // id dangling rather than null -- an inner join here found nothing, which
    // read as "nothing to hide" for the one case where the record was removed
    // outright. Hence the left join and `is distinct from`, with
    // `incident_id is not null` so rows flagged against a never-promoted
    // original stay visible.
    //
    // Known limit: one hop each way. Flags chain -- 341 against 349, 349
    // against 354 -- so withdrawing 354's record reaches 349 and not 341.
    // Walking the cluster recursively would close that and would also mean one
    // withdrawal can hide a chain of rows whose only link is a heuristic that
    // is wrong far more often than right on this data. Doing it properly means
    // resolving the cluster when an editor withdraws, once and visibly, rather
    // than re-deriving it on every public read; that is a schema change and it
    // is not done.
    sql`not exists (
      select 1
      from ${rawFeedItems} as flagged_against
      left join ${incidents} as flagged_against_record
        on flagged_against_record.id = flagged_against.incident_id
      where (
          flagged_against.id = ${rawFeedItems.duplicateOfId}
          or flagged_against.duplicate_of_id = ${rawFeedItems.id}
        )
        and flagged_against.incident_id is not null
        and flagged_against_record.status is distinct from 'PUBLISHED'
    )`,
    // Fixtures never reach a reader, whatever else is true of them.
    sql`${rawFeedItems.externalId} not ilike 'demo-%'`,
  ) as SQL;
}
