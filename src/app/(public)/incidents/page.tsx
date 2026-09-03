import type { Metadata } from 'next';
import { Suspense } from 'react';

import { FilterBar } from '@/components/incidents/filter-bar';
import { IncidentCard } from '@/components/incidents/incident-card';
import { Container } from '@/components/ui/primitives';
import { EmptyState, LoadingSkeleton } from '@/components/ui/states';
import { Pagination } from '@/components/ui/pagination';
import { listIncidents } from '@/lib/db/queries/incidents';
import { getFacets } from '@/lib/db/queries/search';
import { parseIncidentFilters, type RawSearchParams } from '@/lib/utils/search-params';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Incidents',
  description:
    'Every recorded cyber incident affecting a Belgian organisation, with its verification status and sources.',
  alternates: { canonical: '/incidents' },
};

export default async function IncidentsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const params = await searchParams;
  const { filters, page } = parseIncidentFilters(params);

  const [result, facets] = await Promise.all([
    listIncidents(filters, { page, perPage: 18 }),
    getFacets(),
  ]);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">Database</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">Incidents</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">
          Records are filtered and paginated on the server. Each entry shows whether it is a claim,
          a report or a confirmed incident.
        </p>
      </header>

      <Suspense fallback={<LoadingSkeleton rows={1} />}>
        <FilterBar facets={facets} />
      </Suspense>

      {result.items.length === 0 ? (
        <EmptyState
          title="No incident matches these filters"
          description="Try widening the period or clearing a filter."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} />
          ))}
        </div>
      )}

      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        total={result.total}
        params={params}
        basePath="/incidents"
      />
    </Container>
  );
}
