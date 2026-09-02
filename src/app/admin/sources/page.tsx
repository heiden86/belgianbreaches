import Link from 'next/link';
import { Trash2 } from 'lucide-react';

import { removeSource, toggleSource } from '@/app/admin/actions';
import { FeedHealth } from '@/components/admin/feed-health';
import { SourceForm, TestConnectionButton } from '@/components/admin/source-forms';
import { SyncSourceButton } from '@/components/admin/sync-buttons';
import { SourceBadge } from '@/components/incidents/status-badges';
import { Button, Card, SectionHeading } from '@/components/ui/primitives';
import { requireAdmin } from '@/lib/auth/guard';
import { getSourceById, getSourceItemStats, listSources } from '@/lib/db/queries/sources';
import { formatRelative } from '@/lib/utils/dates';

export const dynamic = 'force-dynamic';

export default async function AdminSourcesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin('/admin/sources');
  const params = await searchParams;
  const raw = params.edit;
  const editId = Array.isArray(raw) ? raw[0] : raw;

  const [sources, stats, editing] = await Promise.all([
    listSources(),
    getSourceItemStats(),
    editId ? getSourceById(editId) : Promise.resolve(null),
  ]);

  return (
    <>
      <header className="mb-5">
        <p className="label-xs mb-2">Collection</p>
        <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Sources</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">
          Enable, disable, test and synchronise feeds. Feed URLs are validated against the SSRF
          guard before they are stored, so private and loopback addresses are refused.
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-3">
          {sources.map((source) => {
            const stat = stats.get(source.id);
            return (
              <Card key={source.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-[15px] font-medium text-mist-100">{source.name}</h2>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-mist-500">
                      {source.slug} · {source.connector}
                    </p>
                    {source.feedUrl ? (
                      <p className="mt-1 truncate font-mono text-[11px] text-mist-500">
                        {source.feedUrl}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <SourceBadge trust={source.trustLevel} />
                    <FeedHealth source={source} />
                  </div>
                </div>

                {source.lastErrorMessage ? (
                  <p className="mt-3 rounded border border-critical-500/30 bg-critical-500/[0.06] p-2 text-xs text-critical-500">
                    {source.lastErrorMessage} ({source.consecutiveErrors} consecutive)
                  </p>
                ) : null}

                <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-3 sm:grid-cols-4">
                  <div>
                    <dt className="label-xs">Items</dt>
                    <dd className="numeric text-sm text-mist-200">{stat?.itemCount ?? 0}</dd>
                  </div>
                  <div>
                    <dt className="label-xs">Last run</dt>
                    <dd className="text-sm text-mist-200">{formatRelative(source.lastRunAt)}</dd>
                  </div>
                  <div>
                    <dt className="label-xs">Last success</dt>
                    <dd className="text-sm text-mist-200">{formatRelative(source.lastSuccessAt)}</dd>
                  </div>
                  <div>
                    <dt className="label-xs">Interval</dt>
                    <dd className="numeric text-sm text-mist-200">{source.pollInterval} min</dd>
                  </div>
                </dl>

                <div className="mt-3 flex flex-wrap items-start gap-2 border-t border-white/[0.06] pt-3">
                  <TestConnectionButton sourceId={source.id} />
                  <SyncSourceButton sourceId={source.id} />
                  <form action={toggleSource}>
                    <input type="hidden" name="id" value={source.id} />
                    <Button type="submit" className="text-xs">
                      {source.enabled ? 'Disable' : 'Enable'}
                    </Button>
                  </form>
                  <Link
                    href={`/admin/sources?edit=${source.id}`}
                    className="rounded border border-white/10 px-3 py-2 text-xs text-mist-300 hover:border-white/25"
                  >
                    Edit
                  </Link>
                  <form action={removeSource}>
                    <input type="hidden" name="id" value={source.id} />
                    <Button type="submit" variant="danger" className="text-xs">
                      <Trash2 className="size-3.5" aria-hidden />
                    </Button>
                  </form>
                </div>
              </Card>
            );
          })}
        </div>

        <Card className="h-fit p-5">
          <SectionHeading
            eyebrow={editing ? 'Edit' : 'Add'}
            title={editing ? editing.name : 'New source'}
            action={
              editing ? (
                <Link href="/admin/sources" className="text-xs text-mist-400 hover:text-mist-100">
                  Cancel
                </Link>
              ) : undefined
            }
          />
          <SourceForm key={editing?.id ?? 'new'} source={editing ?? undefined} />
        </Card>
      </div>
    </>
  );
}
