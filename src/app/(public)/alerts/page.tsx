import type { Metadata } from 'next';
import { ExternalLink } from 'lucide-react';

import { SourceBadge } from '@/components/incidents/status-badges';
import { Card, Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { listAlertItems } from '@/lib/db/queries/raw-items';
import { formatDateShort } from '@/lib/utils/dates';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Alerts',
  description:
    'National advisories and public awareness warnings from the CCB and Safeonweb. Alerts are not Belgian incidents.',
  alternates: { canonical: '/alerts' },
};

export default async function AlertsPage() {
  const alerts = await listAlertItems(60);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">National feed</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">Alerts</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">
          Technical advisories and public awareness warnings collected from official Belgian
          sources. These are warnings about products, campaigns and vulnerabilities — they are
          deliberately kept out of the incident database unless an editor links them to a specific
          Belgian organisation.
        </p>
      </header>

      {alerts.length === 0 ? (
        <EmptyState
          title="No alert collected yet"
          description="Run npm run ingest to poll the CCB and Safeonweb feeds."
        />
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
                      {formatDateShort(alert.publishedAt ?? alert.discoveredAt)}
                    </span>
                    <span>{alert.source?.name ?? 'Unknown source'}</span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {alert.source ? <SourceBadge trust={alert.source.trustLevel} /> : null}
                  <a
                    href={alert.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex items-center gap-1 text-xs text-mist-400 hover:text-accent-500"
                  >
                    Open <ExternalLink className="size-3" aria-hidden />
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
