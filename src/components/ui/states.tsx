import { AlertTriangle, Inbox } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

/** EmptyState / ErrorState / LoadingSkeleton (spec §53). */

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'surface flex flex-col items-center justify-center gap-3 px-6 py-14 text-center',
        className,
      )}
    >
      <Inbox className="size-6 text-mist-500" aria-hidden />
      <p className="text-sm font-medium text-mist-200">{title}</p>
      {description ? <p className="max-w-md text-sm text-mist-500">{description}</p> : null}
      {action}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description,
  className,
}: {
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded border border-critical-500/30 bg-critical-500/[0.06] px-6 py-12 text-center',
        className,
      )}
      role="alert"
    >
      <AlertTriangle className="size-6 text-critical-500" aria-hidden />
      <p className="text-sm font-medium text-mist-100">{title}</p>
      {description ? <p className="max-w-md text-sm text-mist-400">{description}</p> : null}
    </div>
  );
}

export function LoadingSkeleton({
  rows = 3,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className={cn('space-y-3', className)} aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-20 animate-pulse rounded border border-white/[0.06] bg-white/[0.03]"
        />
      ))}
    </div>
  );
}
