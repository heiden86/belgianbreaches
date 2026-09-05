import type { Metadata } from 'next';
import { Suspense } from 'react';

import { FilterBar } from '@/components/incidents/filter-bar';
import { IncidentCard } from '@/components/incidents/incident-card';
import { Container } from '@/components/ui/primitives';
import { EmptyState, LoadingSkeleton } from '@/components/ui/states';
import { Pagination } from '@/components/ui/pagination';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { listIncidents } from '@/lib/db/queries/incidents';
import { getFacets } from '@/lib/db/queries/search';
import { parseIncidentFilters, type RawSearchParams } from '@/lib/utils/search-params';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.incidents.metaTitle,
    description: t.incidents.metaDescription,
    alternates: alternatesFor(locale, '/incidents'),
  };
}

export default async function IncidentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const query = await searchParams;
  const { filters, page } = parseIncidentFilters(query);

  const [result, facets] = await Promise.all([
    listIncidents(filters, { page, perPage: 18 }),
    getFacets(),
  ]);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.incidents.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">
          {t.incidents.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">{t.incidents.lede}</p>
      </header>

      <Suspense fallback={<LoadingSkeleton rows={1} />}>
        <FilterBar facets={facets} locale={locale} />
      </Suspense>

      {result.items.length === 0 ? (
        <EmptyState title={t.incidents.emptyTitle} description={t.incidents.emptyDescription} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} locale={locale} />
          ))}
        </div>
      )}

      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        total={result.total}
        params={query}
        basePath={localePath(locale, '/incidents')}
        locale={locale}
      />
    </Container>
  );
}
