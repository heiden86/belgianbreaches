import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ExternalLink, MapPin } from 'lucide-react';

import {
  IncidentStatus,
  IncidentTypeBadge,
  SeverityBadge,
  SourceBadge,
  TRUST_LABELS,
} from '@/components/incidents/status-badges';
import { IncidentCard } from '@/components/incidents/incident-card';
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
import { resolveIncidentImage } from '@/lib/media/image-priority';
import { formatDateNumeric, formatDateShort } from '@/lib/utils/dates';
import { jsonLdText } from '@/lib/utils/json-ld';
import {
  INCIDENT_TYPE_LABELS,
  SEVERITY_LABELS,
  VERIFICATION_STATUS_DESCRIPTIONS,
  VERIFICATION_STATUS_LABELS,
} from '@/types';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const incident = await getIncidentBySlug(slug);
  if (!incident || incident.status !== 'PUBLISHED') {
    return { title: 'Incident not found', robots: { index: false, follow: false } };
  }

  const image = resolveIncidentImage(incident);
  return {
    title: incident.title,
    description: incident.shortDescription,
    alternates: { canonical: `/incidents/${incident.slug}` },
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

export default async function IncidentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const incident = await getIncidentBySlug(slug);
  if (!incident || incident.status !== 'PUBLISHED') notFound();

  const org = incident.organization;
  const actor = incident.threatActor;
  const image = resolveIncidentImage(incident);
  const isClaim = incident.verificationStatus === 'CLAIMED';
  // The confidence grid only says something useful while a record still rests
  // on a claim. Once an official source has confirmed or closed it, rating the
  // claim would be arguing with a settled question.
  const showsConfidence = ['CLAIMED', 'REPORTED', 'DISPUTED'].includes(
    incident.verificationStatus,
  );

  const related = await listIncidents(
    {
      status: 'PUBLISHED',
      ...(org ? { organisationSlug: org.slug } : { types: [incident.incidentType] }),
    },
    { page: 1, perPage: 4 },
  );
  const relatedItems = related.items.filter((item) => item.id !== incident.id).slice(0, 3);

  // Schema.org Article (spec §39), built from our own record — never from feed
  // markup — and serialised through the escaping helper.
  const structuredData = jsonLdText({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: incident.title,
    description: incident.shortDescription,
    datePublished: incident.publishedAt?.toISOString(),
    dateModified: incident.updatedAt.toISOString(),
    about: org ? { '@type': 'Organization', name: org.name } : undefined,
    publisher: { '@type': 'Organization', name: 'BelgianBreaches' },
  });

  return (
    <>
      <script type="application/ld+json">{structuredData}</script>

      {/* -------------------------------- Hero ------------------------------- */}
      <section className="border-b border-white/[0.07]">
        <Container className="py-10">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-mist-500">
            <Link href="/incidents" className="hover:text-mist-200">
              Incidents
            </Link>
            <span className="mx-2">/</span>
            <span className="text-mist-400">{incident.slug}</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <IncidentTypeBadge type={incident.incidentType} />
                <IncidentStatus status={incident.verificationStatus} size="md" />
                <SeverityBadge severity={incident.severity} />
                {showsConfidence ? (
                  <ClaimConfidenceBadge confidence={incident.claimConfidence} />
                ) : null}
                {incident.isFixture ? <Badge tone="intel">Demo data</Badge> : null}
              </div>

              <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-mist-100 sm:text-4xl">
                {incident.title}
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-mist-400">
                {org ? (
                  <span className="flex items-center gap-2">
                    <OrganizationLogo name={org.name} logoUrl={org.logoUrl} size={22} />
                    <Link href={`/organisations/${org.slug}`} className="hover:text-accent-500">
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
                {org?.sector ? <span>{org.sector}</span> : null}
                <time
                  className="numeric"
                  dateTime={(incident.attackDate ?? incident.publishedAt)?.toISOString()}
                >
                  {formatDateShort(incident.attackDate ?? incident.publishedAt)}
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
              <p className="text-sm leading-relaxed text-mist-200">
                This incident is currently based on a ransomware-group claim and has not been
                independently confirmed.
              </p>
            </div>
          ) : null}

          <section>
            <SectionHeading eyebrow="Summary" title="What is known" />
            <p className="text-[15px] leading-relaxed text-mist-300">{incident.shortDescription}</p>
            {incident.description ? (
              <p className="mt-4 text-[15px] leading-relaxed text-mist-400">
                {incident.description}
              </p>
            ) : null}
          </section>

          <section>
            <SectionHeading eyebrow="Chronology" title="Timeline" />
            <ol className="space-y-0">
              {[
                { label: 'Attack date', date: incident.attackDate },
                { label: 'Discovered / first recorded', date: incident.discoveredDate },
                { label: 'Published on BelgianBreaches', date: incident.publishedAt },
                { label: 'Last editorial update', date: incident.updatedAt },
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
              eyebrow={`${incident.sources.length} ${incident.sources.length === 1 ? 'source' : 'sources'}`}
              title="Sources"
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
                      <span className="numeric">{formatDateShort(source.publishedAt)}</span>
                      <span>{TRUST_LABELS[source.sourceType]}</span>
                      {source.isPrimary ? <span className="text-accent-500">Primary</span> : null}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <SourceBadge trust={source.sourceType} />
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="flex items-center gap-1 text-xs text-mist-400 hover:text-accent-500"
                    >
                      Open <ExternalLink className="size-3" aria-hidden />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-mist-500">
              BelgianBreaches links to reporting and official communication only. It never links to
              leak sites and never republishes exfiltrated data.
            </p>
          </section>

          {relatedItems.length > 0 ? (
            <section>
              <SectionHeading eyebrow="Related" title="Other records" />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {relatedItems.map((item) => (
                  <IncidentCard key={item.id} incident={item} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="label-xs mb-3">Information</p>
            <dl>
              <FactRow label="Incident">{INCIDENT_TYPE_LABELS[incident.incidentType]}</FactRow>
              <FactRow label="Threat actor">
                {actor ? (
                  <Link href={`/groups/${actor.slug}`} className="hover:text-accent-500">
                    {actor.name}
                  </Link>
                ) : (
                  '—'
                )}
              </FactRow>
              <FactRow label="Organisation">
                {org ? (
                  <Link href={`/organisations/${org.slug}`} className="hover:text-accent-500">
                    {org.name}
                  </Link>
                ) : (
                  '—'
                )}
              </FactRow>
              <FactRow label="Sector">{org?.sector ?? '—'}</FactRow>
              <FactRow label="Location">
                {[incident.city, incident.province].filter(Boolean).join(', ') || 'Belgium'}
              </FactRow>
              <FactRow label="Attack date">{formatDateNumeric(incident.attackDate)}</FactRow>
              <FactRow label="Discovered">{formatDateNumeric(incident.discoveredDate)}</FactRow>
              <FactRow label="Status">
                {VERIFICATION_STATUS_LABELS[incident.verificationStatus]}
              </FactRow>
              <FactRow label="Severity">{SEVERITY_LABELS[incident.severity]}</FactRow>
              {incident.peopleImpacted !== null ? (
                <FactRow label="People impacted">
                  <ImpactFigure
                    peopleImpacted={incident.peopleImpacted}
                    basis={incident.peopleImpactedBasis}
                    className="justify-end"
                  />
                </FactRow>
              ) : null}
              {incident.dataVolume ? (
                <FactRow label="Claimed volume">{incident.dataVolume}</FactRow>
              ) : null}
              {incident.servicesImpacted ? (
                <FactRow label="Services impacted">{incident.servicesImpacted}</FactRow>
              ) : null}
            </dl>
          </Card>

          {incident.dataTypes.length > 0 ? (
            <Card className="p-4">
              <CompromisedData dataTypes={incident.dataTypes} />
              <p className="mt-3 text-xs leading-relaxed text-mist-500">
                Categories of data reported as exposed. BelgianBreaches names the kind of data
                involved and never reproduces any value from a breach.
              </p>
            </Card>
          ) : null}

          {incident.peopleImpacted !== null && incident.peopleImpactedBasis ? (
            <Card className="p-4">
              <p className="label-xs mb-2">People impacted</p>
              <ImpactFigure
                peopleImpacted={incident.peopleImpacted}
                basis={incident.peopleImpactedBasis}
                size="lg"
              />
              <div className="mt-2">
                <ImpactBasisNote basis={incident.peopleImpactedBasis} />
              </div>
            </Card>
          ) : null}

          {showsConfidence ? (
            <Card className="p-4">
              <ClaimConfidenceBreakdown
                confidence={incident.claimConfidence}
                signals={incident.claimSignals}
              />
            </Card>
          ) : null}

          <Card className="p-4">
            <p className="label-xs mb-2">
              What “{VERIFICATION_STATUS_LABELS[incident.verificationStatus]}” means
            </p>
            <p className="text-sm leading-relaxed text-mist-400">
              {VERIFICATION_STATUS_DESCRIPTIONS[incident.verificationStatus]}
            </p>
            <Link
              href="/methodology"
              className="mt-3 inline-block text-xs text-accent-500 hover:underline"
            >
              Full methodology →
            </Link>
          </Card>

          {incident.tags.length > 0 ? (
            <Card className="p-4">
              <p className="label-xs mb-3">Tags</p>
              <ul className="flex flex-wrap gap-2">
                {incident.tags.map((tag) => (
                  <li key={tag.id}>
                    <Link href={`/incidents?tag=${tag.slug}`}>
                      <Badge>{tag.name}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card className="p-4">
            <p className="label-xs mb-2">Something wrong?</p>
            <p className="text-sm text-mist-400">
              Corrections are welcome and are processed by a human editor.
            </p>
            <Link
              href={`/report-error?incident=${incident.slug}`}
              className="mt-3 inline-block text-xs text-accent-500 hover:underline"
            >
              Report an error →
            </Link>
          </Card>
        </aside>
      </Container>
    </>
  );
}
