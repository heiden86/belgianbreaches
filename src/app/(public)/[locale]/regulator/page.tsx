import type { Metadata } from 'next';
import { ExternalLink, Scale } from 'lucide-react';

import { CHART_COLORS } from '@/components/charts/chart-theme';
import { RankingBars } from '@/components/charts/ranking-bars';
import { Badge } from '@/components/ui/badge';
import { Card, Container, SectionHeading } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { getDictionary, resolveLocale, type Locale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { getRegulatorStats, listRegulatorItems } from '@/lib/db/queries/raw-items';
import { formatDateShort } from '@/lib/utils/dates';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.regulator.metaTitle,
    description: t.regulator.metaDescription,
    alternates: alternatesFor(locale, '/regulator'),
  };
}

/** The authority's own act names, mapped to the reader's language. */
function kindLabel(kind: string, locale: Locale): string {
  const t = getDictionary(locale).regulator;
  switch (kind) {
    case 'SUBSTANCE':
      return t.kindSubstance;
    case 'SETTLEMENT':
      return t.kindSettlement;
    case 'DISMISSED':
      return t.kindDismissed;
    case 'WARNING':
      return t.kindWarning;
    case 'REPRIMAND':
      return t.kindReprimand;
    case 'DECISION':
      return t.kindDecision;
    case 'COURT_JUDGEMENT':
      return t.kindCourt;
    default:
      return t.kindOther;
  }
}

function payloadText(payload: unknown, key: string): string | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const value = (payload as Record<string, unknown>)[key];
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

export default async function RegulatorPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const [items, stats] = await Promise.all([listRegulatorItems(60), getRegulatorStats()]);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.regulator.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">
          {t.regulator.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">{t.regulator.lede}</p>
      </header>

      <div className="mb-6 flex max-w-3xl gap-3 rounded border border-info-500/35 bg-info-500/[0.07] p-4" role="note">
        <Scale className="mt-0.5 size-4 shrink-0 text-info-500" aria-hidden />
        <div>
          <p className="mb-1.5 text-sm font-medium text-mist-100">
            {t.regulator.notIncidentsTitle}
          </p>
          <p className="text-sm leading-relaxed text-mist-300">{t.regulator.notIncidentsBody}</p>
        </div>
      </div>

      {stats.total > 0 ? (
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <Card className="p-5">
            <SectionHeading eyebrow={t.statistics.volume} title={t.regulator.perYear} />
            <RankingBars
              data={stats.byYear.map((bucket) => ({
                key: bucket.key,
                label: bucket.key || t.regulator.yearUnknown,
                value: bucket.value,
                color: CHART_COLORS.info,
              }))}
            />
          </Card>

          <Card className="p-5">
            <SectionHeading eyebrow={t.statistics.mix} title={t.regulator.byKind} />
            <RankingBars
              data={stats.byKind.map((bucket) => ({
                key: bucket.key,
                label: kindLabel(bucket.key, locale),
                value: bucket.value,
                color: bucket.key === 'DISMISSED' ? CHART_COLORS.neutral : CHART_COLORS.intel,
              }))}
            />
          </Card>
        </div>
      ) : null}

      <p className="numeric mb-3 text-sm text-mist-400">{t.regulator.total(stats.total)}</p>

      {items.length === 0 ? (
        <EmptyState
          title={t.regulator.emptyTitle}
          description={t.regulator.emptyDescription}
        />
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            const kind = payloadText(item.rawPayload, 'decision_kind') ?? 'OTHER';
            const number = payloadText(item.rawPayload, 'decision_number');

            return (
              <li key={item.id}>
                <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-[15px] leading-snug text-mist-100">{item.title}</p>
                    {item.description ? (
                      <p className="mt-1 line-clamp-2 text-sm text-mist-400">{item.description}</p>
                    ) : null}
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mist-500">
                      <span className="numeric">
                        {formatDateShort(item.publishedAt ?? item.discoveredAt, locale)}
                      </span>
                      {number ? <span className="numeric">n° {number}</span> : null}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    <Badge tone={kind === 'DISMISSED' ? 'neutral' : 'intel'}>
                      {kindLabel(kind, locale)}
                    </Badge>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="flex items-center gap-1 text-xs text-mist-400 hover:text-accent-500"
                    >
                      {t.regulator.openOriginal}
                      <ExternalLink className="size-3" aria-hidden />
                    </a>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-6 max-w-3xl text-xs leading-relaxed text-mist-500">
        {t.regulator.sourceNote}
      </p>
    </Container>
  );
}
