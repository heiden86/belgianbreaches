import Link from 'next/link';

import { Container } from '@/components/ui/primitives';

const COLUMNS = [
  {
    title: 'Platform',
    links: [
      { href: '/incidents', label: 'Incidents' },
      { href: '/organisations', label: 'Organisations' },
      { href: '/groups', label: 'Threat actors' },
      { href: '/statistics', label: 'Statistics' },
      { href: '/map', label: 'Map' },
    ],
  },
  {
    title: 'Transparency',
    links: [
      { href: '/methodology', label: 'Methodology' },
      { href: '/sources', label: 'Sources' },
      { href: '/report-error', label: 'Report an error' },
      { href: '/about', label: 'About' },
      { href: '/legal', label: 'Legal' },
    ],
  },
  {
    title: 'Data',
    links: [
      { href: '/rss.xml', label: 'RSS feed' },
      { href: '/sitemap.xml', label: 'Sitemap' },
      { href: '/alerts', label: 'National alerts' },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="relative z-10 mt-20 border-t border-white/[0.07] bg-ink-950">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <p className="text-[15px] font-semibold tracking-tight text-mist-100">
            Belgian<span className="text-accent-500">Breaches</span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-mist-500">
            An independent monitoring platform for cyber incidents affecting Belgian
            organisations. We document incidents, their sources and their verification status —
            we never republish stolen data.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="label-xs mb-3">{column.title}</p>
            <ul className="space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-mist-400 transition-colors hover:text-mist-100"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>

      <Container className="flex flex-col gap-2 border-t border-white/[0.06] py-6 text-xs text-mist-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          A ransomware-group claim is not a confirmed attack. Verification status is shown on every
          record.
        </p>
        <p className="numeric">V1 prototype</p>
      </Container>
    </footer>
  );
}
