import { AlertTriangle, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';
import { dataTypeLabel, IMPACT_BASIS_LABELS_BY_LOCALE } from '@/i18n/vocabulary';
import type { DataType, ImpactBasis } from '@/types';

/**
 * People-impacted figure and compromised-data categories.
 *
 * A figure is never shown without its basis: "5 300 people" from an extortion
 * post is the attacker's marketing, and presenting it like a confirmed count is
 * exactly the conflation this platform exists to avoid.
 */

/** `12 400` → `12.4K`, `1 200 000` → `1.2M`. Keeps KPI tiles on one line. */
export function formatImpact(value: number): string {
  if (value >= 1_000_000_000) return `${trim(value / 1_000_000_000)}Md`;
  if (value >= 1_000_000) return `${trim(value / 1_000_000)}M`;
  if (value >= 1_000) return `${trim(value / 1_000)}K`;
  return String(value);
}

function trim(value: number): string {
  return value >= 10 ? String(Math.round(value)) : value.toFixed(1).replace(/\.0$/, '');
}

const BASIS_TONE: Record<ImpactBasis, 'success' | 'warning' | 'info'> = {
  CONFIRMED: 'success',
  CLAIMED: 'warning',
  ESTIMATED: 'info',
};

export function ImpactFigure({
  peopleImpacted,
  basis,
  locale = DEFAULT_LOCALE,
  size = 'sm',
  className,
}: {
  peopleImpacted: number | null;
  basis: ImpactBasis | null;
  locale?: Locale;
  size?: 'sm' | 'lg';
  className?: string;
}) {
  if (peopleImpacted === null) return null;
  const t = getDictionary(locale);

  return (
    <span className={cn('flex items-center gap-2', className)}>
      <Users className={size === 'lg' ? 'size-4 text-mist-400' : 'size-3 text-mist-500'} aria-hidden />
      <span
        className={cn(
          'numeric text-mist-100',
          size === 'lg' ? 'text-2xl font-semibold' : 'text-sm',
        )}
      >
        {formatImpact(peopleImpacted)}
      </span>
      <span className={size === 'lg' ? 'text-sm text-mist-400' : 'text-xs text-mist-500'}>
        {peopleImpacted === 1 ? t.common.person : t.common.people}
      </span>
      {basis ? (
        <Badge tone={BASIS_TONE[basis]} title={IMPACT_BASIS_LABELS_BY_LOCALE[locale][basis]}>
          {IMPACT_BASIS_LABELS_BY_LOCALE[locale][basis]}
        </Badge>
      ) : null}
    </span>
  );
}

/** One-line explanation of where the figure comes from. */
export function ImpactBasisNote({
  basis,
  locale = DEFAULT_LOCALE,
}: {
  basis: ImpactBasis;
  locale?: Locale;
}) {
  const t = getDictionary(locale);
  return (
    <p className="text-xs leading-relaxed text-mist-500">
      {IMPACT_BASIS_LABELS_BY_LOCALE[locale][basis]}
      {basis === 'CLAIMED' ? ` — ${t.impact.basisNoteClaimed}` : null}
    </p>
  );
}

/**
 * The categories of data exposed. Names a kind of data, never a value — which
 * is what lets the platform describe a breach without republishing it.
 */
export function CompromisedData({
  dataTypes,
  locale = DEFAULT_LOCALE,
  className,
  max,
}: {
  dataTypes: DataType[];
  locale?: Locale;
  className?: string;
  max?: number;
}) {
  if (dataTypes.length === 0) return null;
  const t = getDictionary(locale);

  const shown = max ? dataTypes.slice(0, max) : dataTypes;
  const hidden = dataTypes.length - shown.length;
  const hasSpecial = dataTypes.some((type) => type.special);

  return (
    <div className={className}>
      <p className="label-xs mb-2 flex items-center gap-1.5">
        {hasSpecial ? (
          <AlertTriangle className="size-3 text-warning-500" aria-hidden />
        ) : null}
        {t.incident.compromisedData}
      </p>
      <ul className="flex flex-wrap gap-1.5">
        {shown.map((type) => (
          <li key={type.id}>
            <Badge tone={type.special ? 'warning' : 'neutral'}>{dataTypeLabel(type, locale)}</Badge>
          </li>
        ))}
        {hidden > 0 ? (
          <li>
            <Badge>+{hidden}</Badge>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
