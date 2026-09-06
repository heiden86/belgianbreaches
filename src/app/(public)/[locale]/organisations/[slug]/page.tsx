import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';

import { IncidentCard } from '@/components/incidents/incident-card';
import { OrganizationLogo } from '@/components/ui/media';
import { Card, Container, FactRow, SectionHeading } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { getOrganizationBySlug } from '@/lib/db/queries/entities';
import { listIncidents } from '@/lib/db/queries/incidents';
import { formatDateShort } from '@/lib/utils/dates';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { countryName } from '@/config/countries';
import { labelForStoredSector, sectorFromLabel } from '@/config/sectors';
import { alternatesFor } from '@/i18n/metadata';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const t = getDictionary(locale);
  const org = await getOrganizationBySlug(slug);
  if (!org) return { title: t.organisation.notFound };
  return {
    title: org.name,
    description: t.organisation.description(org.name),
    alternates: alternatesFor(locale, `/organisations/${org.slug}`),
  };
}

export default async function OrganisationPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const t = getDictionary(locale);
  const org = await getOrganizationBySlug(slug);
  if (!org) notFound();

  const sectorSlug = sectorFromLabel(org.sector);
  const sectorName = labelForStoredSector(org.sector, locale);
  const parentCountry = countryName(org.parentCountry, locale);
  const parentLabel = parentCountry ? `${org.parentName} (${parentCountry})` : org.parentName;

  const incidents = await listIncidents(
    { status: 'PUBLISHED', organisationSlug: org.slug },
    { page: 1, perPage: 30 },
  );
  if (incidents.total === 0) notFound();

  const sources = incidents.items
    .flatMap((incident) => incident.sources)
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0))
    .slice(0, 6);

  return (
    <Container className="py-10">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-mist-500">
        <Link href={localePath(locale, '/organisations')} className="hover:text-mist-200">
          {t.organisation.breadcrumb}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-mist-400">{org.slug}</span>
      </nav>

      <header className="mb-8 flex flex-wrap items-start gap-5">
        <OrganizationLogo name={org.name} logoUrl={org.logoUrl} size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{org.name}</h1>
          <p className="mt-2 text-sm text-mist-400">
            {[sectorName, org.city, org.province].filter(Boolean).join(' · ') || t.common.belgium}
          </p>
          {org.description ? (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist-400">
              {org.description}
            </p>
          ) : null}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <SectionHeading
            eyebrow={t.organisation.recordsEyebrow(incidents.total)}
            title={t.organisation.incidentHistory}
          />
          {incidents.items.length === 0 ? (
            <EmptyState title={t.organisation.emptyPublished} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {incidents.items.map((incident) => (
                <IncidentCard key={incident.id} incident={incident} locale={locale} />
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="label-xs mb-3">{t.organisation.profile}</p>
            <dl>
              <FactRow label={t.organisation.sector}>
                {sectorName === null ? (
                  t.common.none
                ) : sectorSlug ? (
                  <Link
                    href={localePath(locale, `/sectors/${sectorSlug}`)}
                    className="hover:text-accent-500"
                  >
                    {sectorName}
                  </Link>
                ) : (
                  sectorName
                )}
              </FactRow>
              <FactRow label={t.organisation.city}>{org.city ?? t.common.none}</FactRow>
              <FactRow label={t.organisation.province}>{org.province ?? t.common.none}</FactRow>
              <FactRow label={t.organisation.domain}>{org.domain ?? t.common.none}</FactRow>
              {org.parentName ? (
                <FactRow label={t.crossBorder.parentLabel}>
                  {org.parentSourceUrl ? (
                    <a
                      href={org.parentSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="hover:text-accent-500"
                    >
                      {parentLabel}
                    </a>
                  ) : (
                    parentLabel
                  )}
                </FactRow>
              ) : null}
              <FactRow label={t.organisation.records}>{incidents.total}</FactRow>
            </dl>
            {org.website ? (
              <a
                href={org.website}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="mt-3 inline-flex items-center gap-1 text-xs text-accent-500 hover:underline"
              >
                {t.organisation.officialWebsite}{' '}
                <ExternalLink className="size-3" aria-hidden />
              </a>
            ) : null}
          </Card>

          {sources.length > 0 ? (
            <Card className="p-4">
              <p className="label-xs mb-3">{t.organisation.latestSources}</p>
              <ul className="space-y-3">
                {sources.map((source) => (
                  <li key={source.id} className="border-t border-white/[0.06] pt-3 first:border-0 first:pt-0">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="line-clamp-2 text-sm text-mist-300 hover:text-accent-500"
                    >
                      {source.title}
                    </a>
                    <p className="numeric mt-1 text-xs text-mist-500">
                      {source.sourceName ?? t.organisation.externalSource} ·{' '}
                      {formatDateShort(source.publishedAt, locale)}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card className="p-4">
            <p className="text-xs leading-relaxed text-mist-500">
              An organisation is never presented as compromised solely because it appears in a
              general article. Each record carries its own verification status.
            </p>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
