import type { Metadata } from 'next';
import Link from 'next/link';

import { Card, Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { sectorBySlug, sectorLabel } from '@/config/sectors';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { listSectorSummaries } from '@/lib/db/queries/sectors';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.sectors.metaTitle,
    description: t.sectors.metaDescription,
    alternates: alternatesFor(locale, '/sectors'),
  };
}

export default async function SectorsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const summaries = await listSectorSummaries();
  const busiest = summaries[0]?.recordCount ?? 0;

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.sectors.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{t.sectors.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">{t.sectors.lede}</p>
      </header>

      {summaries.length === 0 ? (
        <EmptyState title={t.sectors.emptyTitle} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map((summary) => {
            const sector = sectorBySlug(summary.slug);
            if (!sector) return null;
            // Bars are relative to the busiest sector rather than to the total:
            // the question a reader has here is "compared with what", and a
            // share-of-total bar answers a different one.
            const share = busiest > 0 ? Math.round((summary.recordCount / busiest) * 100) : 0;

            return (
              <Card
                key={summary.slug}
                className="relative p-4 transition-colors hover:border-white/[0.16]"
              >
                <h2 className="text-[15px] font-medium text-mist-100">
                  <Link
                    href={localePath(locale, `/sectors/${summary.slug}`)}
                    className="after:absolute after:inset-0"
                  >
                    {sectorLabel(sector, locale)}
                  </Link>
                </h2>

                <span
                  className="mt-3 block h-1 overflow-hidden rounded-full bg-white/[0.05]"
                  aria-hidden
                >
                  <span
                    className="block h-full rounded-full bg-accent-500/70"
                    style={{ width: `${share}%` }}
                  />
                </span>

                <dl className="mt-3 grid grid-cols-3 gap-2">
                  <div>
                    <dt className="label-xs">{t.sectors.allHistory}</dt>
                    <dd className="numeric text-xl text-mist-100">{summary.recordCount}</dd>
                  </div>
                  <div>
                    <dt className="label-xs">{t.sectors.reviewedIncidents}</dt>
                    <dd className="numeric text-xl text-mist-300">{summary.incidentCount}</dd>
                  </div>
                  <div>
                    <dt className="label-xs">{t.sectors.unreviewedClaims}</dt>
                    <dd className="numeric text-xl text-mist-300">{summary.claimCount}</dd>
                  </div>
                </dl>
              </Card>
            );
          })}
        </div>
      )}

      <p className="mt-6 max-w-3xl text-xs leading-relaxed text-mist-500">{t.sectors.caveat}</p>
    </Container>
  );
}
