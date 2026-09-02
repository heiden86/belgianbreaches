import Link from 'next/link';

import { RawFeedCard } from '@/components/admin/raw-feed-card';
import { Card } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { Pagination } from '@/components/ui/pagination';
import { requireAdmin } from '@/lib/auth/guard';
import type { RawItemFilters } from '@/lib/db/filters';
import { listRawItems } from '@/lib/db/queries/raw-items';
import { listSources } from '@/lib/db/queries/sources';
import { RAW_ITEM_STATUSES, SOURCE_TYPES } from '@/types';

export const dynamic = 'force-dynamic';

type Params = Record<string, string | string[] | undefined>;

function one(params: Params, key: string): string | undefined {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

function dateBoundary(value: string | undefined, endOfDay = false): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export default async function InboxPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin('/admin/inbox');
  const params = await searchParams;

  const statusParam = one(params, 'status')?.toUpperCase();
  const status = RAW_ITEM_STATUSES.find((value) => value === statusParam);
  const allStatuses = statusParam === 'ALL';
  const duplicatesOnly = one(params, 'duplicates') === '1';
  const sourceSlug = one(params, 'source');
  const typeParam = one(params, 'type')?.toLowerCase();
  const sourceType = SOURCE_TYPES.find((value) => value === typeParam);
  const countryCode = one(params, 'country')?.trim().toUpperCase().slice(0, 8);
  const fromRaw = one(params, 'from');
  const toRaw = one(params, 'to');
  const search = one(params, 'q');
  const page = Math.max(1, Number(one(params, 'page')) || 1);

  const filters: RawItemFilters = {
    ...(allStatuses ? {} : status ? { statuses: [status] } : { statuses: ['NEW', 'REVIEWING'] }),
    ...(duplicatesOnly ? { possibleDuplicate: true } : {}),
    ...(sourceSlug ? { sourceSlug } : {}),
    ...(sourceType ? { sourceType } : {}),
    ...(countryCode ? { countryCode } : {}),
    ...(dateBoundary(fromRaw) ? { from: dateBoundary(fromRaw) } : {}),
    ...(dateBoundary(toRaw, true) ? { to: dateBoundary(toRaw, true) } : {}),
    ...(search ? { search } : {}),
  };

  const [result, sources] = await Promise.all([
    listRawItems(filters, { page, perPage: 18 }),
    listSources(),
  ]);

  return (
    <>
      <header className="mb-5">
        <p className="label-xs mb-2">Triage</p>
        <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Raw inbox</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">
          Everything the connectors collected, with the deterministic score that selected it. An
          item becomes an incident only when you promote it.
        </p>
      </header>

      <Card className="mb-4 p-4">
        <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          <FilterField label="Search">
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Title, text or domain"
              className={INPUT}
            />
          </FilterField>

          <FilterField label="Status">
            <select name="status" defaultValue={allStatuses ? 'all' : status?.toLowerCase() ?? ''} className={INPUT}>
              <option value="">Untreated</option>
              <option value="all">All statuses</option>
              {RAW_ITEM_STATUSES.map((value) => (
                <option key={value} value={value.toLowerCase()}>{value}</option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Source">
            <select name="source" defaultValue={sourceSlug ?? ''} className={INPUT}>
              <option value="">All sources</option>
              {sources.map((source) => (
                <option key={source.id} value={source.slug}>{source.name}</option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Source type">
            <select name="type" defaultValue={sourceType ?? ''} className={INPUT}>
              <option value="">All types</option>
              {SOURCE_TYPES.map((value) => (
                <option key={value} value={value}>{value.toUpperCase()}</option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Country">
            <input name="country" maxLength={8} defaultValue={countryCode} placeholder="BE" className={INPUT} />
          </FilterField>

          <FilterField label="Duplicate flag">
            <select name="duplicates" defaultValue={duplicatesOnly ? '1' : ''} className={INPUT}>
              <option value="">All items</option>
              <option value="1">Possible duplicates</option>
            </select>
          </FilterField>

          <FilterField label="Published from">
            <input type="date" name="from" defaultValue={fromRaw} className={INPUT} />
          </FilterField>

          <FilterField label="Published to">
            <input type="date" name="to" defaultValue={toRaw} className={INPUT} />
          </FilterField>

          <div className="flex items-end gap-2 sm:col-span-2">
            <button type="submit" className="rounded bg-accent-500 px-3 py-2 text-xs font-semibold text-ink-950 hover:bg-accent-400">
              Apply filters
            </button>
            <Link href="/admin/inbox" className="rounded border border-white/10 px-3 py-2 text-xs text-mist-400 hover:text-mist-100">
              Reset
            </Link>
          </div>
        </form>
      </Card>

      {result.items.length === 0 ? (
        <EmptyState
          title="Nothing to review"
          description="Run a synchronisation from the sources page, or widen the filters above."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {result.items.map((item) => (
            <RawFeedCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        total={result.total}
        params={params}
        basePath="/admin/inbox"
      />
    </>
  );
}

const INPUT =
  'w-full rounded border border-white/10 bg-ink-850 px-2.5 py-1.5 text-sm text-mist-100 placeholder:text-mist-500';

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="label-xs">{label}</span>
      {children}
    </label>
  );
}
