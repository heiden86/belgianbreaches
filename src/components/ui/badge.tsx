import { cn } from '@/lib/utils/cn';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'critical'
  | 'warning'
  | 'info'
  | 'success'
  | 'intel';

const TONES: Record<BadgeTone, string> = {
  neutral: 'border-white/12 bg-white/[0.04] text-mist-300',
  accent: 'border-accent-500/35 bg-accent-500/10 text-accent-400',
  critical: 'border-critical-500/35 bg-critical-500/10 text-critical-500',
  warning: 'border-warning-500/35 bg-warning-500/10 text-warning-500',
  info: 'border-info-500/35 bg-info-500/10 text-info-500',
  success: 'border-success-500/35 bg-success-500/10 text-success-500',
  intel: 'border-intel-500/35 bg-intel-500/10 text-intel-500',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: 'sm' | 'md';
}

/** Small uppercase chip used for statuses, types and severities. */
export function Badge({ tone = 'neutral', size = 'sm', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded border font-mono uppercase tracking-[0.08em] whitespace-nowrap',
        size === 'sm' ? 'px-1.5 py-[3px] text-[10px]' : 'px-2.5 py-1 text-[11px]',
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
