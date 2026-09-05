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
import { getDictionary, localePath, resolveLocale } from '@/i18n';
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
  const actor = await getThreatActorBySlug(slug);
  if (!actor) return { title: t.group.notFound };
  return {
    title: actor.name,
    description: t.group.description(actor.name),
    alternates: alternatesFor(locale, `/groups/${actor.slug}`),
  };
}

export default async function GroupPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const t = getDictionary(locale);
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
        <Link href={localePath(locale, '/groups')} className="hover:text-mist-200">
          {t.group.breadcrumb}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-mist-400">{actor.slug}</span>
      </nav>

      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{actor.name}</h1>
        {actor.aliases.length > 0 ? (
          <p className="mt-2 text-sm text-mist-500">
            {t.groups.alsoKnownAs} {actor.aliases.join(', ')}
          </p>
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
            eyebrow={t.group.recordsEyebrow(incidents.total)}
            title={t.group.linkedIncidents}
          />
          {incidents.items.length === 0 ? (
            <EmptyState title={t.group.emptyTitle} />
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
            <p className="label-xs mb-3">{t.group.profile}</p>
            <dl>
              <FactRow label={t.group.belgianClaims}>{incidents.total}</FactRow>
              <FactRow label={t.group.firstInDatabase}>
                {formatDateShort(dates[0] ?? actor.firstSeenAt, locale)}
              </FactRow>
              <FactRow label={t.group.lastActivity}>
                {formatDateShort(dates[dates.length - 1] ?? null, locale)}
              </FactRow>
              <FactRow label={t.group.knownAliases}>
                {actor.aliases.length > 0 ? actor.aliases.join(', ') : t.common.none}
              </FactRow>
            </dl>
          </Card>

          {sectors.length > 0 ? (
            <Card className="p-4">
              <p className="label-xs mb-3">{t.group.targetedSectors}</p>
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
            <p className="text-xs leading-relaxed text-mist-500">{t.group.caveat}</p>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
