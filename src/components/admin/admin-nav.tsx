'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  ClipboardList,
  Inbox,
  LayoutDashboard,
  LogOut,
  Radio,
  ScrollText,
  Settings,
  Shield,
  Skull,
} from 'lucide-react';

import { signOut } from '@/app/admin/login/actions';
import { cn } from '@/lib/utils/cn';

interface NavLink {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

const LINKS: NavLink[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/inbox', label: 'Raw inbox', icon: Inbox },
  { href: '/admin/incidents', label: 'Incidents', icon: Shield },
  { href: '/admin/organisations', label: 'Organisations', icon: Building2 },
  { href: '/admin/groups', label: 'Threat actors', icon: Skull },
  { href: '/admin/sources', label: 'Sources', icon: Radio },
  { href: '/admin/ingestion', label: 'Ingestion', icon: ClipboardList },
  { href: '/admin/audit', label: 'Audit log', icon: ScrollText },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminNav({ userId }: { userId: string }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Administration"
      className="shrink-0 border-b border-white/[0.07] bg-ink-900/60 lg:min-h-screen lg:w-56 lg:border-b-0 lg:border-r"
    >
      <div className="flex items-center gap-2 px-4 py-4">
        <span aria-hidden className="inline-block h-4 w-1 rounded-sm bg-accent-500" />
        <Link href="/" className="text-sm font-semibold tracking-tight text-mist-100">
          Belgian<span className="text-accent-500">Breaches</span>
        </Link>
      </div>

      <ul className="flex gap-1 overflow-x-auto px-2 pb-3 lg:flex-col lg:overflow-visible">
        {LINKS.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 whitespace-nowrap rounded px-2.5 py-2 text-[13px] transition-colors',
                  active
                    ? 'bg-white/[0.07] text-mist-100'
                    : 'text-mist-400 hover:bg-white/[0.04] hover:text-mist-100',
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto hidden border-t border-white/[0.07] p-3 lg:block">
        <p className="label-xs mb-2 truncate">{userId}</p>
        <form action={signOut}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs text-mist-400 hover:bg-white/[0.05] hover:text-mist-100"
          >
            <LogOut className="size-3.5" aria-hidden />
            Sign out
          </button>
        </form>
      </div>
    </nav>
  );
}
