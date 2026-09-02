import { TrendingDown, TrendingUp } from 'lucide-react';

import { Sparkline } from '@/components/charts/charts';
import { cn } from '@/lib/utils/cn';

/** KpiCard (spec §18): value, evolution and an optional sparkline. */
export function KpiCard({
  label,
  value,
  delta,
  deltaLabel,
  sparkline,
  color,
  className,
}: {
  label: string;
  value: number | string;
  delta?: number | null;
  deltaLabel?: string;
  sparkline?: number[];
  color?: string;
  className?: string;
}) {
  const positive = typeof delta === 'number' && delta > 0;
  const negative = typeof delta === 'number' && delta < 0;

  return (
    <div className={cn('surface flex flex-col gap-3 p-4', className)}>
      <p className="label-xs">{label}</p>
      <p className="numeric text-3xl font-semibold leading-none text-mist-100 sm:text-4xl">
        {value}
      </p>

      {sparkline && sparkline.length > 1 ? (
        <Sparkline values={sparkline} color={color} />
      ) : null}

      {typeof delta === 'number' ? (
        <p
          className={cn(
            'flex items-center gap-1.5 text-xs',
            positive && 'text-critical-500',
            negative && 'text-success-500',
            !positive && !negative && 'text-mist-500',
          )}
        >
          {positive ? <TrendingUp className="size-3.5" aria-hidden /> : null}
          {negative ? <TrendingDown className="size-3.5" aria-hidden /> : null}
          {delta > 0 ? '+' : ''}
          {delta}% {deltaLabel ?? 'vs previous year'}
        </p>
      ) : deltaLabel ? (
        <p className="text-xs text-mist-500">{deltaLabel}</p>
      ) : null}
    </div>
  );
}
