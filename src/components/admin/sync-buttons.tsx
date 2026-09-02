'use client';

import { useFormStatus } from 'react-dom';
import { RefreshCw } from 'lucide-react';

import { syncAllSources, syncSource } from '@/app/admin/actions';
import { buttonClass } from '@/components/ui/primitives';
import { cn } from '@/lib/utils/cn';

/** Manual synchronisation triggers (spec §33). */

function SubmitButton({
  label,
  pendingLabel,
  variant = 'secondary',
  className,
}: {
  label: string;
  pendingLabel: string;
  variant?: 'primary' | 'secondary';
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={buttonClass(variant, className)}>
      <RefreshCw className={cn('size-3.5', pending && 'animate-spin')} aria-hidden />
      {pending ? pendingLabel : label}
    </button>
  );
}

export function SyncAllButton() {
  return (
    <form action={syncAllSources}>
      <SubmitButton label="Sync all sources" pendingLabel="Syncing…" variant="primary" />
    </form>
  );
}

export function SyncSourceButton({ sourceId }: { sourceId: string }) {
  return (
    <form action={syncSource}>
      <input type="hidden" name="id" value={sourceId} />
      <SubmitButton label="Sync now" pendingLabel="Syncing…" className="text-xs" />
    </form>
  );
}
