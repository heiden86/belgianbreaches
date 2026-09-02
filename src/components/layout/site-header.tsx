'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Menu, X } from 'lucide-react';

import { SearchCommand } from '@/components/layout/search-command';
import { cn } from '@/lib/utils/cn';

const NAV = [
  { href: '/incidents', label: 'Incidents' },
  { href: '/organisations', label: 'Organisations' },
  { href: '/groups', label: 'Groups' },
  { href: '/statistics', label: 'Statistics' },
  { href: '/map', label: 'Map' },
  { href: '/alerts', label: 'Alerts' },
  { href: '/methodology', label: 'Methodology' },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span
            aria-hidden
            className="inline-block h-4 w-1 rounded-sm bg-accent-500"
          />
          <span className="text-[15px] font-semibold tracking-tight text-mist-100">
            Belgian<span className="text-accent-500">Breaches</span>
          </span>
        </Link>

        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded px-2.5 py-1.5 text-[13px] transition-colors',
                  active ? 'bg-white/[0.07] text-mist-100' : 'text-mist-400 hover:text-mist-100',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <SearchCommand />
          <Link
            href="/alerts"
            className="hidden items-center gap-1.5 rounded border border-white/10 px-2.5 py-1.5 text-xs text-mist-400 transition-colors hover:border-accent-500/40 hover:text-accent-500 sm:flex"
          >
            <Activity className="size-3.5" aria-hidden />
            Live feed
          </Link>
          <button
            type="button"
            className="rounded p-2 text-mist-300 lg:hidden"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Main mobile"
          className="border-t border-white/[0.07] bg-ink-900 px-4 py-2 lg:hidden"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded px-2 py-2.5 text-sm text-mist-300 hover:bg-white/[0.05]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
