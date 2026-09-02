/**
 * SSRF and URL hygiene guard (spec §42, §43).
 *
 * Every outbound request made on behalf of a feed — and every URL persisted
 * from a feed — passes through here first. The rules are deliberately strict:
 * http/https only, no credentials, no loopback, no private or link-local
 * ranges, no raw IPv6, and a hard cap on redirects.
 */

export interface UrlCheck {
  ok: boolean;
  reason?: string;
  url?: URL;
}

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'instance-data',
]);

/** Cloud metadata endpoints and documentation ranges we never want to touch. */
const BLOCKED_EXACT_IPS = new Set(['169.254.169.254', '100.100.100.200', '0.0.0.0']);

function isPrivateIPv4(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4) return false;
  const octets = parts.map((p) => Number(p));
  if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a = 0, b = 0] = octets;
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // loopback
  if (a === 0) return true; // "this network"
  if (a === 169 && b === 254) return true; // link-local
  if (a === 100 && b >= 64 && b <= 127) return true; // carrier-grade NAT
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 192 && b === 0) return true; // 192.0.0.0/24 + test-net
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a === 198 && b === 51 && octets[2] === 100) return true; // TEST-NET-2
  if (a === 203 && b === 0 && octets[2] === 113) return true; // TEST-NET-3
  if (a >= 224) return true; // multicast + reserved
  return false;
}

function looksLikeIPv4(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
}

/** True for an address a feed request must never be allowed to reach. */
export function isPrivateNetworkAddress(address: string): boolean {
  const value = address.toLowerCase().replace(/^\[|\]$/g, '');
  if (looksLikeIPv4(value)) return isPrivateIPv4(value);
  if (!value.includes(':')) return false;

  const mapped = value.match(/(?:^|:)ffff:(\d{1,3}(?:\.\d{1,3}){3})$/)?.[1];
  if (mapped) return isPrivateIPv4(mapped);
  if (value === '::' || value === '::1') return true;
  if (/^f[cd]/.test(value)) return true; // fc00::/7
  if (/^fe[89ab]/.test(value)) return true; // fe80::/10
  if (value.startsWith('ff')) return true; // ff00::/8
  if (value.startsWith('2001:db8:')) return true; // documentation range
  return false;
}

/**
 * Validates a URL string for storage and outbound use. Literal hosts are
 * checked here; `safeFetch` additionally resolves named hosts immediately
 * before every request and redirect.
 */
export function checkUrl(raw: string | null | undefined): UrlCheck {
  if (!raw || typeof raw !== 'string') return { ok: false, reason: 'empty url' };
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > 2048) {
    return { ok: false, reason: 'url length out of bounds' };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { ok: false, reason: 'unparseable url' };
  }

  if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
    return { ok: false, reason: `blocked protocol ${url.protocol}` };
  }
  if (url.username || url.password) {
    return { ok: false, reason: 'credentials in url' };
  }

  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (BLOCKED_HOSTNAMES.has(host)) return { ok: false, reason: 'blocked hostname' };
  if (host.endsWith('.local') || host.endsWith('.internal')) {
    return { ok: false, reason: 'internal tld' };
  }
  if (BLOCKED_EXACT_IPS.has(host)) return { ok: false, reason: 'metadata endpoint' };
  if (looksLikeIPv4(host) && isPrivateNetworkAddress(host)) {
    return { ok: false, reason: 'private ipv4 range' };
  }
  if (host.includes(':')) {
    // Raw IPv6 literals are refused outright rather than range-checked.
    return { ok: false, reason: 'raw ipv6 host' };
  }
  if (!host.includes('.')) {
    return { ok: false, reason: 'hostname without public suffix' };
  }

  return { ok: true, url };
}

export function isSafeUrl(raw: string | null | undefined): boolean {
  return checkUrl(raw).ok;
}

/** Returns the URL only if it passes the guard — otherwise null. */
export function safeUrlOrNull(raw: string | null | undefined): string | null {
  const check = checkUrl(raw);
  return check.ok && check.url ? check.url.toString() : null;
}

const TRACKING_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'gclid',
  'fbclid',
  'mc_cid',
  'mc_eid',
  'ref',
  'ref_src',
  'source',
  'at_medium',
  'at_campaign',
];

/**
 * Canonical form used for dedupe level 2: lowercase host, no `www.`, no
 * tracking parameters, no fragment, no trailing slash, sorted query.
 */
export function canonicalizeUrl(raw: string): string {
  const check = checkUrl(raw);
  if (!check.ok || !check.url) return raw.trim().toLowerCase();
  const url = check.url;

  url.hash = '';
  url.hostname = url.hostname.toLowerCase().replace(/^www\./, '');
  url.protocol = 'https:';
  url.port = '';

  for (const param of TRACKING_PARAMS) url.searchParams.delete(param);
  const entries = [...url.searchParams.entries()].sort(([a], [b]) => a.localeCompare(b));
  url.search = '';
  for (const [key, value] of entries) url.searchParams.append(key, value);

  let out = url.toString();
  if (out.endsWith('/') && url.pathname !== '/') out = out.slice(0, -1);
  if (out.endsWith('/') && url.search === '') out = out.slice(0, -1);
  return out;
}

export function extractDomain(raw: string): string | null {
  const check = checkUrl(raw);
  if (!check.ok || !check.url) return null;
  return check.url.hostname.toLowerCase().replace(/^www\./, '');
}
