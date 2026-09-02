import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

import { FeedHealth, sourceHealth } from '@/components/admin/feed-health';
import { SyncAllButton } from '@/components/admin/sync-buttons';
import { Card, SectionHeading } from '@/components/ui/primitives';
import { requireAdmin } from '@/lib/auth/guard';
import { listIncidents } from '@/lib/db/queries/incidents';
import { countPossibleDuplicates, countRawByStatus } from '@/lib/db/queries/raw-items';
import { listIngestionRuns, listSources } from '@/lib/db/queries/sources';
import { formatRelative } from '@/lib/utils/dates';
import { isSameUtcDay } from '@/lib/utils/dates';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  await requireAdmin('/admin');

  const [statuses, duplicates, sources, runs, published] = await Promise.all([
    countRawByStatus(),
    countPossibleDuplicates(),
    listSources(),
    listIngestionRuns(8),
    listIncidents({ status: 'PUBLISHED' }, { page: 1, perPage: 50 }),
  ]);

  const now = new Date();
  const publishedToday = published.items.filter(
    (incident) => incident.publishedAt && isSameUtcDay(incident.publishedAt, now),
  ).length;

  const enabled = sources.filter((source) => source.enabled && source.connector !== 'manual');
  const failing = enabled.filter((source) => source.consecutiveErrors > 0);
  const degraded = enabled.filter((source) => sourceHealth(source) === 'DEGRADED');

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs mb-2">Administration</p>
          <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Dashboard</h1>
        </div>
        <SyncAllButton />
      </header>

      {degraded.length > 0 ? (
        <div
          className="mb-4 flex items-start gap-3 rounded border border-critical-500/35 bg-critical-500/[0.07] p-4"
          role="alert"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-critical-500" aria-hidden />
          <div className="text-sm text-mist-200">
            <p className="font-medium text-critical-500">Source degraded</p>
            <p className="mt-1 text-mist-400">
              {degraded.map((source) => source.name).join(', ')} failed repeatedly.{' '}
              <Link href="/admin/sources" className="text-accent-500 hover:underline">
                Inspect sources →
              </Link>
            </p>
          </div>
        </div>
      ) : null}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Metric label="Items waiting review" value={statuses.NEW} href="/admin/inbox?status=new" />
        <Metric label="Feeds OK" value={enabled.length - failing.length} href="/admin/sources" />
        <Metric label="Feed errors" value={failing.length} href="/admin/sources" tone="critical" />
        <Metric label="Published today" value={publishedToday} href="/admin/incidents" />
        <Metric
          label="Possible duplicates"
          value={duplicates}
          href="/admin/inbox?duplicates=1"
          tone="warning"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionHeading
            eyebrow="Pipeline"
            title="Recent ingestion runs"
            action={
              <Link href="/admin/ingestion" className="text-xs text-accent-500 hover:underline">
                All runs →
              </Link>
            }
          />
          {runs.length === 0 ? (
            <p className="py-6 text-sm text-mist-500">
              No ingestion run yet. Use “Sync all sources” above or run{' '}
              <code className="rounded bg-white/[0.05] px-1">npm run ingest</code>.
            </p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {runs.map((run) => (
                <li key={run.id} className="flex items-center justify-between gap-4 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-mist-200">{run.sourceName}</p>
                    <p className="numeric text-xs text-mist-500">
                      {run.itemsFetched} items · {run.itemsCreated} new · {run.duplicates} dupes
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={
                        run.status === 'ERROR'
                          ? 'font-mono text-[11px] uppercase text-critical-500'
                          : 'font-mono text-[11px] uppercase text-success-500'
                      }
                    >
                      {run.status}
                    </p>
                    <p className="text-xs text-mist-500">{formatRelative(run.startedAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <SectionHeading
            eyebrow="Health"
            title="Sources"
            action={
              <Link href="/admin/sources" className="text-xs text-accent-500 hover:underline">
                Manage →
              </Link>
            }
          />
          <ul className="divide-y divide-white/[0.06]">
            {sources.map((source) => (
              <li key={source.id} className="flex items-center justify-between gap-4 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm text-mist-200">{source.name}</p>
                  <p className="text-xs text-mist-500">
                    {source.lastErrorMessage ?? `Last success ${formatRelative(source.lastSuccessAt)}`}
                  </p>
                </div>
                <FeedHealth source={source} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

function Metric({
  label,
  value,
  href,
  tone,
}: {
  label: string;
  value: number;
  href: string;
  tone?: 'critical' | 'warning';
}) {
  return (
    <Link href={href}>
      <Card className="p-4 transition-colors hover:border-white/[0.16]">
        <p className="label-xs">{label}</p>
        <p
          className={
            tone === 'critical' && value > 0
              ? 'numeric mt-2 text-3xl font-semibold text-critical-500'
              : tone === 'warning' && value > 0
                ? 'numeric mt-2 text-3xl font-semibold text-warning-500'
                : 'numeric mt-2 text-3xl font-semibold text-mist-100'
          }
        >
          {value}
        </p>
      </Card>
    </Link>
  );
}
