import { SyncAllButton } from '@/components/admin/sync-buttons';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { requireAdmin } from '@/lib/auth/guard';
import { countRecentRuns, listIngestionRuns } from '@/lib/db/queries/sources';
import { formatDateTime, formatRelative } from '@/lib/utils/dates';

export const dynamic = 'force-dynamic';

export default async function IngestionPage() {
  await requireAdmin('/admin/ingestion');
  const [runs, recent] = await Promise.all([listIngestionRuns(60), countRecentRuns(24)]);

  return (
    <>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs mb-2">Pipeline</p>
          <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Ingestion runs</h1>
          <p className="mt-2 max-w-2xl text-sm text-mist-400">
            {recent.ok} successful and {recent.failed} failed runs in the last 24 hours. A failing
            source never stops the others.
          </p>
        </div>
        <SyncAllButton />
      </header>

      {runs.length === 0 ? (
        <EmptyState
          title="No ingestion run recorded"
          description="Trigger one above, run npm run ingest, or call POST /api/cron/ingest with the CRON_SECRET."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <caption className="sr-only">Ingestion runs, newest first</caption>
            <thead>
              <tr className="border-b border-white/[0.08] text-left">
                <Th>Started</Th>
                <Th>Source</Th>
                <Th>Status</Th>
                <Th>Fetched</Th>
                <Th>Created</Th>
                <Th>Duplicates</Th>
                <Th>Duration</Th>
                <Th>Error</Th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.id} className="border-b border-white/[0.05] last:border-0">
                  <td className="px-3 py-2.5">
                    <span className="numeric text-xs text-mist-400">
                      {formatDateTime(run.startedAt)}
                    </span>
                    <span className="block text-[11px] text-mist-500">
                      {formatRelative(run.startedAt)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-mist-200">{run.sourceName}</td>
                  <td className="px-3 py-2.5">
                    <Badge
                      tone={
                        run.status === 'SUCCESS'
                          ? 'success'
                          : run.status === 'ERROR'
                            ? 'critical'
                            : 'warning'
                      }
                    >
                      {run.status}
                    </Badge>
                  </td>
                  <td className="numeric px-3 py-2.5 text-mist-300">{run.itemsFetched}</td>
                  <td className="numeric px-3 py-2.5 text-mist-300">{run.itemsCreated}</td>
                  <td className="numeric px-3 py-2.5 text-mist-300">{run.duplicates}</td>
                  <td className="numeric px-3 py-2.5 text-xs text-mist-500">
                    {run.durationMs ? `${run.durationMs} ms` : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-critical-500">
                    {run.errorMessage ?? ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th scope="col" className="label-xs px-3 py-2.5 font-normal">
      {children}
    </th>
  );
}
