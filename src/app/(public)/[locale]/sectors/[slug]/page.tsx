import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { INCIDENT_TYPE_COLORS, VERIFICATION_COLORS } from '@/components/charts/chart-theme';
import { MonthlyBarChart } from '@/components/charts/charts';
import { RankingBars } from '@/components/charts/ranking-bars';
import { IncidentCard } from '@/components/incidents/incident-card';
import { Nis2Note } from '@/components/incidents/nis2-note';
import { Card, Container, SectionHeading } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { SECTOR_DEFINITIONS, sectorBySlug, sectorLabel } from '@/config/sectors';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { INCIDENT_TYPE_LABELS_BY_LOCALE, VERIFICATION_LABELS } from '@/i18n/vocabulary';
import { listIncidents } from '@/lib/db/queries/incidents';
import { getSectorDetail } from '@/lib/db/queries/sectors';
import { monthLabel } from '@/lib/utils/dates';
import type { IncidentType, VerificationStatus } from '@/types';

export const revalidate = 600;

export function generateStaticParams() {
  return SECTOR_DEFINITIONS.map((sector) => ({ slug: sector.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const t = getDictionary(locale);
  const sector = sectorBySlug(slug);
  if (!sector) return { title: t.sectors.notFound };

  const name = sectorLabel(sector, locale);
  return {
    title: name,
    description: t.sectors.detailDescription(name),
    alternates: alternatesFor(locale, `/sectors/${slug}`),
  };
}

export default async function SectorPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const t = getDictionary(locale);

  const sector = sectorBySlug(slug);
  if (!sector) notFound();

  const detail = await getSectorDetail(slug);
  // A sector with no published incident has no page rather than an empty one:
  // an empty sector page reads as "nothing happens here", which is a claim the
  // data does not support.
  if (!detail) notFound();

  const name = sectorLabel(sector, locale);
  const recent = await listIncidents(
    { status: 'PUBLISHED', sectorSlug: slug },
    { page: 1, perPage: 12 },
  );

  return (
    <Container className="py-10">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-mist-500">
        <Link href={localePath(locale, '/sectors')} className="hover:text-mist-200">
          {t.sectors.breadcrumb}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-mist-400">{slug}</span>
      </nav>

      <header className="mb-8">
        <p className="label-xs mb-2">{t.sectors.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{name}</h1>
        <p className="mt-2 text-sm text-mist-400">
          <span className="numeric text-mist-200">{detail.incidentCount}</span>{' '}
          {t.sectors.incidents.toLowerCase()} ·{' '}
          <span className="numeric text-mist-200">{detail.organisationCount}</span>{' '}
          {t.sectors.organisations.toLowerCase()}
        </p>
      </header>

      <Nis2Note sectorSlug={slug} locale={locale} className="mb-4 max-w-3xl p-5" />

      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <SectionHeading eyebrow={t.statistics.volume} title={t.sectors.perMonth} />
          <MonthlyBarChart
            locale={locale}
            caption={t.sectors.incidentsIn(name)}
            data={detail.monthly.map((bucket) => ({
              key: bucket.key,
              label: monthLabel(bucket.key, locale),
              value: bucket.value,
            }))}
          />
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow={t.statistics.editorial} title={t.sectors.verificationMix} />
          <RankingBars
            data={detail.byVerification.map((bucket) => ({
              key: bucket.key,
              label: VERIFICATION_LABELS[locale][bucket.key as VerificationStatus] ?? bucket.key,
              value: bucket.value,
              color: VERIFICATION_COLORS[bucket.key as VerificationStatus],
            }))}
          />
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow={t.statistics.mix} title={t.sectors.typeMix} />
          <RankingBars
            data={detail.byType.map((bucket) => ({
              key: bucket.key,
              label: INCIDENT_TYPE_LABELS_BY_LOCALE[locale][bucket.key as IncidentType] ?? bucket.key,
              value: bucket.value,
              color: INCIDENT_TYPE_COLORS[bucket.key as IncidentType],
            }))}
          />
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow={t.home.intelligence} title={t.sectors.activeActors} />
          <RankingBars
            data={detail.topActors.map((actor) => ({
              key: actor.slug,
              label: actor.name,
              value: actor.value,
            }))}
            hrefFor={(datum) => localePath(locale, `/groups/${datum.key}`)}
          />
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow={t.sectors.eyebrow} title={t.sectors.mostTargeted} />
          <RankingBars
            data={detail.topOrganisations.map((org) => ({
              key: org.slug,
              label: org.name,
              value: org.value,
            }))}
            hrefFor={(datum) => localePath(locale, `/organisations/${datum.key}`)}
          />
        </Card>
      </div>

      <SectionHeading
        eyebrow={t.sectors.incidents}
        title={t.sectors.incidentsIn(name)}
        action={
          <Link
            href={localePath(locale, `/incidents?sector=${sector.slug}`)}
            className="text-xs text-accent-500 hover:underline"
          >
            {t.sectors.allIncidents} →
          </Link>
        }
      />
      {recent.items.length === 0 ? (
        <EmptyState title={t.sectors.noIncidents} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {recent.items.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} locale={locale} />
          ))}
        </div>
      )}

      <p className="mt-6 max-w-3xl text-xs leading-relaxed text-mist-500">{t.sectors.caveat}</p>
    </Container>
  );
}
