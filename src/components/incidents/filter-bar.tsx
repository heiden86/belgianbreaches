'use client';

import { useCallback, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';

import { cn } from '@/lib/utils/cn';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';
import {
  INCIDENT_TYPE_LABELS_BY_LOCALE,
  SEVERITY_LABELS_BY_LOCALE,
  VERIFICATION_LABELS,
} from '@/i18n/vocabulary';
import { INCIDENT_TYPES, SEVERITIES, VERIFICATION_STATUSES } from '@/types';

/**
 * FilterBar (spec §30). Every control writes to the query string, so a filtered
 * view is a shareable URL and the server does the filtering.
 */

export interface FilterFacets {
  sectors: string[];
  provinces: string[];
  actors: { slug: string; name: string }[];
  organisations: { slug: string; name: string }[];
  sources: { slug: string; name: string }[];
}

export function FilterBar({
  facets,
  locale = DEFAULT_LOCALE,
}: {
  facets: FilterFacets;
  locale?: Locale;
}) {
  const t = getDictionary(locale);
  const periods = [
    { value: '', label: t.filters.allTime },
    { value: '7d', label: t.filters.days7 },
    { value: '30d', label: t.filters.days30 },
    { value: '90d', label: t.filters.days90 },
    { value: '365d', label: t.filters.months12 },
  ];
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const setParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      params.delete('page');
      startTransition(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
    },
    [pathname, router, searchParams],
  );

  const active = [...searchParams.entries()].filter(([key]) => key !== 'page');

  return (
    <div className={cn('surface mb-4 p-4', pending && 'opacity-70')}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <Field label={t.filters.search}>
          <input
            type="search"
            defaultValue={searchParams.get('q') ?? ''}
            placeholder={t.filters.searchPlaceholder}
            onKeyDown={(event) => {
              if (event.key === 'Enter') setParam('q', event.currentTarget.value.trim());
            }}
            onBlur={(event) => setParam('q', event.currentTarget.value.trim())}
            className="w-full rounded border border-white/10 bg-ink-850 px-2.5 py-1.5 text-sm text-mist-100 placeholder:text-mist-500"
          />
        </Field>

        <Field label={t.filters.period}>
          <Select value={searchParams.get('period') ?? ''} onChange={(v) => setParam('period', v)}>
            {periods.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t.filters.type}>
          <Select value={searchParams.get('type') ?? ''} onChange={(v) => setParam('type', v)}>
            <option value="">{t.filters.allTypes}</option>
            {INCIDENT_TYPES.map((type) => (
              <option key={type} value={type.toLowerCase()}>
                {INCIDENT_TYPE_LABELS_BY_LOCALE[locale][type]}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t.filters.status}>
          <Select value={searchParams.get('status') ?? ''} onChange={(v) => setParam('status', v)}>
            <option value="">{t.filters.allStatuses}</option>
            {VERIFICATION_STATUSES.map((status) => (
              <option key={status} value={status.toLowerCase()}>
                {VERIFICATION_LABELS[locale][status]}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t.filters.severity}>
          <Select value={searchParams.get('severity') ?? ''} onChange={(v) => setParam('severity', v)}>
            <option value="">{t.filters.allSeverities}</option>
            {SEVERITIES.map((severity) => (
              <option key={severity} value={severity.toLowerCase()}>
                {SEVERITY_LABELS_BY_LOCALE[locale][severity]}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t.filters.threatActor}>
          <Select value={searchParams.get('actor') ?? ''} onChange={(v) => setParam('actor', v)}>
            <option value="">{t.filters.allActors}</option>
            {facets.actors.map((actor) => (
              <option key={actor.slug} value={actor.slug}>
                {actor.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t.filters.organisation}>
          <Select
            value={searchParams.get('organisation') ?? ''}
            onChange={(v) => setParam('organisation', v)}
          >
            <option value="">{t.filters.allOrganisations}</option>
            {facets.organisations.map((organisation) => (
              <option key={organisation.slug} value={organisation.slug}>
                {organisation.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t.filters.sector}>
          <Select value={searchParams.get('sector') ?? ''} onChange={(v) => setParam('sector', v)}>
            <option value="">{t.filters.allSectors}</option>
            {facets.sectors.map((sector) => (
              <option key={sector} value={sector}>
                {sector}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t.filters.province}>
          <Select value={searchParams.get('province') ?? ''} onChange={(v) => setParam('province', v)}>
            <option value="">{t.filters.allProvinces}</option>
            {facets.provinces.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t.filters.source}>
          <Select value={searchParams.get('source') ?? ''} onChange={(v) => setParam('source', v)}>
            <option value="">{t.filters.allSources}</option>
            {facets.sources.map((source) => (
              <option key={source.slug} value={source.slug}>
                {source.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {active.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
          {active.map(([key, value]) => (
            <button
              key={`${key}-${value}`}
              type="button"
              onClick={() => setParam(key, '')}
              className="flex items-center gap-1.5 rounded border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[11px] text-mist-300 hover:border-critical-500/40 hover:text-critical-500"
            >
              {key}: {value}
              <X className="size-3" aria-hidden />
            </button>
          ))}
          <button
            type="button"
            onClick={() => startTransition(() => router.push(pathname, { scroll: false }))}
            className="text-[11px] text-mist-500 underline underline-offset-2 hover:text-mist-200"
          >
            {t.filters.clearAll}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="label-xs">{label}</span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded border border-white/10 bg-ink-850 px-2.5 py-1.5 text-sm text-mist-100"
    >
      {children}
    </select>
  );
}
