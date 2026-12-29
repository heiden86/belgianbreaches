/**
 * TLS policy for the Postgres connection.
 *
 * The connection carries the whole corpus and every admin write, and on Vercel
 * it crosses the public internet to a managed provider, so an unencrypted
 * session is not acceptable. A connection string is not a safe place to rely on
 * for this: `sslmode` is easy to drop when copying one between dashboards, and
 * dropping it silently downgrades to cleartext rather than failing.
 *
 * So encryption is decided here, not by the URL:
 *
 *   - a loopback host is left unencrypted, because a local development database
 *     has no network to sniff and demanding a certificate from it only makes
 *     the project harder to run;
 *   - any other host gets TLS, and an explicit `sslmode` in the URL may raise
 *     the bar but never lower it.
 *
 * The default for a remote host is `require`, which encrypts without verifying
 * the certificate chain. That stops passive interception but not an active
 * machine-in-the-middle; `verify-full` stops both and is what you want whenever
 * the provider's CA is in the trust store. Put `?sslmode=verify-full` in
 * DATABASE_URL to ask for it.
 */
export type SslSetting = false | 'require' | 'verify-full';

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

/** True when the URL points at a database on this machine. */
export function isLoopback(url: string): boolean {
  try {
    return LOOPBACK_HOSTS.has(new URL(url).hostname);
  } catch {
    // An unparseable URL is not demonstrably local, so it is treated as remote
    // and gets TLS. Failing closed is the whole point of this module.
    return false;
  }
}

export function sslFor(url: string): SslSetting {
  if (isLoopback(url)) return false;

  let mode: string | null = null;
  try {
    mode = new URL(url).searchParams.get('sslmode');
  } catch {
    mode = null;
  }

  // Only an upgrade is honoured. `disable`, `allow` and `prefer` all permit a
  // cleartext session, which is exactly what this function exists to prevent.
  return mode === 'verify-full' ? 'verify-full' : 'require';
}
