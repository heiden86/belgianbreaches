/**
 * Text helpers used by both the feed pipeline and the UI.
 *
 * `stripHtml` is the platform's de-facto HTML sanitiser: feeds are untrusted
 * input (spec §43), so instead of allow-listing tags we never keep markup at
 * all — descriptions are stored and rendered as plain text.
 */

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  eacute: 'é',
  egrave: 'è',
  agrave: 'à',
  ccedil: 'ç',
  ugrave: 'ù',
  ocirc: 'ô',
  euro: '€',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  rsquo: '’',
  lsquo: '‘',
  ldquo: '“',
  rdquo: '”',
};

function safeFromCodePoint(code: number): string {
  if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return '';
  try {
    return String.fromCodePoint(code);
  } catch {
    return '';
  }
}

export function decodeEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-f]+);/gi, (_match, hex: string) => safeFromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_match, dec: string) => safeFromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z]+);/gi, (match, name: string) => NAMED_ENTITIES[name.toLowerCase()] ?? match);
}

/**
 * Removes every tag — script/style bodies included — then decodes entities and
 * collapses whitespace. Runs the strip/decode pair twice so double-encoded
 * payloads (`&lt;script&gt;`) cannot smuggle markup back in.
 */
export function stripHtml(input: string | null | undefined): string {
  if (!input) return '';
  let out = input;
  for (let pass = 0; pass < 2; pass += 1) {
    out = out
      .replace(/<\s*(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, ' ')
      .replace(/<[^>]*>/g, ' ');
    out = decodeEntities(out);
  }
  return out.replace(/\s+/g, ' ').trim();
}

export function truncate(input: string, max: number): string {
  const text = input.trim();
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

/**
 * Lowercase, diacritic-free, punctuation-free form of a title. Used as the
 * dedupe key (level 3) and as the input to title similarity (level 5).
 */
export function normalizeTitle(input: string): string {
  return input
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Up to `max` capital letters used by the generated logo fallback. */
export function initials(name: string, max = 4): string {
  const letters = name
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0] ?? '')
    .join('');
  return (letters || name.slice(0, max)).slice(0, max).toUpperCase();
}
