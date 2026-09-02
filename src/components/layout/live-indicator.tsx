import { cn } from '@/lib/utils/cn';
import { formatRelative } from '@/lib/utils/dates';

/** LIVE dot + last synchronisation time + active source count (spec §18). */
export function LiveIndicator({
  lastSyncAt,
  activeSources,
  className,
}: {
  lastSyncAt: Date | null;
  activeSources: number;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-5 gap-y-2 text-xs', className)}>
      <span className="flex items-center gap-2">
        <span className="live-dot inline-block size-2 rounded-full bg-success-500" aria-hidden />
        <span className="font-mono uppercase tracking-[0.16em] text-success-500">Live</span>
      </span>
      <span className="text-mist-500">
        Last sync{' '}
        <span className="numeric text-mist-300">{formatRelative(lastSyncAt)}</span>
      </span>
      <span className="text-mist-500">
        <span className="numeric text-mist-300">{activeSources}</span> active sources
      </span>
    </div>
  );
}
