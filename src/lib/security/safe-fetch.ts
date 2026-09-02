import { checkUrl, isPrivateNetworkAddress } from './url-guard';

/**
 * The only outbound HTTP client used by connectors and media enrichment.
 *
 * Guarantees (spec §43):
 *  - URL vetted by the SSRF guard, before *and* after every redirect;
 *  - redirects followed manually, capped, never downgraded to a blocked host;
 *  - hard timeout;
 *  - response body truncated at a byte ceiling so a hostile feed cannot
 *    exhaust memory;
 *  - the body is returned as text; it is never parsed as HTML or executed.
 */

export interface SafeFetchOptions {
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
  headers?: Record<string, string>;
  method?: 'GET' | 'HEAD';
  userAgent?: string;
}

export interface SafeFetchResult {
  ok: boolean;
  status: number;
  contentType: string | null;
  body: string;
  bytes: number;
  finalUrl: string;
  truncated: boolean;
  durationMs: number;
  error?: string;
}

const DEFAULT_TIMEOUT = Number(process.env.FEED_TIMEOUT_MS ?? 15_000);
const DEFAULT_MAX_BYTES = Number(process.env.FEED_MAX_BYTES ?? 5 * 1024 * 1024);
const DEFAULT_UA =
  process.env.FEED_USER_AGENT ??
  'BelgianBreaches/1.0 (+https://belgianbreaches.be/methodology)';

export async function safeFetch(
  rawUrl: string,
  options: SafeFetchOptions = {},
): Promise<SafeFetchResult> {
  const started = Date.now();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  const maxRedirects = options.maxRedirects ?? 3;

  let current = rawUrl;
  let redirects = 0;

  while (true) {
    const check = checkUrl(current);
    if (!check.ok || !check.url) {
      return fail(started, current, `blocked url: ${check.reason ?? 'unknown'}`);
    }

    const dnsCheck = await checkPublicResolution(check.url.hostname);
    if (!dnsCheck.ok) return fail(started, current, dnsCheck.error);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response: Response;
    try {
      response = await fetch(check.url, {
        method: options.method ?? 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'user-agent': options.userAgent ?? DEFAULT_UA,
          accept: 'application/rss+xml, application/atom+xml, application/xml, application/json, text/xml, text/html;q=0.8, */*;q=0.5',
          'accept-language': 'en,fr;q=0.8,nl;q=0.8',
          ...options.headers,
        },
      });
    } catch (error) {
      clearTimeout(timer);
      const message = error instanceof Error ? error.message : String(error);
      return fail(started, current, message.includes('abort') ? `timeout after ${timeoutMs}ms` : message);
    }
    clearTimeout(timer);

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) return fail(started, current, `redirect without location (${response.status})`, response.status);
      if (redirects >= maxRedirects) return fail(started, current, 'too many redirects', response.status);
      redirects += 1;
      current = new URL(location, check.url).toString();
      continue;
    }

    const declaredLength = Number(response.headers.get('content-length') ?? '0');
    if (declaredLength > maxBytes) {
      return fail(started, current, `response too large (${declaredLength} bytes)`, response.status);
    }

    const { text, bytes, truncated } = await readBounded(response, maxBytes);

    return {
      ok: response.ok,
      status: response.status,
      contentType: response.headers.get('content-type'),
      body: text,
      bytes,
      finalUrl: current,
      truncated,
      durationMs: Date.now() - started,
      ...(response.ok ? {} : { error: `HTTP ${response.status}` }),
    };
  }
}

async function checkPublicResolution(
  hostname: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  // Literal IPv4 hosts were already validated by checkUrl and need no lookup.
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname)) return { ok: true };

  try {
    const { lookup } = await import('node:dns/promises');
    const addresses = await lookup(hostname, { all: true, verbatim: true });
    if (addresses.length === 0) return { ok: false, error: 'dns lookup returned no address' };
    if (addresses.some(({ address }) => isPrivateNetworkAddress(address))) {
      return { ok: false, error: 'blocked url: hostname resolves to a private address' };
    }
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: `dns lookup failed: ${message}` };
  }
}

async function readBounded(
  response: Response,
  maxBytes: number,
): Promise<{ text: string; bytes: number; truncated: boolean }> {
  const reader = response.body?.getReader();
  if (!reader) {
    const text = await response.text();
    return { text: text.slice(0, maxBytes), bytes: text.length, truncated: text.length > maxBytes };
  }

  const chunks: Uint8Array[] = [];
  let bytes = 0;
  let truncated = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    if (bytes + value.byteLength > maxBytes) {
      chunks.push(value.slice(0, Math.max(0, maxBytes - bytes)));
      bytes = maxBytes;
      truncated = true;
      await reader.cancel().catch(() => undefined);
      break;
    }
    chunks.push(value);
    bytes += value.byteLength;
  }

  const merged = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { text: new TextDecoder('utf-8').decode(merged), bytes, truncated };
}

function fail(started: number, url: string, error: string, status = 0): SafeFetchResult {
  return {
    ok: false,
    status,
    contentType: null,
    body: '',
    bytes: 0,
    finalUrl: url,
    truncated: false,
    durationMs: Date.now() - started,
    error,
  };
}
