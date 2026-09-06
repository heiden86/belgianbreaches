import type { Metadata } from 'next';
import { Globe2 } from 'lucide-react';

import { CHART_COLORS } from '@/components/charts/chart-theme';
import { RankingBars } from '@/components/charts/ranking-bars';
import { IncidentCard } from '@/components/incidents/incident-card';
import { entityScopeLabel } from '@/i18n/vocabulary';
import { Card, Container, SectionHeading } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { countryName } from '@/config/countries';
import { getDictionary, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { getCrossBorderStats } from '@/lib/db/queries/cross-border';
import { listIncidents } from '@/lib/db/queries/incidents';
import type { EntityScope } from '@/types';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.crossBorder.metaTitle,
    description: t.crossBorder.metaDescription,
    alternates: alternatesFor(locale, '/cross-border'),
  };
}

export default async function CrossBorderPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  const [stats, records] = await Promise.all([
    getCrossBorderStats(),
    listIncidents({ status: 'PUBLISHED', foreignParent: true }, { page: 1, perPage: 24 }),
  ]);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.crossBorder.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">
          {t.crossBorder.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">{t.crossBorder.lede}</p>
      </header>

      <div
        className="mb-8 flex max-w-3xl gap-3 rounded border border-warning-500/35 bg-warning-500/[0.07] p-4"
        role="note"
      >
        <Globe2 className="mt-0.5 size-4 shrink-0 text-warning-500" aria-hidden />
        <p className="text-sm leading-relaxed text-mist-200">{t.crossBorder.caveat}</p>
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <p className="label-xs mb-2">{t.crossBorder.whyTitle}</p>
          <p className="text-sm leading-relaxed text-mist-400">{t.crossBorder.whyBody}</p>
        </Card>
        <Card className="p-5">
          <p className="label-xs mb-2">{t.crossBorder.limitsTitle}</p>
          <p className="text-sm leading-relaxed text-mist-400">{t.crossBorder.limitsBody}</p>
        </Card>
      </div>

      {stats.organisationsWithForeignParent === 0 ? (
        <EmptyState
          title={t.crossBorder.emptyTitle}
          description={t.crossBorder.emptyDescription}
        />
      ) : (
        <>
          <p className="mb-6 text-sm text-mist-400">
            <span className="numeric text-mist-200">
              {t.crossBorder.statsOrganisations(stats.organisationsWithForeignParent)}
            </span>{' '}
            ·{' '}
            <span className="numeric">
              {t.crossBorder.statsRecords(
                stats.recordsWithForeignParent,
                stats.publishedTotal,
              )}
            </span>
          </p>

          <div className="mb-8 grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <SectionHeading eyebrow={t.statistics.mix} title={t.crossBorder.byCountryTitle} />
              <RankingBars
                data={stats.byCountry.map((bucket) => ({
                  key: bucket.key,
                  label: countryName(bucket.key, locale) ?? bucket.key,
                  value: bucket.value,
                  color: CHART_COLORS.info,
                }))}
              />
            </Card>

            <Card className="p-5">
              <SectionHeading eyebrow={t.statistics.editorial} title={t.crossBorder.byScopeTitle} />
              <RankingBars
                data={stats.byScope.map((bucket) => ({
                  key: bucket.key,
                  label: entityScopeLabel(
                    bucket.key === 'UNASSESSED' ? null : (bucket.key as EntityScope),
                    locale,
                  ),
                  // An unassessed record is grey rather than coloured: it is not
                  // a finding, and colouring it like one would let the chart
                  // suggest a split nobody has actually made.
                  color:
                    bucket.key === 'BELGIAN_ENTITY'
                      ? CHART_COLORS.info
                      : bucket.key === 'GROUP'
                        ? CHART_COLORS.warning
                        : CHART_COLORS.neutral,
                  value: bucket.value,
                }))}
              />
            </Card>
          </div>

          <section>
            <SectionHeading
              eyebrow={`${records.total}`}
              title={t.crossBorder.recordsTitle}
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {records.items.map((incident) => (
                <IncidentCard key={incident.id} incident={incident} locale={locale} />
              ))}
            </div>
          </section>
        </>
      )}
    </Container>
  );
}
