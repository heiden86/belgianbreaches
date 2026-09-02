import { safeFetch } from '@/lib/security/safe-fetch';
import { safeUrlOrNull } from '@/lib/security/url-guard';
import { decodeEntities, truncate } from '@/lib/utils/text';

/**
 * OpenGraph / favicon metadata extraction (spec §25).
 *
 * The page is fetched through `safeFetch` (SSRF-guarded, size-capped) and then
 * scanned with regexes — never parsed into a DOM and never executed. Only the
 * image *URL* is kept; the platform re-hosts nothing.
 */

export interface OpenGraphMetadata {
  title: string | null;
  description: string | null;
  image: string | null;
  siteName: string | null;
  favicon: string | null;
}

const EMPTY: OpenGraphMetadata = {
  title: null,
  description: null,
  image: null,
  siteName: null,
  favicon: null,
};

export async function fetchOpenGraph(pageUrl: string): Promise<OpenGraphMetadata> {
  const response = await safeFetch(pageUrl, { maxBytes: 512 * 1024 });
  if (!response.ok) return EMPTY;
  const contentType = response.contentType ?? '';
  if (!contentType.includes('html')) return EMPTY;
  return parseOpenGraph(response.body, response.finalUrl);
}

export function parseOpenGraph(html: string, pageUrl: string): OpenGraphMetadata {
  const head = html.slice(0, 200_000);

  const image = metaContent(head, 'og:image') ?? metaContent(head, 'twitter:image');
  const favicon = findFavicon(head);

  return {
    title: clean(metaContent(head, 'og:title') ?? titleTag(head)),
    description: clean(
      metaContent(head, 'og:description') ?? metaNameContent(head, 'description'),
    ),
    image: image ? absoluteSafe(image, pageUrl) : null,
    siteName: clean(metaContent(head, 'og:site_name')),
    favicon: favicon ? absoluteSafe(favicon, pageUrl) : absoluteSafe('/favicon.ico', pageUrl),
  };
}

function metaContent(html: string, property: string): string | null {
  const pattern = new RegExp(
    `<meta[^>]+(?:property|name)\\s*=\\s*["']${escapeRegex(property)}["'][^>]*>`,
    'i',
  );
  const tag = html.match(pattern)?.[0];
  if (!tag) return null;
  return tag.match(/content\s*=\s*["']([^"']*)["']/i)?.[1] ?? null;
}

function metaNameContent(html: string, name: string): string | null {
  return metaContent(html, name);
}

function titleTag(html: string): string | null {
  return html.match(/<title[^>]*>([\s\S]{0,300}?)<\/title>/i)?.[1] ?? null;
}

function findFavicon(html: string): string | null {
  const links = html.match(/<link[^>]+rel\s*=\s*["'][^"']*icon[^"']*["'][^>]*>/gi) ?? [];
  for (const link of links) {
    const href = link.match(/href\s*=\s*["']([^"']+)["']/i)?.[1];
    if (href) return href;
  }
  return null;
}

function absoluteSafe(candidate: string, pageUrl: string): string | null {
  try {
    return safeUrlOrNull(new URL(decodeEntities(candidate.trim()), pageUrl).toString());
  } catch {
    return null;
  }
}

function clean(value: string | null): string | null {
  if (!value) return null;
  const text = decodeEntities(value).replace(/\s+/g, ' ').trim();
  return text.length > 0 ? truncate(text, 400) : null;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function openGraphEnabled(): boolean {
  return (process.env.ENABLE_OG_ENRICHMENT ?? 'true').toLowerCase() !== 'false';
}
