import { cn } from '@/lib/utils/cn';
import { formatRelative } from '@/lib/utils/dates';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';

/** LIVE dot + last synchronisation time + active source count (spec §18). */
export function LiveIndicator({
  lastSyncAt,
  activeSources,
  locale = DEFAULT_LOCALE,
  className,
}: {
  lastSyncAt: Date | null;
  activeSources: number;
  locale?: Locale;
  className?: string;
}) {
  const t = getDictionary(locale);
  return (
    <div className={cn('flex flex-wrap items-center gap-x-5 gap-y-2 text-xs', className)}>
      <span className="flex items-center gap-2">
        <span className="live-dot inline-block size-2 rounded-full bg-success-500" aria-hidden />
        <span className="font-mono uppercase tracking-[0.16em] text-success-500">
          {t.common.live}
        </span>
      </span>
      <span className="text-mist-500">
        {t.common.lastSync}{' '}
        <span className="numeric text-mist-300">{formatRelative(lastSyncAt, locale)}</span>
      </span>
      <span className="numeric text-mist-500">{t.common.activeSources(activeSources)}</span>
    </div>
  );
}
