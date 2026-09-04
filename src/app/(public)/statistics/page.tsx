import type { Metadata } from 'next';
import Link from 'next/link';
import { unstable_cache } from 'next/cache';

import { Badge } from '@/components/ui/badge';
import { formatImpact } from '@/components/incidents/impact';
import {
  CHART_COLORS,
  CONFIDENCE_COLORS,
  INCIDENT_TYPE_COLORS,
  SEVERITY_COLORS,
  VERIFICATION_COLORS,
} from '@/components/charts/chart-theme';
import { MonthlyBarChart, TypeDonutChart } from '@/components/charts/charts';
import { RankingBars } from '@/components/charts/ranking-bars';
import { Card, Container, SectionHeading } from '@/components/ui/primitives';
import { PERIOD_LABELS, isPeriodKey, periodStart, type PeriodKey } from '@/lib/db/filters';
import { getDataTypeExposure } from '@/lib/db/queries/data-types';
import { getImpactStats } from '@/lib/db/queries/impact';
import { getStats } from '@/lib/db/queries/stats';
import { cn } from '@/lib/utils/cn';
import { monthLabel } from '@/lib/utils/dates';
import {
  CLAIM_CONFIDENCE_LABELS,
  INCIDENT_TYPE_LABELS,
  SEVERITY_LABELS,
  IMPACT_BASIS_LABELS,
  VERIFICATION_STATUS_LABELS,
  type ClaimConfidence,
  type IncidentType,
  type Severity,
  type VerificationStatus,
} from '@/types';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Statistics',
  description:
    'Monthly volumes, incident types, sectors, provinces, threat actors and verification status — computed from the database.',
  alternates: { canonical: '/statistics' },
};

const PERIODS: PeriodKey[] = ['7d', '30d', '90d', '365d', 'all'];

