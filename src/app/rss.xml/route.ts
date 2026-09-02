import { listPublishedForFeed } from '@/lib/db/queries/incidents';
import { INCIDENT_TYPE_LABELS, VERIFICATION_STATUS_LABELS } from '@/types';

export const revalidate = 900;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

/** Public RSS feed of published incidents (spec §39). */
export async function GET(): Promise<Response> {
  const incidents = await listPublishedForFeed(50);

  const items = incidents
    .map((incident) => {
      const link = `${SITE_URL}/incidents/${incident.slug}`;
      const date = (incident.publishedAt ?? incident.createdAt).toUTCString();
      const category = INCIDENT_TYPE_LABELS[incident.incidentType];
      const description = `[${VERIFICATION_STATUS_LABELS[incident.verificationStatus].toUpperCase()}] ${incident.shortDescription}`;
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
    '    <title>BelgianBreaches — Belgium Cyber Threat Monitor</title>',
    `    <link>${escapeXml(SITE_URL)}</link>`,
    '    <description>Cyberincidents, ransomware claims and data breaches affecting Belgian organisations.</description>',
    '    <language>en</language>',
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
