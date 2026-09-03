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

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const org = await getOrganizationBySlug(slug);
  if (!org) return { title: 'Organisation not found' };
  return {
    title: org.name,
    description: `Recorded cyber incidents involving ${org.name}.`,
    alternates: { canonical: `/organisations/${org.slug}` },
  };
}

export default async function OrganisationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const org = await getOrganizationBySlug(slug);
  if (!org) notFound();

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
        <Link href="/organisations" className="hover:text-mist-200">
          Organisations
        </Link>
        <span className="mx-2">/</span>
        <span className="text-mist-400">{org.slug}</span>
      </nav>

      <header className="mb-8 flex flex-wrap items-start gap-5">
        <OrganizationLogo name={org.name} logoUrl={org.logoUrl} size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{org.name}</h1>
          <p className="mt-2 text-sm text-mist-400">
            {[org.sector, org.city, org.province].filter(Boolean).join(' · ') || 'Belgium'}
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
            eyebrow={`${incidents.total} ${incidents.total === 1 ? 'record' : 'records'}`}
            title="Incident history"
          />
          {incidents.items.length === 0 ? (
            <EmptyState title="No published incident for this organisation" />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {incidents.items.map((incident) => (
                <IncidentCard key={incident.id} incident={incident} />
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="label-xs mb-3">Profile</p>
            <dl>
              <FactRow label="Sector">{org.sector ?? '—'}</FactRow>
              <FactRow label="City">{org.city ?? '—'}</FactRow>
              <FactRow label="Province">{org.province ?? '—'}</FactRow>
              <FactRow label="Domain">{org.domain ?? '—'}</FactRow>
              <FactRow label="Incidents">{incidents.total}</FactRow>
            </dl>
            {org.website ? (
              <a
                href={org.website}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="mt-3 inline-flex items-center gap-1 text-xs text-accent-500 hover:underline"
              >
                Official website <ExternalLink className="size-3" aria-hidden />
              </a>
            ) : null}
          </Card>

          {sources.length > 0 ? (
            <Card className="p-4">
              <p className="label-xs mb-3">Latest sources</p>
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
                      {source.sourceName ?? 'External source'} · {formatDateShort(source.publishedAt)}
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
