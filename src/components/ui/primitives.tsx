import Link from 'next/link';

import { cn } from '@/lib/utils/cn';

/* Layout and text primitives shared by public and admin surfaces. */

export function Container({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8', className)} {...props} />;
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('surface', className)} {...props} />;
}

export function SectionHeading({
  eyebrow,
  title,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('mb-5 flex items-end justify-between gap-4', className)}>
      <div>
        {eyebrow ? <p className="label-xs mb-2">{eyebrow}</p> : null}
        <h2 className="text-lg font-semibold tracking-tight text-mist-100 sm:text-xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span className="label-xs">{label}</span>
      <span className="numeric text-2xl font-semibold text-mist-100">{value}</span>
      {hint ? <span className="text-xs text-mist-500">{hint}</span> : null}
    </div>
  );
}

const BUTTON_VARIANTS = {
  primary: 'bg-accent-500 text-ink-950 hover:bg-accent-400 font-semibold',
  secondary: 'border border-white/12 bg-white/[0.04] text-mist-200 hover:bg-white/[0.08]',
  ghost: 'text-mist-400 hover:text-mist-100 hover:bg-white/[0.05]',
  danger: 'border border-critical-500/40 bg-critical-500/10 text-critical-500 hover:bg-critical-500/20',
} as const;

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

export const buttonClass = (variant: ButtonVariant = 'secondary', className?: string): string =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded px-3 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50',
    BUTTON_VARIANTS[variant],
    className,
  );

export function Button({
  variant = 'secondary',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({
  variant = 'secondary',
  className,
  ...props
}: React.ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}

export function Divider({ className }: { className?: string }) {
  return <hr className={cn('border-0 border-t border-white/[0.07]', className)} />;
}

/** Definition row used by the incident fact table and admin detail panels. */
export function FactRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.06] py-2.5 last:border-0">
      <dt className="label-xs shrink-0">{label}</dt>
      <dd className="text-right text-sm text-mist-200">{children}</dd>
    </div>
  );
}
