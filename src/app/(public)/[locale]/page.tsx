import type { Metadata } from 'next';
import Link from 'next/link';
import { Activity, ArrowUpRight } from 'lucide-react';

import { IncidentCard } from '@/components/incidents/incident-card';
import { Card, Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { listIncidents } from '@/lib/db/queries/incidents';
import { getLiveSnapshot } from '@/lib/db/queries/live';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';

/**
 * The homepage is the register.
 *
 * It has been three things. A billboard over five counters, two of them empty,
 * above records that had not moved since September. Then the collection console
 * itself, which was the right correction at the time — the site said "EN DIRECT"
 * while nothing had been collected for three and a half months, and showing the
 * pipeline's own state made that impossible to hide again.
 *
 * But the console shows a queue of raw items in arrival order, and arrival order
 * is not editorial order. With the collectors working, the top of the homepage
 * was whichever awareness feed had posted most recently: a reader looking for
 * Belgian breaches met six Safeonweb articles about recycling an old laptop,
 * with the ransomware listings pushed below the fold. Two hundred items waiting
 * and five published records is an operator's screen, not a reader's.
 *
 * So the records lead, and the console keeps its page at /live with a strip here
 * pointing to it. The pipeline's state stays one click away and visible from the
 * header, which is what made it honest; it just no longer speaks first.
 *
 * Rendered per request: the strip reports collection as it stands, and a cached
 * "collected in the last 24 hours" is a worse lie than no figure at all.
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

  const [reviewed, snapshot] = await Promise.all([
    listIncidents({ status: 'PUBLISHED' }, { page: 1, perPage: 12 }),
    getLiveSnapshot(1),
  ]);

  return (
    <Container className="space-y-10 py-8 sm:py-10">
      <header className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-mist-500">
          {t.home.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-mist-100 sm:text-4xl">
          {t.home.titleLine1} {t.home.titleLine2}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-mist-400">{t.home.lede}</p>
      </header>

      <section aria-labelledby="latest-heading">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="latest-heading" className="text-lg font-semibold text-mist-100">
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

      {/*
        The collectors, in one line. Not a teaser for the console but a standing
        answer to "is this thing still running", which is the question the
        console was promoted to the homepage to answer in the first place.
      */}
      <Link
        href={localePath(locale, '/live')}
        className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-white/10 px-4 py-3 text-sm transition-colors duration-200 hover:border-accent-500/40"
      >
        <Activity className="size-4 shrink-0 text-accent-500" aria-hidden />
        <span className="font-medium text-mist-100">{t.home.liveStripTitle}</span>
        <span className="text-mist-400">{t.home.liveStripBody(snapshot.counts.collected24h)}</span>
        <span className="ml-auto flex items-center gap-1 text-mist-400">
          {t.home.openLiveFeed} <ArrowUpRight className="size-3.5" aria-hidden />
        </span>
      </Link>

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