export default async function StatisticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.period) ? params.period[0] : params.period;
  const period: PeriodKey = isPeriodKey(raw) ? raw : '365d';
  const fromRaw = first(params.from);
  const toRaw = first(params.to);
  const range = parseRange(fromRaw, toRaw);
  const stats = await unstable_cache(
    () => getStats(range ? 'all' : period, range ?? undefined),
    ['public-statistics', range ? 'custom' : period, fromRaw ?? '', toRaw ?? ''],
    { revalidate: 600 },
  )();
  const periodStartDate = range?.from ?? periodStart(period) ?? undefined;
  const [impact, exposure] = await Promise.all([
    unstable_cache(
      () => getImpactStats(periodStartDate),
      ['public-impact', range ? 'custom' : period, fromRaw ?? '', toRaw ?? ''],
      { revalidate: 600 },
    )(),
    unstable_cache(() => getDataTypeExposure(10), ['public-data-exposure'], {
      revalidate: 600,
    })(),
  ]);
  const periodLabel = range ? `${fromRaw} – ${toRaw}` : PERIOD_LABELS[period];

  return (
    <Container className="py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs mb-2">Analytics</p>
          <h1 className="text-3xl font-semibold tracking-tight text-mist-100">Statistics</h1>
          <p className="mt-2 max-w-2xl text-sm text-mist-400">
            Every figure below is computed from published records in the database. Counts include
            claims that have not been independently confirmed — the verification breakdown shows how
            many.
          </p>
        </div>

        <nav aria-label="Period" className="flex flex-wrap gap-1">
          {PERIODS.map((key) => (
            <Link
              key={key}
              href={`/statistics?period=${key}`}
              aria-current={key === period ? 'page' : undefined}
              className={cn(
                'rounded border px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em]',
                !range && key === period
                  ? 'border-accent-500/50 bg-accent-500/10 text-accent-400'
                  : 'border-white/10 text-mist-500 hover:text-mist-200',
              )}
            >
              {PERIOD_LABELS[key]}
            </Link>
          ))}
        </nav>
      </header>

      <Card className="mb-4 p-4">
        <form method="get" className="flex flex-wrap items-end gap-3">
          <DateField label="Custom start" name="from" value={fromRaw} />
          <DateField label="Custom end" name="to" value={toRaw} />
          <button
            type="submit"
            className="rounded bg-accent-500 px-3 py-2 text-xs font-semibold text-ink-950 hover:bg-accent-400"
          >
            Apply custom period
          </button>
          {range ? (
            <Link
              href="/statistics?period=365d"
              className="rounded border border-white/10 px-3 py-2 text-xs text-mist-400 hover:text-mist-100"
            >
              Reset
            </Link>
          ) : null}
        </form>
        {(fromRaw || toRaw) && !range ? (
          <p className="mt-2 text-xs text-critical-500" role="alert">
            Select a valid start and end date; the start must not be after the end.
          </p>
        ) : null}
      </Card>

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label={`Published (${periodLabel})`} value={stats.totalPublished} />
        <Metric label={`Incidents ${stats.currentYear}`} value={stats.countThisYear} />
        <Metric label="Organisations" value={stats.organisationCount} />
        <Metric label="Threat actors" value={stats.actorCount} />
      </div>

      <Card className="mb-4 p-5">
        <SectionHeading
          eyebrow="Trend"
          title="Annual variation"
          action={<span className="text-xs text-mist-500">All published records</span>}
        />
        {stats.byYear.length === 0 ? (
          <p className="py-6 text-sm text-mist-500">No published incident yet.</p>
        ) : (
          <>
            <ol className="flex flex-wrap gap-3">
              {stats.byYear.map((year, index) => {
                const previous = index === 0 ? null : stats.byYear[index - 1];
                const delta =
                  previous && previous.value > 0
                    ? Math.round(((year.value - previous.value) / previous.value) * 100)
                    : null;
                return (
                  <li
                    key={year.key}
                    className="min-w-[104px] flex-1 rounded border border-white/[0.08] p-3"
                  >
                    <p className="label-xs">{year.label}</p>
                    <p className="numeric mt-1.5 text-2xl font-semibold text-mist-100">
                      {year.value}
                    </p>
                    <p
                      className={cn(
                        'numeric mt-1 text-xs',
                        delta === null
                          ? 'text-mist-600'
                          : delta > 0
                            ? 'text-critical-500'
                            : delta < 0
                              ? 'text-success-500'
                              : 'text-mist-500',
                      )}
                    >
                      {delta === null
                        ? 'first year on record'
                        : `${delta > 0 ? '+' : ''}${delta}% vs ${previous?.label}`}
                    </p>
                  </li>
                );
              })}
            </ol>

            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-3 sm:grid-cols-3">
              <div>
                <dt className="label-xs">Busiest month ({periodLabel})</dt>
                <dd className="numeric text-sm text-mist-200">
                  {stats.peakMonth
                    ? `${monthLabel(stats.peakMonth.key)} — ${stats.peakMonth.value}`
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="label-xs">Average per month</dt>
                <dd className="numeric text-sm text-mist-200">{stats.monthlyAverage}</dd>
              </div>
              <div>
                <dt className="label-xs">{stats.currentYear} vs {stats.currentYear - 1}</dt>
                <dd className="numeric text-sm text-mist-200">
                  {stats.countThisYear} / {stats.countPreviousYear}
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-xs leading-relaxed text-mist-500">
              A year-on-year rise measures what this platform recorded, not what happened in the
              country. Adding a source, or an attacker group starting to publish victim names,
              moves this curve without a single extra attack taking place.
            </p>
          </>
        )}
      </Card>

      <Card className="mb-4 p-5">
        <SectionHeading
          eyebrow="Human impact"
          title="People affected"
          action={
            <span className="text-xs text-mist-500">
              {impact.quantifiedIncidents} of {impact.quantifiedIncidents + impact.unquantifiedIncidents}{' '}
              incidents carry a figure
            </span>
          }
        />

        {impact.byBasis.length === 0 ? (
          <p className="py-6 text-sm text-mist-500">
            No incident in this period carries a people-impacted figure yet.
          </p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              {impact.byBasis.map((entry) => (
                <div key={entry.basis} className="rounded border border-white/[0.08] p-4">
                  <p className="label-xs">{IMPACT_BASIS_LABELS[entry.basis]}</p>
                  <p className="numeric mt-2 text-2xl font-semibold text-mist-100">
                    {formatImpact(entry.peopleImpacted)}
                  </p>
                  <p className="mt-1 text-xs text-mist-500">
                    across {entry.incidentCount} {entry.incidentCount === 1 ? 'incident' : 'incidents'}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-mist-500">
              These totals are deliberately kept apart. A figure published by an attacker is a
              claim, not a measurement, and adding it to a confirmed count would produce a headline
              nobody could defend.
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-3 sm:grid-cols-4">
              <div>
                <dt className="label-xs">Median</dt>
                <dd className="numeric text-sm text-mist-200">
                  {impact.medianImpact === null ? '—' : formatImpact(impact.medianImpact)}
                </dd>
              </div>
              <div>
                <dt className="label-xs">95th percentile</dt>
                <dd className="numeric text-sm text-mist-200">
                  {impact.p95Impact === null ? '—' : formatImpact(impact.p95Impact)}
                </dd>
              </div>
              <div>
                <dt className="label-xs">Quantified</dt>
                <dd className="numeric text-sm text-mist-200">{impact.quantifiedIncidents}</dd>
              </div>
              <div>
                <dt className="label-xs">No figure</dt>
                <dd className="numeric text-sm text-mist-200">{impact.unquantifiedIncidents}</dd>
              </div>
            </dl>

            {impact.largest.length > 0 ? (
              <div className="mt-5 border-t border-white/[0.06] pt-4">
                <p className="label-xs mb-3">Largest recorded</p>
                <ul className="space-y-2">
                  {impact.largest.map((entry) => (
                    <li key={entry.slug} className="flex items-center justify-between gap-4">
                      <Link
                        href={`/incidents/${entry.slug}`}
                        className="min-w-0 truncate text-sm text-mist-300 hover:text-accent-500"
                      >
                        {entry.organisationName ?? entry.title}
                      </Link>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="numeric text-sm text-mist-100">
                          {formatImpact(entry.peopleImpacted)}
                        </span>
                        <Badge tone={entry.basis === 'CONFIRMED' ? 'success' : 'warning'}>
                          {entry.basis}
                        </Badge>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <SectionHeading eyebrow="Volume" title="Incidents per month" />
          <MonthlyBarChart
            data={stats.monthly.map((bucket) => ({
              key: bucket.key,
              label: monthLabel(bucket.key),
              value: bucket.value,
            }))}
          />
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Mix" title="By type" />
          <TypeDonutChart
            data={stats.byType.map((bucket) => ({
              key: bucket.key,
              label: INCIDENT_TYPE_LABELS[bucket.key as IncidentType] ?? bucket.label,
              value: bucket.value,
              color: INCIDENT_TYPE_COLORS[bucket.key as IncidentType],
            }))}
          />
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Targets" title="Sectors" />
          <RankingBars
            data={stats.bySector.map((bucket) => ({
              key: bucket.key,
              label: bucket.label,
              value: bucket.value,
            }))}
            hrefFor={(datum) => `/incidents?sector=${encodeURIComponent(datum.key)}`}
          />
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Geography" title="Provinces" />
          <RankingBars
            data={stats.byProvince.map((bucket) => ({
              key: bucket.key,
              label: bucket.label,
              value: bucket.value,
            }))}
            hrefFor={(datum) => `/incidents?province=${encodeURIComponent(datum.key)}`}
          />
          <Link href="/map" className="mt-4 inline-block text-xs text-accent-500 hover:underline">
            Open the map →
          </Link>
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Intelligence" title="Threat actors" />
          <RankingBars
            data={stats.byActor.map((bucket) => ({
              key: bucket.key,
              label: bucket.label,
              value: bucket.value,
              color: INCIDENT_TYPE_COLORS.RANSOMWARE,
            }))}
            hrefFor={(datum) => `/groups/${datum.key}`}
          />
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Editorial" title="Verification status" />
          <RankingBars
            data={stats.byVerification.map((bucket) => ({
              key: bucket.key,
              label: VERIFICATION_STATUS_LABELS[bucket.key as VerificationStatus] ?? bucket.label,
              value: bucket.value,
              color: VERIFICATION_COLORS[bucket.key as VerificationStatus],
            }))}
            hrefFor={(datum) => `/incidents?status=${datum.key.toLowerCase()}`}
          />
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Editorial" title="Claim confidence" />
          <RankingBars
            data={stats.byConfidence.map((bucket) => ({
              key: bucket.key,
              label:
                CLAIM_CONFIDENCE_LABELS[bucket.key as ClaimConfidence] ?? 'Not assessed',
              value: bucket.value,
              color:
                CONFIDENCE_COLORS[bucket.key as ClaimConfidence | 'UNASSESSED'] ??
                CONFIDENCE_COLORS.UNASSESSED,
            }))}
          />
          <p className="mt-4 text-xs leading-relaxed text-mist-500">
            How the claims on record score against the published signal grid. &ldquo;Not
            assessed&rdquo; means no editor has worked through the grid yet — it is not a low
            rating. See the <Link href="/methodology#claim-confidence">methodology</Link>.
          </p>
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Exposure" title="Most exposed data" />
          {exposure.length === 0 ? (
            <p className="py-6 text-sm text-mist-500">
              No published incident declares a data category yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {exposure.map((entry) => (
                <li key={entry.slug} className="flex items-center gap-3 text-sm text-mist-300">
                  <span className="w-40 shrink-0 truncate sm:w-52">
                    {entry.label}
                    {entry.special ? <span className="ml-1.5 text-warning-500">•</span> : null}
                  </span>
                  <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                    <span
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        width: `${entry.share}%`,
                        background: entry.special ? CHART_COLORS.warning : CHART_COLORS.accent,
                      }}
                    />
                  </span>
                  <span className="numeric w-10 shrink-0 text-right text-mist-200">
                    {entry.share}%
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs leading-relaxed text-mist-500">
            Share of published incidents exposing each category. A dot marks data the GDPR treats
            as special or otherwise high-risk.
          </p>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <SectionHeading eyebrow="Impact" title="Severity" />
          <RankingBars
            data={stats.bySeverity.map((bucket) => ({
              key: bucket.key,
              label: SEVERITY_LABELS[bucket.key as Severity] ?? bucket.label,
              value: bucket.value,
              color: SEVERITY_COLORS[bucket.key as Severity],
            }))}
            hrefFor={(datum) => `/incidents?severity=${datum.key.toLowerCase()}`}
          />
        </Card>
      </div>
    </Container>
  );
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseRange(from: string | undefined, to: string | undefined) {
  if (!from || !to || !/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    return null;
  }
  const start = new Date(`${from}T00:00:00.000Z`);
  const end = new Date(`${to}T23:59:59.999Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return null;
  return { from: start, to: end };
}

function DateField({ label, name, value }: { label: string; name: string; value?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="label-xs">{label}</span>
      <input
        type="date"
        name={name}
        defaultValue={value}
        required
        className="rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100"
      />
    </label>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-4">
      <p className="label-xs">{label}</p>
      <p className="numeric mt-2 text-3xl font-semibold text-mist-100">{value}</p>
    </Card>
  );
}
