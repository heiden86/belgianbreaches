import { listPublishedForFeed } from '@/lib/db/queries/incidents';
import { localizeIncident } from '@/lib/editorial/localize';
import { DEFAULT_LOCALE, LOCALE_TAGS, localePath } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { INCIDENT_TYPE_LABELS_BY_LOCALE, VERIFICATION_LABELS } from '@/i18n/vocabulary';
import { siteUrl } from '@/lib/site-url';

export const revalidate = 900;

const SITE_URL = siteUrl();

/** Public RSS feed of published incidents (spec §39). */
export async function GET(): Promise<Response> {
  const incidents = await listPublishedForFeed(50);
  // One feed for the whole platform rather than three: a reader subscribes to
  // the monitor, not to a language. It points at the default locale's pages,
  // and the middleware sends anyone who prefers another one to their own.
  const locale = DEFAULT_LOCALE;
  const t = getDictionary(locale);

  const items = incidents
    .map((raw) => {
      const incident = localizeIncident(raw, locale);
      const link = `${SITE_URL}${localePath(locale, `/incidents/${incident.slug}`)}`;
      const date = (incident.publishedAt ?? incident.createdAt).toUTCString();
      const category = INCIDENT_TYPE_LABELS_BY_LOCALE[locale][incident.incidentType];
      const status = VERIFICATION_LABELS[locale][incident.verificationStatus].toUpperCase();
      const description = `[${status}] ${incident.shortDescription}`;
      return [
        '    <item>',
        `      <title>${escapeXml(incident.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${date}</pubDate>`,
        `      <category>${escapeXml(category)}</category>`,
        `      <description>${escapeXml(description)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(`${t.meta.siteName} — ${t.meta.tagline}`)}</title>`,
    `    <link>${escapeXml(`${SITE_URL}${localePath(locale, '/')}`)}</link>`,
    `    <description>${escapeXml(t.meta.description)}</description>`,
    `    <language>${LOCALE_TAGS[locale]}</language>`,
    `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
    `    <atom:link rel="self" href="${escapeXml(`${SITE_URL}/rss.xml`)}" type="application/rss+xml"/>`,
    items,
    '  </channel>',
    '</rss>',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'content-type': 'application/rss+xml; charset=utf-8',
      'cache-control': 'public, max-age=900, s-maxage=900',
    },
  });
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
