/**
 * TLS policy for the Postgres connection.
 *
 * The connection carries the whole corpus and every admin write, and on Vercel
 * it crosses the public internet to a managed provider, so this is decided here
 * rather than left to the connection string. `sslmode` is easy to drop when
 * copying a URL between dashboards, and dropping it would otherwise downgrade
 * the session silently instead of failing — an invisible failure mode.
 *
 * The rules, in order:
 *
 *   - a URL that explicitly asks for verification (`verify-full`, `verify-ca`)
 *     gets it, wherever it points;
 *   - a URL that explicitly asks for `require` gets encryption without
 *     certificate checking. That is a deliberate downgrade, and the only reason
 *     to write it is a provider whose CA is not in the trust store;
 *   - `disable`, `allow` and `prefer` are ignored rather than obeyed: each
 *     permits a cleartext session, which is what this module exists to prevent.
 *     Anything else unrecognised is a mistake and throws, because guessing at a
 *     misspelled security setting is how one ends up unencrypted;
 *   - otherwise a loopback host is left unencrypted, so a local development
 *     database still runs without certificates, and every other host is
 *     verified in full.
 *
 * Verification is the default for a remote host because `require` stops only
 * passive interception: it accepts any certificate, including one presented by
 * a machine in the middle. Both Neon's and Supabase's pooled endpoints use
 * publicly trusted certificates, so verification costs nothing there.
 */
export type SslSetting = false | 'require' | 'verify-full';

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

/** Modes that ask for the certificate chain to be checked. */
const VERIFYING = new Set(['verify-full', 'verify-ca']);

/**
 * Modes that tolerate cleartext. Recognised so they can be ignored rather than
 * mistaken for a typo and thrown on.
 */
const PERMISSIVE = new Set(['disable', 'allow', 'prefer']);

/**
 * Reads a query parameter without parsing the authority.
 *
 * `new URL()` rejects a libpq-style multi-host connection string, and reading
 * the query through it would therefore silently lose `sslmode` on exactly the
 * URLs whose host is hardest to pin down.
 */
function queryParam(url: string, name: string): string | null {
  const start = url.indexOf('?');
  if (start === -1) return null;
  const query = new URLSearchParams(url.slice(start + 1));
  return query.get(name);
}

/**
 * Every host the driver might connect to: the authority, plus any `host=`
 * parameter, which libpq-style strings use to list alternatives.
 */
function hostsOf(url: string): string[] {
  const hosts: string[] = [];

  const override = queryParam(url, 'host');
  if (override) hosts.push(...override.split(',').map((h) => h.trim()).filter(Boolean));

  try {
    const { hostname } = new URL(url);
    if (hostname) hosts.push(hostname);
  } catch {
    // Unparseable authority: nothing to add, and hostsOf's caller treats an
    // empty or partial list as "not demonstrably local".
  }

  return hosts;
}

/**
 * True only when every host the driver could reach is on this machine. A URL
 * that names even one remote host is remote.
 */
export function isLoopback(url: string): boolean {
  const hosts = hostsOf(url);
  if (hosts.length === 0) return false;
  return hosts.every((host) => LOOPBACK_HOSTS.has(host.toLowerCase()));
}

export function sslFor(url: string): SslSetting {
  const mode = queryParam(url, 'sslmode')?.trim().toLowerCase();

  if (mode) {
    if (VERIFYING.has(mode)) return 'verify-full';
    if (mode === 'require') return 'require';
    if (!PERMISSIVE.has(mode)) {
      throw new Error(
        `DATABASE_URL has sslmode=${mode}, which is not a recognised value. ` +
          'Use verify-full, or require only when the provider\'s CA is not trusted.',
      );
    }
  }

  return isLoopback(url) ? false : 'verify-full';
}
