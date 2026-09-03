import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { IncidentCard } from '@/components/incidents/incident-card';
import { Badge } from '@/components/ui/badge';
import { Card, Container, FactRow, SectionHeading } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { getThreatActorBySlug } from '@/lib/db/queries/entities';
import { listIncidents } from '@/lib/db/queries/incidents';
import { formatDateShort } from '@/lib/utils/dates';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const actor = await getThreatActorBySlug(slug);
  if (!actor) return { title: 'Threat actor not found' };
  return {
    title: actor.name,
    description: `Claims recorded against Belgian organisations by ${actor.name}.`,
    alternates: { canonical: `/groups/${actor.slug}` },
  };
}

export default async function GroupPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const actor = await getThreatActorBySlug(slug);
  if (!actor) notFound();

  const incidents = await listIncidents(
    { status: 'PUBLISHED', threatActorSlug: actor.slug },
    { page: 1, perPage: 30 },
  );
  if (incidents.total === 0) notFound();

  const dates = incidents.items
    .map((incident) => incident.attackDate ?? incident.publishedAt)
    .filter((date): date is Date => date instanceof Date)
    .sort((a, b) => a.getTime() - b.getTime());

  const sectors = [
    ...new Set(
      incidents.items
        .map((incident) => incident.organization?.sector)
        .filter((sector): sector is string => Boolean(sector)),
    ),
  ];

  return (
    <Container className="py-10">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-mist-500">
        <Link href="/groups" className="hover:text-mist-200">
          Threat actors
        </Link>
        <span className="mx-2">/</span>
        <span className="text-mist-400">{actor.slug}</span>
      </nav>

      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{actor.name}</h1>
        {actor.aliases.length > 0 ? (
          <p className="mt-2 text-sm text-mist-500">aka {actor.aliases.join(', ')}</p>
        ) : null}
        {actor.description ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mist-400">
            {actor.description}
          </p>
        ) : null}
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <SectionHeading
            eyebrow={`${incidents.total} Belgian ${incidents.total === 1 ? 'record' : 'records'}`}
            title="Linked incidents"
          />
          {incidents.items.length === 0 ? (
            <EmptyState title="No Belgian record linked to this group" />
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
              <FactRow label="Belgian claims">{incidents.total}</FactRow>
              <FactRow label="First in database">
                {formatDateShort(dates[0] ?? actor.firstSeenAt)}
              </FactRow>
              <FactRow label="Last activity">
                {formatDateShort(dates[dates.length - 1] ?? null)}
              </FactRow>
              <FactRow label="Known aliases">
                {actor.aliases.length > 0 ? actor.aliases.join(', ') : '—'}
              </FactRow>
            </dl>
          </Card>

          {sectors.length > 0 ? (
            <Card className="p-4">
              <p className="label-xs mb-3">Targeted sectors</p>
              <ul className="flex flex-wrap gap-2">
                {sectors.map((sector) => (
                  <li key={sector}>
                    <Badge>{sector}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card className="p-4">
            <p className="text-xs leading-relaxed text-mist-500">
              A listing by this group is a claim, not a confirmed compromise. BelgianBreaches does
              not publish leak-site addresses or any link that would facilitate access to stolen
              data.
            </p>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
