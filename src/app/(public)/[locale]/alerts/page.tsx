import type { Metadata } from 'next';
import { ExternalLink } from 'lucide-react';

import { SourceBadge } from '@/components/incidents/status-badges';
import { Card, Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { getDictionary, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { listAlertItems } from '@/lib/db/queries/raw-items';
import { formatDateShort } from '@/lib/utils/dates';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.alerts.metaTitle,
    description: t.alerts.metaDescription,
    alternates: alternatesFor(locale, '/alerts'),
  };
}

export default async function AlertsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const alerts = await listAlertItems(60);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.alerts.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{t.alerts.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">{t.alerts.lede}</p>
      </header>

      {alerts.length === 0 ? (
        <EmptyState title={t.alerts.emptyTitle} description={t.alerts.emptyDescription} />
      ) : (
        <ul className="space-y-2">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[15px] leading-snug text-mist-100">{alert.title}</p>
                  {alert.description ? (
                    <p className="mt-1 line-clamp-2 text-sm text-mist-400">{alert.description}</p>
                  ) : null}
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mist-500">
                    <span className="numeric">
                      {formatDateShort(alert.publishedAt ?? alert.discoveredAt, locale)}
                    </span>
                    <span>{alert.source?.name ?? t.common.unknownSource}</span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {alert.source ? (
                    <SourceBadge trust={alert.source.trustLevel} locale={locale} />
                  ) : null}
                  <a
                    href={alert.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex items-center gap-1 text-xs text-mist-400 hover:text-accent-500"
                  >
                    {t.common.open} <ExternalLink className="size-3" aria-hidden />
                  </a>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
