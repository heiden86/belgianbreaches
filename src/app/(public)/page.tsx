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
import { getHomepageKpis, getThreatPulse } from '@/lib/db/queries/stats';
import { formatDateShort } from '@/lib/utils/dates';

// The homepage only reads D1; collection remains scheduler-driven. Rendering
// per request keeps newly reviewed records visible as soon as they are
// published instead of serving a stale demonstration snapshot.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [kpis, latest, pulse, actors, sources, lastSync, timeline, confirmedImpact] =
    await Promise.all([
      getHomepageKpis(),
      listIncidents({ status: 'PUBLISHED' }, { page: 1, perPage: 6 }),
      getThreatPulse(30),
      listThreatActors(6),
      listSources({ enabledOnly: true }),
      lastDiscoveredAt(),
      listIncidents({ status: 'PUBLISHED' }, { page: 1, perPage: 8 }),
      getConfirmedImpactThisYear(),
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
            <p className="label-xs mb-5">Belgium · Cyber threat intelligence</p>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-mist-100 sm:text-5xl lg:text-6xl">
              Belgium Cyber
              <br />
              Threat Monitor
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-mist-400 sm:text-lg">
              Cyberincidents, ransomware claims and data breaches affecting Belgian organisations.
            </p>
            <div className="mt-7">
              <LiveIndicator
                lastSyncAt={lastSuccessfulSync ?? lastSync}
                activeSources={pollingSources.length}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* ------------------------------ KPIs ------------------------------ */}
      <Container className="py-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label={`Incidents ${kpis.year}`}
            value={kpis.incidentsThisYear}
            delta={kpis.deltaVsPreviousYear}
            sparkline={kpis.monthlySparkline}
          />
          <KpiCard
            label="Ransomware"
            value={kpis.ransomwareThisYear}
            deltaLabel={`of ${kpis.incidentsThisYear} incidents this year`}
            color={CHART_COLORS.critical}
          />
          <KpiCard
            label="Data breaches"
            value={kpis.dataBreachesThisYear}
            deltaLabel={`of ${kpis.incidentsThisYear} incidents this year`}
            color={CHART_COLORS.accent}
          />
          <KpiCard
            label="People impacted"
            value={confirmedImpact > 0 ? formatImpact(confirmedImpact) : '—'}
            deltaLabel={
              confirmedImpact > 0
                ? `confirmed figures only · ${kpis.organisations} organisations tracked`
                : `no confirmed figure yet · ${kpis.organisations} organisations tracked`
            }
            color={CHART_COLORS.success}
          />
        </div>
      </Container>

      {/* ------------------------- Latest incidents ------------------------ */}
      <Container className="py-6">
        <SectionHeading
          eyebrow="Feed"
          title="Latest incidents"
          action={
            <Link
              href="/incidents"
              className="flex items-center gap-1 text-sm text-mist-400 transition-colors hover:text-accent-500"
            >
              All incidents <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          }
        />

        {latest.items.length === 0 ? (
          <EmptyState
            title="No published incident yet"
            description="Run an ingestion cycle and publish an item from the admin inbox, or seed the demonstration dataset with npm run db:seed."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {latest.items.map((incident) => (
              <IncidentCard key={incident.id} incident={incident} />
            ))}
          </div>
        )}
      </Container>

      {/* -------------------- Pulse / actors / timeline -------------------- */}
      <Container className="grid gap-4 py-6 lg:grid-cols-3">
        <ThreatPulse data={pulse} days={30} />

        <Card className="p-5">
          <SectionHeading eyebrow="Intelligence" title="Most active threat actors" />
          {activeActors.length === 0 ? (
            <p className="py-6 text-sm text-mist-500">No claim recorded against Belgium yet.</p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {activeActors.map((actor) => (
                <li key={actor.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link
                      href={`/groups/${actor.slug}`}
                      className="block truncate text-sm text-mist-200 transition-colors hover:text-accent-500"
                    >
                      {actor.name}
                    </Link>
                    <p className="text-xs text-mist-500">
                      Last activity {formatDateShort(actor.lastActivityAt)}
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
                      {actor.trend === null ? 'no prior period' : `${actor.trend > 0 ? '+' : ''}${actor.trend}%`}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Chronology" title="Timeline" />
          <IncidentTimeline incidents={timeline.items} />
        </Card>
      </Container>

      {/* ----------------------------- Editorial --------------------------- */}
      <Container className="py-6">
        <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="label-xs mb-2">Editorial principle</p>
            <p className="text-sm leading-relaxed text-mist-300">
              A ransomware-group claim is never presented as a confirmed attack. Every record shows
              whether it is <span className="text-warning-500">claimed</span>,{' '}
              <span className="text-info-500">reported</span>,{' '}
              <span className="text-success-500">confirmed</span>,{' '}
              <span className="text-intel-500">disputed</span> or resolved, together with the sources
              behind it.
            </p>
          </div>
          <Link
            href="/methodology"
            className="shrink-0 rounded border border-white/12 px-3 py-2 text-sm text-mist-200 transition-colors hover:border-accent-500/40 hover:text-accent-500"
          >
            Read the methodology
          </Link>
        </Card>
      </Container>
    </>
  );
}
