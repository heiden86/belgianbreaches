import { Badge, type BadgeTone } from '@/components/ui/badge';
import { sourceHealth } from '@/lib/db/queries/sources';
import type { Source } from '@/types';

/** FeedHealth (spec §36 / §53): OK · ERROR · DEGRADED · DISABLED · IDLE. */

const TONES: Record<ReturnType<typeof sourceHealth>, BadgeTone> = {
  OK: 'success',
  ERROR: 'warning',
  DEGRADED: 'critical',
  DISABLED: 'neutral',
  IDLE: 'info',
};

const LABELS: Record<ReturnType<typeof sourceHealth>, string> = {
  OK: 'OK',
  ERROR: 'Error',
  DEGRADED: 'Source degraded',
  DISABLED: 'Disabled',
  IDLE: 'Never run',
};

export function FeedHealth({ source }: { source: Source }) {
  const health = sourceHealth(source);
  return <Badge tone={TONES[health]}>{LABELS[health]}</Badge>;
}

export { sourceHealth };
