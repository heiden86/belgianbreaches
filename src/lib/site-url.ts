/**
 * The site's own address, in one place.
 *
 * Six files had `process.env.SITE_URL ?? 'http://localhost:3000'` written out
 * separately, and SITE_URL is not set on Vercel, so production served the
 * fallback everywhere: a sitemap advertising http://localhost:3000/fr, a
 * robots.txt pointing crawlers at a localhost sitemap, canonical URLs on every
 * page, every link in the RSS feed, and the watchlist confirmation and digest
 * links mailed to subscribers.
 *
 * A development default that silently ships is the problem, so this falls back
 * to the deployment's own domain before it falls back to localhost. Vercel sets
 * VERCEL_PROJECT_PRODUCTION_URL itself, which means the right answer needs no
 * dashboard configuration -- SITE_URL stays supported and wins when set, for a
 * custom domain.
 */
export function siteUrl(): string {
  const configured = process.env.SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, '')}`;

  return 'http://localhost:3000';
}
