import type { Metadata } from 'next';
import { ExternalLink } from 'lucide-react';

import { FeedHealth } from '@/components/admin/feed-health';
import { SourceBadge } from '@/components/incidents/status-badges';
import { Card, Container } from '@/components/ui/primitives';
import { getSourceItemStats, listSources } from '@/lib/db/queries/sources';
import { formatRelative } from '@/lib/utils/dates';
import { getDictionary, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.sources.metaTitle,
    description: t.sources.metaDescription,
    alternates: alternatesFor(locale, '/sources'),
  };
}

export default async function SourcesPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const [sources, stats] = await Promise.all([listSources(), getSourceItemStats()]);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.sources.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{t.sources.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">{t.sources.lede}</p>
      </header>

      <div className="grid gap-3 lg:grid-cols-2">
        {sources.map((source) => {
          const stat = stats.get(source.id);
          return (
            <Card key={source.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[15px] font-medium text-mist-100">{source.name}</h2>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-mist-500">
                    {source.type} · {source.connector}
                    {source.language ? ` · ${source.language}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <SourceBadge trust={source.trustLevel} locale={locale} />
                  <FeedHealth source={source} />
                </div>
              </div>

              {source.description ? (
                <p className="mt-3 text-sm leading-relaxed text-mist-400">{source.description}</p>
              ) : null}

              <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-3">
                <div>
                  <dt className="label-xs">{t.sources.items}</dt>
                  <dd className="numeric text-sm text-mist-200">{stat?.itemCount ?? 0}</dd>
                </div>
                <div>
                  <dt className="label-xs">{t.sources.lastSync}</dt>
                  <dd className="text-sm text-mist-200">
                    {formatRelative(source.lastSuccessAt, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="label-xs">{t.sources.interval}</dt>
                  <dd className="numeric text-sm text-mist-200">
                    {source.pollInterval > 0
                      ? t.sources.minutes(source.pollInterval)
                      : t.common.none}
                  </dd>
                </div>
              </dl>

              {source.baseUrl ? (
                <a
                  href={source.baseUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-3 inline-flex items-center gap-1 text-xs text-accent-500 hover:underline"
                >
                  {new URL(source.baseUrl).hostname}
                  <ExternalLink className="size-3" aria-hidden />
                </a>
              ) : null}
            </Card>
          );
        })}
      </div>
    </Container>
  );
}
