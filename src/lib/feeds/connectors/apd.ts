import { safeFetch } from '@/lib/security/safe-fetch';
import { stripHtml, truncate } from '@/lib/utils/text';
import type {
  ConnectionResult,
  ConnectorContext,
  FeedConnector,
  RawFeedPayload,
} from '@/types';

/**
 * Belgian Data Protection Authority (APD / GBA).
 *
 * The authority publishes no feed, so this reads the JSON endpoint its own
 * search page uses — `/citoyen/chercher.json`, advertised on the page as
 * `data-ajax-search-form`. That envelope is stable and carries `load_more_path`
 * for pagination, but its `html_results` field is a rendered HTML fragment
 * rather than structured data, so the fields below are extracted from it.
 *
 * Two things make this defensible rather than scraping:
 *
 *  - their robots.txt allows it (`Disallow: /_` only) and asks for a five-second
 *    crawl delay, which one request per collection cycle is comfortably inside;
 *  - the endpoint answers with `cache-control: max-age=600, public`, so it is
 *    served to us the same way it is served to their own front end.
 *
 * What it produces is *regulatory activity*, not incidents. A decision is an
 * enforcement outcome, often years after the fact and frequently about
 * something that was never a breach at all. Items land in the inbox stamped
 * with the `regulator` stream and are never candidates for promotion on their
 * own — see the source config in config/sources.ts.
 */

const BASE = 'https://www.autoriteprotectiondonnees.be';
const SEARCH_PATH = '/citoyen/chercher.json';

/** Default: substantive Litigation Chamber decisions, newest first. */
const DEFAULT_QUERY = 'q=&search_type%5B%5D=decision&s=recent';

interface SearchEnvelope {
  html_results?: unknown;
  title?: unknown;
}

function endpoint(ctx: ConnectorContext): string {
  if (ctx.feedUrl) return ctx.feedUrl;
  const limit = typeof ctx.config.limit === 'number' ? ctx.config.limit : 25;
  return `${BASE}${SEARCH_PATH}?${DEFAULT_QUERY}&l=${limit}`;
}

/**
 * French month names as the authority writes them, lowercased and unaccented by
 * the caller. Their titles carry the only full date available — the
 * `media-date` field holds the year alone.
 */
const MONTHS: Record<string, number> = {
  janvier: 0,
  fevrier: 1,
  mars: 2,
  avril: 3,
  mai: 4,
  juin: 5,
  juillet: 6,
  aout: 7,
  septembre: 8,
  octobre: 9,
  novembre: 10,
  decembre: 11,
};

function unaccent(value: string): string {
  return value.normalize('NFD').replace(/\p{M}+/gu, '');
}

