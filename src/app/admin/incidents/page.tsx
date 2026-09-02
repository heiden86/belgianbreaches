import Link from 'next/link';
import { Plus } from 'lucide-react';

import { IncidentTable } from '@/components/admin/incident-table';
import { ButtonLink } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { Pagination } from '@/components/ui/pagination';
import { requireAdmin } from '@/lib/auth/guard';
import { listIncidents } from '@/lib/db/queries/incidents';
import { cn } from '@/lib/utils/cn';
import { INCIDENT_STATUSES, type IncidentStatus } from '@/types';

export const dynamic = 'force-dynamic';

type Params = Record<string, string | string[] | undefined>;

export default async function AdminIncidentsPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireAdmin('/admin/incidents');
  const params = await searchParams;

  const raw = params.state;
  const stateParam = (Array.isArray(raw) ? raw[0] : raw)?.toUpperCase();
  const state = INCIDENT_STATUSES.find((value) => value === stateParam);
  const page = Math.max(1, Number(Array.isArray(params.page) ? params.page[0] : params.page) || 1);
  const created = Array.isArray(params.created) ? params.created[0] : params.created;

  const result = await listIncidents(state ? { status: state } : {}, { page, perPage: 25 });

  return (
    <>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs mb-2">Editorial</p>
          <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Incidents</h1>
        </div>
        <ButtonLink href="/admin/incidents/new" variant="primary">
          <Plus className="size-4" aria-hidden />
          New incident
        </ButtonLink>
      </header>

      {created ? (
        <p
          className="mb-4 rounded border border-success-500/35 bg-success-500/[0.07] p-3 text-sm text-mist-200"
          role="status"
        >
          Incident created:{' '}
          <Link href={`/incidents/${created}`} className="text-accent-500 hover:underline">
            /incidents/{created}
          </Link>
        </p>
      ) : null}

      <nav aria-label="Publication state" className="mb-4 flex flex-wrap gap-1">
        {[{ key: 'ALL', label: 'All', href: '/admin/incidents' }].concat(
          INCIDENT_STATUSES.map((value: IncidentStatus) => ({
            key: value,
            label: value,
            href: `/admin/incidents?state=${value.toLowerCase()}`,
          })),
        ).map((option) => (
          <Link
            key={option.key}
            href={option.href}
            className={cn(
              'rounded border px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em]',
              (state ?? 'ALL') === option.key
                ? 'border-accent-500/50 bg-accent-500/10 text-accent-400'
                : 'border-white/10 text-mist-500 hover:text-mist-200',
            )}
          >
            {option.label}
          </Link>
        ))}
      </nav>

      {result.items.length === 0 ? (
        <EmptyState
          title="No incident yet"
          description="Promote an item from the raw inbox, or create one by hand."
        />
      ) : (
        <IncidentTable incidents={result.items} />
      )}

      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        total={result.total}
        params={params}
        basePath="/admin/incidents"
      />
    </>
  );
}
