import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import { IncidentCard } from '@/components/incidents/incident-card';
import { LiveConsole } from '@/components/dashboard/live-console';
import { Card, Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { listIncidents } from '@/lib/db/queries/incidents';
import { buildLivePayload } from '@/lib/live/payload';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';

/**
 * The homepage is the collection console.
 *
 * It used to open on a billboard and five counters, two of which were empty,
 * above a feed of records that had not moved since September — the site said
 * "EN DIRECT" while nothing had been collected for three and a half months.
 * So the first thing a visitor now sees is the state of the pipeline itself:
 * when it last ran, which feeds answered, and what has just arrived.
 *
 * Rendered per request, and the payload is built by the same function that
 * serves `/api/live`, so what the server paints and what the first poll
 * replaces it with are the same thing.
 */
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

  const [live, reviewed] = await Promise.all([
    buildLivePayload(),
    listIncidents({ status: 'PUBLISHED' }, { page: 1, perPage: 6 }),
  ]);

  return (
    <Container className="space-y-10 py-8 sm:py-10">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100 sm:text-4xl">
          {t.live.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-mist-400">{t.live.lede}</p>
      </header>

      <LiveConsole initial={live} locale={locale} />

      <section aria-labelledby="reviewed-heading">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="reviewed-heading" className="text-lg font-semibold text-mist-100">
            {t.home.latestIncidents}
          </h2>
          <Link
            href={localePath(locale, '/incidents')}
            className="flex items-center gap-1 text-sm text-mist-400 transition-colors duration-200 hover:text-accent-500"
          >
            {t.home.allIncidents} <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        {reviewed.items.length === 0 ? (
          <EmptyState title={t.home.emptyTitle} description={t.home.emptyDescription} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reviewed.items.map((incident) => (
              <IncidentCard key={incident.id} incident={incident} locale={locale} />
            ))}
          </div>
        )}
      </section>

      <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-sm font-semibold text-mist-100">{t.home.editorialPrinciple}</p>
          <p className="text-sm leading-relaxed text-mist-400">{t.home.editorialBody}</p>
        </div>
        <Link
          href={localePath(locale, '/methodology')}
          className="shrink-0 rounded-lg border border-white/12 px-3 py-2 text-sm text-mist-200 transition-colors duration-200 hover:border-accent-500/40 hover:text-accent-500"
        >
          {t.home.readMethodology}
        </Link>
      </Card>
    </Container>
  );
}
