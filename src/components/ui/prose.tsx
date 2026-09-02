import { cn } from '@/lib/utils/cn';

/** Editorial text block used by the static pages. */
export function Prose({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'max-w-2xl space-y-4 text-[15px] leading-relaxed text-mist-400',
        '[&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-mist-100',
        '[&_h3]:mt-6 [&_h3]:text-[15px] [&_h3]:font-semibold [&_h3]:text-mist-200',
        '[&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5',
        '[&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5',
        '[&_strong]:font-semibold [&_strong]:text-mist-200',
        '[&_a]:text-accent-500 [&_a]:underline [&_a]:underline-offset-2',
        '[&_code]:rounded [&_code]:border [&_code]:border-white/10 [&_code]:bg-white/[0.04] [&_code]:px-1 [&_code]:py-[1px] [&_code]:font-mono [&_code]:text-[13px]',
        className,
      )}
      {...props}
    />
  );
}

export function PageHeader({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="mb-8">
      <p className="label-xs mb-2">{eyebrow}</p>
      <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{title}</h1>
      {lede ? <p className="mt-3 max-w-2xl text-sm text-mist-400">{lede}</p> : null}
    </header>
  );
}
