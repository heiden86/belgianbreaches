import type { Metadata } from 'next';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card, Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { listThreatActors } from '@/lib/db/queries/entities';
import { formatDateShort } from '@/lib/utils/dates';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.groups.metaTitle,
    description: t.groups.metaDescription,
    alternates: alternatesFor(locale, '/groups'),
  };
}

export default async function GroupsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const actors = (await listThreatActors()).filter((actor) => actor.incidentCount > 0);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.groups.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{t.groups.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">{t.groups.lede}</p>
      </header>

      {actors.length === 0 ? (
        <EmptyState title={t.groups.emptyTitle} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {actors.map((actor) => (
            <Card key={actor.id} className="relative p-4 transition-colors hover:border-white/[0.16]">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[15px] font-medium text-mist-100">
                  <Link
                    href={localePath(locale, `/groups/${actor.slug}`)}
                    className="after:absolute after:inset-0"
                  >
                    {actor.name}
                  </Link>
                </h2>
                <span className="numeric shrink-0 text-lg text-accent-500">
                  {actor.incidentCount}
                </span>
              </div>

              {actor.aliases.length > 0 ? (
                <p className="mt-2 truncate text-xs text-mist-500">
                  {t.groups.alsoKnownAs} {actor.aliases.join(', ')}
                </p>
              ) : null}

              <p className="mt-3 line-clamp-2 text-sm text-mist-400">{actor.description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {actor.sectors.slice(0, 2).map((sector) => (
                  <Badge key={sector}>{sector}</Badge>
                ))}
                <span className="numeric ml-auto text-xs text-mist-500">
                  {formatDateShort(actor.lastActivityAt, locale)}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Container>
  );
}
