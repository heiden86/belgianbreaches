'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Languages } from 'lucide-react';

import { cn } from '@/lib/utils/cn';
import { LOCALES, LOCALE_NAMES, LOCALE_TAGS, switchLocalePath, type Locale } from '@/i18n/config';

/**
 * Language switcher.
 *
 * Real links, not a select that navigates on change: the three versions of a
 * page are three addresses, and a reader should be able to middle-click one,
 * copy it, or land on it from a search result. Each link carries `hrefLang` and
 * names its language in that language — a picker that says "Dutch" to someone
 * looking for "Nederlands" is asking them to translate before they can choose.
 *
 * Navigating writes the NEXT_LOCALE cookie in the middleware, so the choice
 * survives to the next visit.
 */
export function LanguageSwitcher({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label={LOCALE_NAMES[locale]}
      className={cn('flex items-center gap-0.5', className)}
    >
      <Languages className="mr-1 size-3.5 shrink-0 text-mist-500" aria-hidden />
      {LOCALES.map((candidate) => {
        const active = candidate === locale;
        return (
          <Link
            key={candidate}
            href={switchLocalePath(pathname, candidate)}
            hrefLang={LOCALE_TAGS[candidate]}
            lang={LOCALE_TAGS[candidate]}
            aria-current={active ? 'true' : undefined}
            title={LOCALE_NAMES[candidate]}
            className={cn(
              'rounded px-1.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors',
              active
                ? 'bg-white/[0.07] text-mist-100'
                : 'text-mist-500 hover:text-mist-200',
            )}
          >
            {candidate}
            <span className="sr-only"> — {LOCALE_NAMES[candidate]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