/** `… du 10 août 2026` → 2026-08-10 UTC. Null when the title has no date. */
export function parseDecisionDate(title: string): Date | null {
  const match = unaccent(title.toLowerCase()).match(/\bdu\s+(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
  if (!match) return null;

  const [, day, month, year] = match;
  const monthIndex = MONTHS[month ?? ''];
  if (monthIndex === undefined) return null;

  const date = new Date(Date.UTC(Number(year), monthIndex, Number(day)));
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * The kind of act, taken from the title's opening words.
 *
 * Recorded so the public page can count decisions by type without re-reading
 * the title. Deliberately not translated here: it is the authority's own
 * wording and the UI maps it.
 */
export function decisionKind(title: string): string {
  const normalized = unaccent(title.toLowerCase());

  // Specific forms before the generic one: "Décision de transaction" also
  // starts with "décision", and collapsing it into DECISION would hide the
  // settlements — the outcomes a reader is most likely to be looking for.
  if (normalized.startsWith('decision quant au fond')) return 'SUBSTANCE';
  if (normalized.startsWith('decision de transaction')) return 'SETTLEMENT';
  if (normalized.startsWith('classement sans suite')) return 'DISMISSED';
  if (normalized.startsWith('avertissement')) return 'WARNING';
  if (normalized.startsWith('reprimande')) return 'REPRIMAND';
  if (normalized.includes('arret')) return 'COURT_JUDGEMENT';
  if (normalized.startsWith('decision')) return 'DECISION';
  return 'OTHER';
}

/** `n° 223/2026` → `223/2026`. */
function decisionNumber(title: string): string | null {
  const match = unaccent(title).match(/n[°o]\s*(\d+\/\d{4})/i);
  return match?.[1] ?? null;
}

const RESULT_BLOCK = /<div class="media">([\s\S]*?)(?=<div class="media">|$)/g;
const TITLE_LINK = /<h3[^>]*class="[^"]*media-title[^"]*"[^>]*>\s*<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/;
const DESCRIPTION = /<div class="media-description[^"]*">([\s\S]*?)<\/div>/;

interface ParsedResult {
  href: string;
  title: string;
  description: string | null;
}

/** Exported for the unit tests: this parser is the fragile part of the source. */
export function parseResults(html: string): ParsedResult[] {
  const out: ParsedResult[] = [];

  for (const block of html.match(RESULT_BLOCK) ?? []) {
    const title = block.match(TITLE_LINK);
    if (!title) continue;

    const href = title[1]?.trim();
    const label = stripHtml(title[2] ?? '').trim();
    if (!href || label.length === 0) continue;

    const description = block.match(DESCRIPTION);
    out.push({
      href,
      title: label,
      description: description ? stripHtml(description[1] ?? '').trim() || null : null,
    });
  }

  return out;
}

function absolute(href: string): string | null {
  if (href.startsWith('http://') || href.startsWith('https://')) return href;
  if (href.startsWith('/')) return `${BASE}${href}`;
  return null;
}

async function load(ctx: ConnectorContext): Promise<ParsedResult[]> {
  const response = await safeFetch(endpoint(ctx), {
    headers: { accept: 'application/json' },
  });
  if (!response.ok) throw new Error(response.error ?? `HTTP ${response.status}`);

  let envelope: SearchEnvelope;
  try {
    envelope = JSON.parse(response.body) as SearchEnvelope;
  } catch {
    throw new Error('The APD search endpoint did not return JSON');
  }

  const html = typeof envelope.html_results === 'string' ? envelope.html_results : null;
  if (html === null) {
    // The envelope changed shape. Fail loudly rather than reporting zero items,
    // which the ingestion log would show as a quiet, healthy-looking source.
    throw new Error('The APD search envelope no longer carries html_results');
  }

  return parseResults(html);
}

export const apdConnector: FeedConnector = {
  id: 'apd',
  name: 'Belgian Data Protection Authority',
  type: 'json',

  async testConnection(ctx: ConnectorContext): Promise<ConnectionResult> {
    try {
      const results = await load(ctx);
      const latest = results
        .map((result) => parseDecisionDate(result.title))
        .filter((date): date is Date => date !== null)
        .sort((a, b) => b.getTime() - a.getTime())[0];

      return {
        ok: results.length > 0,
        message:
          results.length > 0
            ? `Parsed ${results.length} publications`
            : 'The endpoint answered but no publication could be parsed',
        detectedFormat: 'apd-search-json',
        itemCount: results.length,
        latestItemAt: latest ?? null,
      };
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : String(error) };
    }
  },

  async fetchItems(ctx: ConnectorContext): Promise<RawFeedPayload[]> {
    const results = await load(ctx);

    return results.flatMap((result) => {
      const url = absolute(result.href);
      if (!url) return [];

      const publishedAt = parseDecisionDate(result.title);
      const kind = decisionKind(result.title);
      const number = decisionNumber(result.title);

      return [
        {
          // The publication path is the authority's own stable identifier and
          // survives the title being re-rendered.
          externalId: truncate(result.href, 255),
          url,
          title: result.title,
          description: result.description ? truncate(result.description, 1200) : null,
          content: null,
          author: 'Autorité de protection des données',
          publishedAt,
          imageUrl: null,
          language: 'fr',
          countryCode: 'BE',
          // A regulatory decision is not an incident type. Leaving this null
          // keeps it out of the type-based promotion shortcuts.
          suggestedIncidentType: null,
          raw: {
            stream: 'regulator',
            decision_kind: kind,
            decision_number: number,
          },
        } satisfies RawFeedPayload,
      ];
    });
  },
};
