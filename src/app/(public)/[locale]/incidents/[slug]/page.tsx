import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ExternalLink, MapPin } from 'lucide-react';

import {
  IncidentStatus,
  IncidentTypeBadge,
  SeverityBadge,
  SourceBadge,
  trustLabel,
} from '@/components/incidents/status-badges';
import { IncidentCard } from '@/components/incidents/incident-card';
import { EditorialTrail } from '@/components/incidents/editorial-trail';
import { CrossBorderNote } from '@/components/incidents/cross-border';
import { Nis2Note } from '@/components/incidents/nis2-note';
import { RedactedRecord } from '@/components/incidents/redaction-notice';
import { RegulatorLinks } from '@/components/incidents/regulator-links';
import {
  ClaimConfidenceBadge,
  ClaimConfidenceBreakdown,
} from '@/components/incidents/claim-confidence';
import {
  CompromisedData,
  ImpactBasisNote,
  ImpactFigure,
} from '@/components/incidents/impact';
import { Badge } from '@/components/ui/badge';
import { GeneratedVisual, OrganizationLogo } from '@/components/ui/media';
import { Card, Container, FactRow, SectionHeading } from '@/components/ui/primitives';
import { getIncidentBySlug, listIncidents } from '@/lib/db/queries/incidents';
import { listRegulatorLinks } from '@/lib/db/queries/regulator-links';
import { resolveIncidentImage } from '@/lib/media/image-priority';
import { formatDateNumeric, formatDateShort } from '@/lib/utils/dates';
import { jsonLdText } from '@/lib/utils/json-ld';
import { localizeIncident } from '@/lib/editorial/localize';
import { getDictionary, localePath, resolveLocale, LOCALE_TAGS } from '@/i18n';
import { labelForStoredSector, sectorFromLabel } from '@/config/sectors';
import { alternatesFor } from '@/i18n/metadata';
import {
  INCIDENT_TYPE_LABELS_BY_LOCALE,
  SEVERITY_LABELS_BY_LOCALE,
  VERIFICATION_DESCRIPTIONS,
  VERIFICATION_LABELS,
} from '@/i18n/vocabulary';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const found = await getIncidentBySlug(slug);
  const incident = found ? localizeIncident(found, locale) : null;

  // A withdrawn record keeps its address and answers 200, but it must not keep
  // its place in an index: the title and description that made it findable are
  // the very things the withdrawal removed.
  if (incident?.status === 'REDACTED') {
    return {
      title: getDictionary(locale).redaction.metaTitle,
      robots: { index: false, follow: false },
    };
  }

  if (!incident || incident.status !== 'PUBLISHED') {
    return {
      title: getDictionary(locale).incident.notFound,
      robots: { index: false, follow: false },
    };
  }

  const image = resolveIncidentImage(incident);
  return {
    title: incident.title,
    description: incident.shortDescription,
    alternates: alternatesFor(locale, `/incidents/${incident.slug}`),
    openGraph: {
      type: 'article',
      title: incident.title,
      description: incident.shortDescription,
      publishedTime: incident.publishedAt?.toISOString(),
      ...(image ? { images: [{ url: image.url }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: incident.title,
      description: incident.shortDescription,
    },
  };
}

export default async function IncidentPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const t = getDictionary(locale);
  const found = await getIncidentBySlug(slug);
  if (!found) notFound();
  // Imported records are written in the register's language, not the reader's.
  const incident = localizeIncident(found, locale);

  // Withdrawn, not deleted. Returning 404 here would tell a reader arriving
  // from a link or a citation only that we would rather they had not come.
  if (incident.status === 'REDACTED') {
    return <RedactedRecord incident={incident} locale={locale} />;
  }

  if (incident.status !== 'PUBLISHED') notFound();

  const org = incident.organization;
  const sectorSlug = sectorFromLabel(org?.sector);
  const sectorName = labelForStoredSector(org?.sector ?? null, locale);
  const actor = incident.threatActor;
  const image = resolveIncidentImage(incident);
  const isClaim = incident.verificationStatus === 'CLAIMED';
  // The confidence grid only says something useful while a record still rests
  // on a claim. Once an official source has confirmed or closed it, rating the
  // claim would be arguing with a settled question.
  const showsConfidence = ['CLAIMED', 'REPORTED', 'DISPUTED'].includes(
    incident.verificationStatus,
  );

  const [related, regulatorLinks] = await Promise.all([
    listIncidents(
      {
        status: 'PUBLISHED',
        ...(org ? { organisationSlug: org.slug } : { types: [incident.incidentType] }),
      },
      { page: 1, perPage: 4 },
    ),
    // Read here rather than hydrated in listIncidents: it is a detail-page
    // concern, and every listing on the site would otherwise pay for it.
    listRegulatorLinks(incident.id),
  ]);
  const relatedItems = related.items.filter((item) => item.id !== incident.id).slice(0, 3);

  // Schema.org Article (spec §39), built from our own record — never from feed
  // markup — and serialised through the escaping helper.
  const structuredData = jsonLdText({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: incident.title,
    description: incident.shortDescription,
    datePublished: incident.publishedAt?.toISOString(),
    dateModified: (incident.updates[0]?.publishedAt ?? incident.updatedAt).toISOString(),
    about: org ? { '@type': 'Organization', name: org.name } : undefined,
    inLanguage: LOCALE_TAGS[locale],
    publisher: { '@type': 'Organization', name: 'BelgianBreaches' },
  });

  return (
    <>
      <script type="application/ld+json">{structuredData}</script>

      {/* -------------------------------- Hero ------------------------------- */}
      <section className="border-b border-white/[0.07]">
        <Container className="py-10">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-mist-500">
            <Link href={localePath(locale, '/incidents')} className="hover:text-mist-200">
              {t.incident.breadcrumb}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-mist-400">{incident.slug}</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <IncidentTypeBadge type={incident.incidentType} locale={locale} />
                <IncidentStatus status={incident.verificationStatus} locale={locale} size="md" />
                <SeverityBadge severity={incident.severity} locale={locale} />
                {showsConfidence ? (
                  <ClaimConfidenceBadge confidence={incident.claimConfidence} locale={locale} />
                ) : null}
                {incident.isFixture ? <Badge tone="intel">{t.incident.demoData}</Badge> : null}
              </div>

              <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-mist-100 sm:text-4xl">
                {incident.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-mist-400">
                {org ? (
                  <span className="flex items-center gap-2">
                    <OrganizationLogo name={org.name} logoUrl={org.logoUrl} size={22} />
                    <Link
                      href={localePath(locale, `/organisations/${org.slug}`)}
                      className="hover:text-accent-500"
                    >
                      {org.name}
                    </Link>
                  </span>
                ) : null}
                {incident.city ? (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-3.5" aria-hidden />
                    {[incident.city, incident.province].filter(Boolean).join(', ')}
                  </span>
                ) : null}
                {sectorName ? <span>{sectorName}</span> : null}
                <time
                  className="numeric"
                  dateTime={(incident.attackDate ?? incident.publishedAt)?.toISOString()}
                >
                  {formatDateShort(incident.attackDate ?? incident.publishedAt, locale)}
                </time>
              </div>
            </div>

            <div className="lg:w-[320px] lg:justify-self-end">
              {image ? (
                <img
                  src={image.url}
                  alt=""
                  className="aspect-[16/10] w-full rounded border border-white/10 object-cover"
                />
              ) : (
                <GeneratedVisual
                  organisation={org?.name ?? incident.title}
                  incidentType={incident.incidentType}
                  city={incident.city}
                  date={incident.attackDate ?? incident.publishedAt}
                  className="aspect-[16/10] w-full"
                />
              )}
              {image ? (
                <p className="mt-2 text-[11px] text-mist-500">
                  Image referenced from its original source ({image.origin.replace('-', ' ')}). Not
                  re-hosted.
                </p>
              ) : null}
            </div>
          </div>
        </Container>
      </section>

      <Container className="grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-8">
          {isClaim ? (
            <div
              className="flex gap-3 rounded border border-warning-500/35 bg-warning-500/[0.07] p-4"
              role="note"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning-500" aria-hidden />
              <p className="text-sm leading-relaxed text-mist-200">{t.incident.claimBanner}</p>
            </div>
          ) : null}

          <section>
            <SectionHeading eyebrow={t.incident.summary} title={t.incident.whatIsKnown} />
            <p className="text-[15px] leading-relaxed text-mist-300">{incident.shortDescription}</p>
            {incident.description ? (
              <p className="mt-4 text-[15px] leading-relaxed text-mist-400">
                {incident.description}
              </p>
            ) : null}
            {/*
              The limit the source put on its own account, kept where the
              account is rather than in a footnote. "The cause has not been
              given" is the part a reader needs in order to read everything
              above it correctly, and it is the first thing lost when a record
              is summarised onward.
            */}
            {incident.sourceCaveat ? (
              <p className="mt-4 border-l-2 border-amber-500/40 pl-3 text-sm leading-relaxed text-mist-400">
                <span className="font-medium text-mist-200">{t.incident.sourceCaveat} : </span>
                {incident.sourceCaveat}
              </p>
            ) : null}
          </section>

          <EditorialTrail updates={incident.updates} locale={locale} />

          <section>
            <SectionHeading eyebrow={t.incident.chronology} title={t.incident.timeline} />
            <ol className="space-y-0">
              {[
                { label: t.incident.attackDate, date: incident.attackDate },
                { label: t.incident.discovered, date: incident.discoveredDate },
                { label: t.incident.publishedOn, date: incident.publishedAt },
                { label: t.incident.lastUpdate, date: incident.updatedAt },
              ]
                .filter((entry) => entry.date)
                .map((entry) => (
                  <li
                    key={entry.label}
                    className="relative flex gap-4 border-l border-white/[0.08] py-3 pl-5"
                  >
                    <span
                      className="absolute -left-[3px] top-[18px] size-[5px] rounded-full bg-accent-500"
                      aria-hidden
                    />
                    <time className="numeric w-24 shrink-0 text-xs text-mist-500">
                      {formatDateNumeric(entry.date)}
                    </time>
                    <span className="text-sm text-mist-300">{entry.label}</span>
                  </li>
                ))}
            </ol>
          </section>

          <section>
            <SectionHeading
              eyebrow={`${incident.sources.length} ${
                incident.sources.length === 1 ? t.common.source : t.common.sources
              }`}
              title={t.incident.sourcesHeading}
            />
            <ul className="space-y-2">
              {incident.sources.map((source) => (
                <li
                  key={source.id}
                  className="surface flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm text-mist-200">{source.title}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mist-500">
                      <span>{source.sourceName ?? 'External source'}</span>
                      <span className="numeric">
                        {formatDateShort(source.publishedAt, locale)}
                      </span>
                      <span>{trustLabel(source.sourceType, locale)}</span>
                      {source.isPrimary ? (
                        <span className="text-accent-500">{t.incident.primary}</span>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <SourceBadge trust={source.sourceType} locale={locale} />
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="flex items-center gap-1 text-xs text-mist-400 hover:text-accent-500"
                    >
                      {t.common.open} <ExternalLink className="size-3" aria-hidden />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-mist-500">{t.incident.sourcesNote}</p>
          </section>

          <RegulatorLinks links={regulatorLinks} locale={locale} />

          {relatedItems.length > 0 ? (
            <section>
              <SectionHeading eyebrow={t.incident.related} title={t.incident.otherRecords} />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {relatedItems.map((item) => (
                  <IncidentCard key={item.id} incident={item} locale={locale} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="label-xs mb-3">{t.incident.information}</p>
            <dl>
              <FactRow label={t.incident.incidentType}>
                {INCIDENT_TYPE_LABELS_BY_LOCALE[locale][incident.incidentType]}
              </FactRow>
              <FactRow label={t.incident.threatActor}>
                {actor ? (
                  <Link
                    href={localePath(locale, `/groups/${actor.slug}`)}
                    className="hover:text-accent-500"
                  >
                    {actor.name}
                  </Link>
                ) : (
                  t.common.none
                )}
              </FactRow>
              <FactRow label={t.incident.organisation}>
                {org ? (
                  <Link
                    href={localePath(locale, `/organisations/${org.slug}`)}
                    className="hover:text-accent-500"
                  >
                    {org.name}
                  </Link>
                ) : (
                  t.common.none
                )}
              </FactRow>
              <FactRow label={t.incident.sector}>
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
              <FactRow label={t.incident.location}>
                {[incident.city, incident.province].filter(Boolean).join(', ') || t.common.belgium}
              </FactRow>
              <FactRow label={t.incident.attackDate}>
                {formatDateNumeric(incident.attackDate)}
              </FactRow>
              <FactRow label={t.incident.discoveredShort}>
                {formatDateNumeric(incident.discoveredDate)}
              </FactRow>
              <FactRow label={t.incident.status}>
                {VERIFICATION_LABELS[locale][incident.verificationStatus]}
              </FactRow>
              <FactRow label={t.incident.severity}>
                {SEVERITY_LABELS_BY_LOCALE[locale][incident.severity]}
              </FactRow>
              {incident.peopleImpacted !== null ? (
                <FactRow label={t.incident.peopleImpacted}>
                  <ImpactFigure
                    peopleImpacted={incident.peopleImpacted}
                    basis={incident.peopleImpactedBasis}
                    locale={locale}
                    className="justify-end"
                  />
                </FactRow>
              ) : null}
              {incident.dataVolume ? (
                <FactRow label={t.incident.claimedVolume}>{incident.dataVolume}</FactRow>
              ) : null}
              {incident.servicesImpacted ? (
                <FactRow label={t.incident.servicesImpacted}>{incident.servicesImpacted}</FactRow>
              ) : null}
            </dl>
          </Card>

          {incident.dataTypes.length > 0 ? (
            <Card className="p-4">
              <CompromisedData dataTypes={incident.dataTypes} locale={locale} />
              <p className="mt-3 text-xs leading-relaxed text-mist-500">
                {t.incident.compromisedDataNote}
              </p>
              <Link
                href={localePath(locale, '/after-a-breach')}
                className="mt-3 inline-block text-xs text-accent-500 hover:underline"
              >
                {t.nav.afterBreach} →
              </Link>
            </Card>
          ) : null}

          {incident.peopleImpacted !== null && incident.peopleImpactedBasis ? (
            <Card className="p-4">
              <p className="label-xs mb-2">{t.incident.peopleImpacted}</p>
              <ImpactFigure
                peopleImpacted={incident.peopleImpacted}
                basis={incident.peopleImpactedBasis}
                locale={locale}
                size="lg"
              />
              <div className="mt-2">
                <ImpactBasisNote basis={incident.peopleImpactedBasis} locale={locale} />
              </div>
            </Card>
          ) : null}

          {showsConfidence ? (
            <Card className="p-4">
              <ClaimConfidenceBreakdown
                confidence={incident.claimConfidence}
                signals={incident.claimSignals}
                locale={locale}
              />
            </Card>
          ) : null}

          <Card className="p-4">
            <p className="label-xs mb-2">
              {t.incident.whatStatusMeans(VERIFICATION_LABELS[locale][incident.verificationStatus])}
            </p>
            <p className="text-sm leading-relaxed text-mist-400">
              {VERIFICATION_DESCRIPTIONS[locale][incident.verificationStatus]}
            </p>
            <Link
              href={localePath(locale, '/methodology')}
              className="mt-3 inline-block text-xs text-accent-500 hover:underline"
            >
              {t.incident.fullMethodology} →
            </Link>
          </Card>

          <CrossBorderNote
            organisation={org}
            entityScope={incident.entityScope}
            locale={locale}
          />

          <Nis2Note sectorSlug={sectorSlug} locale={locale} />

          {incident.tags.length > 0 ? (
            <Card className="p-4">
              <p className="label-xs mb-3">{t.incident.tags}</p>
              <ul className="flex flex-wrap gap-2">
                {incident.tags.map((tag) => (
                  <li key={tag.id}>
                    <Link href={localePath(locale, `/incidents?tag=${tag.slug}`)}>
                      <Badge>{tag.name}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card className="p-4">
            <p className="label-xs mb-2">{t.incident.somethingWrong}</p>
            <p className="text-sm text-mist-400">{t.incident.correctionsWelcome}</p>
            <Link
              href={localePath(locale, `/report-error?incident=${incident.slug}`)}
              className="mt-3 inline-block text-xs text-accent-500 hover:underline"
            >
              {t.incident.reportAnError} →
            </Link>
          </Card>
        </aside>
      </Container>
    </>
  );
}
