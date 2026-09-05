import Link from 'next/link';

import { pageHref, type RawSearchParams } from '@/lib/utils/search-params';
import { cn } from '@/lib/utils/cn';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';

/** Server-rendered pagination — no client JavaScript involved (spec §38). */
export function Pagination({
  page,
  pageCount,
  total,
  params,
  basePath,
  locale = DEFAULT_LOCALE,
}: {
  page: number;
  pageCount: number;
  total: number;
  params: RawSearchParams;
  basePath: string;
  locale?: Locale;
}) {
  const t = getDictionary(locale);

  if (pageCount <= 1) {
    return (
      <p className="mt-6 text-xs text-mist-500">
        <span className="numeric">{total}</span>{' '}
        {total === 1 ? t.pagination.record : t.pagination.records}
      </p>
    );
  }

  const pages = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b);

  return (
    <nav className="mt-6 flex items-center justify-between gap-4" aria-label={t.pagination.label}>
      <p className="numeric text-xs text-mist-500">
        {t.pagination.summary(page, pageCount, total)}
      </p>
      <ul className="flex items-center gap-1">
        {page > 1 ? (
          <li>
            <Link
              href={pageHref(params, page - 1, basePath)}
              className="rounded border border-white/10 px-2.5 py-1.5 text-xs text-mist-300 hover:border-white/25"
              rel="prev"
            >
              {t.pagination.previous}
            </Link>
          </li>
        ) : null}
        {pages.map((value) => (
          <li key={value}>
            <Link
              href={pageHref(params, value, basePath)}
              aria-current={value === page ? 'page' : undefined}
              className={cn(
                'numeric rounded border px-2.5 py-1.5 text-xs',
                value === page
                  ? 'border-accent-500/50 bg-accent-500/10 text-accent-400'
                  : 'border-white/10 text-mist-400 hover:border-white/25',
              )}
            >
              {value}
            </Link>
          </li>
        ))}
        {page < pageCount ? (
          <li>
            <Link
              href={pageHref(params, page + 1, basePath)}
              className="rounded border border-white/10 px-2.5 py-1.5 text-xs text-mist-300 hover:border-white/25"
              rel="next"
            >
              {t.pagination.next}
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
