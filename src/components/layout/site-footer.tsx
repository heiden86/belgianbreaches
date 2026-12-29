import Link from 'next/link';

import { Container } from '@/components/ui/primitives';
import { getDictionary, localePath, type Dictionary, type Locale } from '@/i18n';

/**
 * Feed and sitemap links stay unprefixed on purpose: they are single documents
 * covering the whole platform, not a per-language view of it.
 */
function columns(t: Dictionary) {
  return [
    {
      title: t.footer.platform,
      links: [
        { path: '/incidents', label: t.nav.incidents, localized: true },
        { path: '/claims', label: t.nav.claims, localized: true },
        { path: '/sectors', label: t.nav.sectors, localized: true },
        { path: '/organisations', label: t.nav.organisations, localized: true },
        { path: '/groups', label: t.footer.threatActors, localized: true },
        { path: '/regulator', label: t.nav.regulator, localized: true },
        { path: '/advisories', label: t.nav.advisories, localized: true },
        { path: '/statistics', label: t.nav.statistics, localized: true },
        { path: '/map', label: t.nav.map, localized: true },
      ],
    },
    {
      title: t.footer.transparency,
      links: [
        { path: '/after-a-breach', label: t.nav.afterBreach, localized: true },
        { path: '/methodology', label: t.nav.methodology, localized: true },
        { path: '/nis2', label: t.nis2.metaTitle, localized: true },
        { path: '/cross-border', label: t.crossBorder.metaTitle, localized: true },
        { path: '/sources', label: t.footer.sources, localized: true },
        { path: '/report-error', label: t.footer.reportAnError, localized: true },
        { path: '/about', label: t.footer.about, localized: true },
        { path: '/legal', label: t.footer.legal, localized: true },
      ],
    },
    {
      title: t.footer.data,
      links: [
        { path: '/rss.xml', label: t.footer.rssFeed, localized: false },
        { path: '/sitemap.xml', label: t.footer.sitemap, localized: false },
        { path: '/alerts', label: t.footer.nationalAlerts, localized: true },
        { path: '/watchlist', label: t.nav.watchlist, localized: true },
      ],
    },
  ];
}

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <footer className="relative z-10 mt-20 border-t border-white/[0.07] bg-ink-950">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <p className="text-[15px] font-semibold tracking-tight text-mist-100">
            Belgian<span className="text-accent-500">Breaches</span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-mist-500">{t.footer.blurb}</p>
        </div>

        {columns(t).map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="label-xs mb-3">{column.title}</p>
            <ul className="space-y-2">
              {column.links.map((link) => (
                <li key={link.path}>
                  <Link
                    href={link.localized ? localePath(locale, link.path) : link.path}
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
        <p>{t.footer.disclaimer}</p>
        <p className="numeric">{t.footer.version}</p>
      </Container>
    </footer>
  );
}
