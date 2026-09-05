import type { Metadata } from 'next';
import Link from 'next/link';
import { Scale } from 'lucide-react';

import { CHART_COLORS } from '@/components/charts/chart-theme';
import { RankingBars } from '@/components/charts/ranking-bars';
import { Badge } from '@/components/ui/badge';
import { Card, Container, SectionHeading } from '@/components/ui/primitives';
import { nis2Heading, nis2OutOfScopeReason, nis2Scope, nis2Verdicts } from '@/config/nis2';
import { sectorLabel } from '@/config/sectors';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { listSectorSummaries } from '@/lib/db/queries/sectors';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.nis2.metaTitle,
    description: t.nis2.metaDescription,
    alternates: alternatesFor(locale, '/nis2'),
  };
}

export default async function Nis2Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  const [summaries, verdicts] = await Promise.all([
    listSectorSummaries(),
    Promise.resolve(nis2Verdicts()),
  ]);
  const counts = new Map(summaries.map((entry) => [entry.slug, entry.incidentCount]));

  const listed = verdicts.filter((entry) => entry.mapping !== null);
  const unlisted = verdicts.filter((entry) => entry.mapping === null);

  // Folded in JS rather than in SQL: the annex mapping lives in config, and a
  // second copy of it inside a query would be a copy that can drift.
  const annexTotals = { I: 0, II: 0, none: 0 };
  for (const entry of verdicts) {
    const count = counts.get(entry.sector.slug) ?? 0;
    if (entry.mapping?.annex === 'I') annexTotals.I += count;
    else if (entry.mapping?.annex === 'II') annexTotals.II += count;
    else annexTotals.none += count;
  }
  const hasRecords = annexTotals.I + annexTotals.II + annexTotals.none > 0;

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.nis2.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{t.nis2.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">{t.nis2.lede}</p>
      </header>

      <div
        className="mb-8 flex max-w-3xl gap-3 rounded border border-info-500/35 bg-info-500/[0.07] p-4"
        role="note"
      >
        <Scale className="mt-0.5 size-4 shrink-0 text-info-500" aria-hidden />
        <div>
          <p className="mb-1.5 text-sm font-medium text-mist-100">{t.nis2.limitsTitle}</p>
          <p className="text-sm leading-relaxed text-mist-300">{t.nis2.limitsBody}</p>
        </div>
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <p className="label-xs mb-2">{t.nis2.whatItIsTitle}</p>
          <p className="text-sm leading-relaxed text-mist-400">{t.nis2.whatItIsBody}</p>
        </Card>
        <Card className="p-5">
          <p className="label-xs mb-2">{t.nis2.belgiumTitle}</p>
          <p className="text-sm leading-relaxed text-mist-400">{t.nis2.belgiumBody}</p>
        </Card>
        <Card className="p-5">
          <p className="label-xs mb-2">{t.nis2.deadlinesTitle}</p>
          <p className="text-sm leading-relaxed text-mist-400">{t.nis2.deadlinesBody}</p>
          <Link
            href={localePath(locale, '/after-a-breach')}
            className="mt-3 inline-block text-xs text-accent-500 hover:underline"
          >
            {t.nav.afterBreach} →
          </Link>
        </Card>
      </div>

      {hasRecords ? (
        <Card className="mb-8 p-5">
          <SectionHeading eyebrow={t.statistics.mix} title={t.nis2.breakdownTitle} />
          <RankingBars
            data={[
              {
                key: 'I',
                label: t.nis2.annexIFull,
                value: annexTotals.I,
                color: CHART_COLORS.info,
              },
              {
                key: 'II',
                label: t.nis2.annexIIFull,
                value: annexTotals.II,
                color: CHART_COLORS.intel,
              },
              {
                key: 'none',
                label: t.nis2.outOfScope,
                value: annexTotals.none,
                color: CHART_COLORS.neutral,
              },
            ]}
          />
          <p className="mt-3 text-xs leading-relaxed text-mist-500">{t.nis2.breakdownNote}</p>
        </Card>
      ) : null}

      <section className="mb-8">
        <SectionHeading eyebrow={t.nis2.tableAnnex} title={t.nis2.listedTitle} />
        <ul className="space-y-2">
          {listed.map(({ sector, mapping }) => {
            if (!mapping) return null;
            const count = counts.get(sector.slug) ?? 0;

            return (
              <li key={sector.slug}>
                <Card className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      {count > 0 ? (
                        <Link
                          href={localePath(locale, `/sectors/${sector.slug}`)}
                          className="text-[15px] text-mist-100 hover:text-accent-500"
                        >
                          {sectorLabel(sector, locale)}
                        </Link>
                      ) : (
                        <span className="text-[15px] text-mist-100">
                          {sectorLabel(sector, locale)}
                        </span>
                      )}
                      <Badge tone={mapping.annex === 'I' ? 'info' : 'neutral'}>
                        {mapping.annex === 'I' ? t.nis2.annexI : t.nis2.annexII}
                      </Badge>
                      <Badge tone="neutral">
                        {mapping.coverage === 'MAPPED'
                          ? t.nis2.coverageMapped
                          : t.nis2.coveragePartial}
                      </Badge>
                    </div>
                    <span className="numeric text-xs text-mist-500">
                      {count} {count === 1 ? t.pagination.record : t.pagination.records}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-mist-300">{nis2Heading(mapping, locale)}</p>
                  <p className="mt-1 text-xs leading-relaxed text-mist-500">
                    {nis2Scope(mapping, locale)}
                  </p>
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <SectionHeading eyebrow={t.nis2.outOfScope} title={t.nis2.unlistedTitle} />
        <p className="mb-3 max-w-3xl text-sm text-mist-400">{t.nis2.unlistedNote}</p>
        <ul className="space-y-2">
          {unlisted.map(({ sector }) => (
            <li key={sector.slug}>
              <Card className="p-4">
                <p className="text-[15px] text-mist-100">{sectorLabel(sector, locale)}</p>
                <p className="mt-1 text-xs leading-relaxed text-mist-500">
                  {nis2OutOfScopeReason(sector.slug, locale)}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
