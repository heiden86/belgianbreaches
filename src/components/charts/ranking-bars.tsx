import Link from 'next/link';

import { CHART_COLORS, type ChartDatum } from '@/components/charts/chart-theme';

/**
 * Horizontal ranking used for sectors, provinces, threat actors and the threat
 * pulse.
 *
 * Deliberately a *server* component built from CSS bars rather than a chart
 * library: it stays readable at any width, ships no client JavaScript, prints
 * its values as text, and — because it never crosses the client boundary — it
 * can accept an `hrefFor` function from the page that renders it.
 */
export function RankingBars({
  data,
  emptyLabel = 'No data for this period.',
  hrefFor,
}: {
  data: ChartDatum[];
  emptyLabel?: string;
  hrefFor?: (datum: ChartDatum) => string;
}) {
  if (data.length === 0) return <p className="py-6 text-sm text-mist-500">{emptyLabel}</p>;
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <ul className="space-y-2.5">
      {data.map((datum) => (
        <li key={datum.key} className="flex items-center gap-3 text-sm text-mist-300">
          <span className="w-40 shrink-0 truncate sm:w-56">
            {hrefFor ? (
              <Link href={hrefFor(datum)} className="hover:text-mist-100">
                {datum.label}
              </Link>
            ) : (
              datum.label
            )}
          </span>
          <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
            <span
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                width: `${(datum.value / max) * 100}%`,
                background: datum.color ?? CHART_COLORS.accent,
              }}
            />
          </span>
          <span className="numeric w-8 shrink-0 text-right text-mist-200">{datum.value}</span>
        </li>
      ))}
    </ul>
  );
}
