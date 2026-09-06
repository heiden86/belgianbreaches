import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';

import { KpiCard } from '@/components/charts/kpi-card';
import { formatImpact } from '@/components/incidents/impact';
import { CHART_COLORS } from '@/components/charts/chart-theme';
import { IncidentCard } from '@/components/incidents/incident-card';
import { IncidentTimeline } from '@/components/incidents/incident-timeline';
import { ThreatPulse } from '@/components/incidents/threat-pulse';
import { LiveIndicator } from '@/components/layout/live-indicator';
import { Card, Container, SectionHeading } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { listIncidents } from '@/lib/db/queries/incidents';
import { listThreatActors } from '@/lib/db/queries/entities';
import { lastDiscoveredAt } from '@/lib/db/queries/raw-items';
import { listSources } from '@/lib/db/queries/sources';
import { getConfirmedImpactThisYear } from '@/lib/db/queries/impact';
import { countUnreviewedClaims } from '@/lib/db/queries/claims';
import { getHomepageKpis, getThreatPulse } from '@/lib/db/queries/stats';
import { formatDateShort } from '@/lib/utils/dates';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';

// The homepage only reads D1; collection remains scheduler-driven. Rendering
// per request keeps newly reviewed records visible as soon as they are
// published instead of serving a stale demonstration snapshot.
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    // Absolute: the root layout's `%s — BelgianBreaches` template would
    // otherwise print the site name twice on the homepage.
    title: { absolute: `${t.meta.siteName} — ${t.meta.tagline}` },
    description: t.meta.description,
    alternates: alternatesFor(locale, '/'),
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const trackingStart = new Date(Date.UTC(2025, 0, 1));

  const [
    kpis,
    latest,
    pulse,
    actors,
    sources,
    lastSync,
    timeline,
    confirmedImpact,
    unreviewedClaims,
    unreviewedClaimsSince2025,
  ] = await Promise.all([
    getHomepageKpis(),
    listIncidents({ status: 'PUBLISHED' }, { page: 1, perPage: 6 }),
    getThreatPulse(30),
    listThreatActors(6),
    listSources({ enabledOnly: true }),
    lastDiscoveredAt(),
    listIncidents({ status: 'PUBLISHED' }, { page: 1, perPage: 8 }),
    getConfirmedImpactThisYear(),
    countUnreviewedClaims(),
    countUnreviewedClaims({ from: trackingStart }),
  ]);

  const activeActors = actors.filter((actor) => actor.incidentCount > 0);
  const pollingSources = sources.filter((source) => source.connector !== 'manual');
  const lastSuccessfulSync = pollingSources.reduce<Date | null>((latest, source) => {
    if (!source.lastSuccessAt) return latest;
    return !latest || source.lastSuccessAt > latest ? source.lastSuccessAt : latest;
  }, null);

  return (
    <>
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="relative overflow-hidden border-b border-white/[0.07]">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 size-[680px] -translate-x-1/2 rounded-full opacity-[0.16] blur-[120px]"
          style={{ background: 'radial-gradient(circle, #f5c518, transparent 62%)' }}
        />
        <Container className="relative py-14 sm:py-20">
          <div className="rise max-w-3xl">
            <p className="label-xs mb-5">{t.home.eyebrow}</p>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-mist-100 sm:text-5xl lg:text-6xl">
              {t.home.titleLine1}
              <br />
              {t.home.titleLine2}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-mist-400 sm:text-lg">
              {t.home.lede}
            </p>
            <div className="mt-7">
              <LiveIndicator
                lastSyncAt={lastSuccessfulSync ?? lastSync}
                activeSources={pollingSources.length}
                locale={locale}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* ------------------------------ KPIs ------------------------------ */}
      <Container className="py-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <KpiCard
            label={t.home.kpiCasesSince(2025)}
            value={kpis.incidentsSince2025 + unreviewedClaimsSince2025}
            deltaLabel={t.home.kpiCaseBreakdown(
              kpis.incidentsSince2025,
              unreviewedClaimsSince2025,
            )}
            color={CHART_COLORS.warning}
          />
          <KpiCard
            label={t.home.kpiReviewedIncidents(kpis.year)}
            value={kpis.incidentsThisYear}
            delta={kpis.deltaVsPreviousYear}
            sparkline={kpis.monthlySparkline}
          />
          <KpiCard
            label={t.home.kpiUnreviewedClaimsSince(2025)}
            value={unreviewedClaimsSince2025}
            deltaLabel={t.home.kpiClaimsCaveat}
            color={CHART_COLORS.critical}
          />
          <KpiCard
            label={t.home.kpiDataBreaches}
            value={kpis.dataBreachesThisYear}
            deltaLabel={t.home.kpiOfIncidentsThisYear(kpis.incidentsThisYear)}
            color={CHART_COLORS.accent}
          />
          <KpiCard
            label={t.home.kpiPeopleImpacted}
            value={confirmedImpact > 0 ? formatImpact(confirmedImpact) : t.common.none}
            deltaLabel={
              confirmedImpact > 0
                ? t.home.kpiConfirmedOnly(kpis.organisations)
                : t.home.kpiNoConfirmedFigure(kpis.organisations)
            }
            color={CHART_COLORS.success}
          />
        </div>
      </Container>

      {/* ------------------------- Latest incidents ------------------------ */}
      <Container className="py-6">
        <SectionHeading
          eyebrow={t.home.feed}
          title={t.home.latestIncidents}
          action={
            <Link
              href={localePath(locale, '/incidents')}
              className="flex items-center gap-1 text-sm text-mist-400 transition-colors hover:text-accent-500"
            >
              {t.home.allIncidents} <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          }
        />

        {latest.items.length === 0 ? (
          <EmptyState title={t.home.emptyTitle} description={t.home.emptyDescription} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {latest.items.map((incident) => (
              <IncidentCard key={incident.id} incident={incident} locale={locale} />
            ))}
          </div>
        )}
      </Container>

      {/* -------------------- Pulse / actors / timeline -------------------- */}
      <Container className="grid gap-4 py-6 lg:grid-cols-3">
        <ThreatPulse data={pulse} days={30} locale={locale} />

        <Card className="p-5">
          <SectionHeading eyebrow={t.home.intelligence} title={t.home.mostActiveActors} />
          {activeActors.length === 0 ? (
            <p className="py-6 text-sm text-mist-500">{t.home.noActorYet}</p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {activeActors.map((actor) => (
                <li key={actor.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link
                      href={localePath(locale, `/groups/${actor.slug}`)}
                      className="block truncate text-sm text-mist-200 transition-colors hover:text-accent-500"
                    >
                      {actor.name}
                    </Link>
                    <p className="text-xs text-mist-500">
                      {t.home.lastActivity} {formatDateShort(actor.lastActivityAt, locale)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="numeric block text-sm text-mist-100">{actor.incidentCount}</span>
                    <span
                      className={
                        actor.trend === null || actor.trend === 0
                          ? 'flex items-center justify-end gap-1 text-[11px] text-mist-500'
                          : actor.trend > 0
                            ? 'flex items-center justify-end gap-1 text-[11px] text-critical-500'
                            : 'flex items-center justify-end gap-1 text-[11px] text-success-500'
                      }
                    >
                      {actor.trend === null || actor.trend === 0 ? (
                        <Minus className="size-3" aria-hidden />
                      ) : actor.trend > 0 ? (
                        <ArrowUpRight className="size-3" aria-hidden />
                      ) : (
                        <ArrowDownRight className="size-3" aria-hidden />
                      )}
                      {actor.trend === null
                        ? t.common.noPriorPeriod
                        : `${actor.trend > 0 ? '+' : ''}${actor.trend}%`}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow={t.home.chronology} title={t.home.timeline} />
          <IncidentTimeline incidents={timeline.items} locale={locale} />
        </Card>
      </Container>

      {/* --------------------------- Raw claims ---------------------------- */}
      {unreviewedClaims > 0 ? (
        <Container className="py-6">
          <Card className="flex flex-col gap-4 border-warning-500/25 bg-warning-500/[0.04] p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <p className="label-xs mb-2">{t.home.unreviewedTitle}</p>
              <p className="text-sm leading-relaxed text-mist-300">
                {t.home.unreviewedBody(unreviewedClaims)}
              </p>
            </div>
            <Link
              href={localePath(locale, '/claims')}
              className="shrink-0 rounded border border-white/12 px-3 py-2 text-sm text-mist-200 transition-colors hover:border-warning-500/40 hover:text-warning-500"
            >
              {t.home.unreviewedLink}
            </Link>
          </Card>
        </Container>
      ) : null}

      {/* ----------------------------- Editorial --------------------------- */}
      <Container className="py-6">
        <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="label-xs mb-2">{t.home.editorialPrinciple}</p>
            <p className="text-sm leading-relaxed text-mist-300">{t.home.editorialBody}</p>
          </div>
          <Link
            href={localePath(locale, '/methodology')}
            className="shrink-0 rounded border border-white/12 px-3 py-2 text-sm text-mist-200 transition-colors hover:border-accent-500/40 hover:text-accent-500"
          >
            {t.home.readMethodology}
          </Link>
        </Card>
      </Container>
    </>
  );
}
