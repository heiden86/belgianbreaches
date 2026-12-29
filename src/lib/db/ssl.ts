import { readFileSync } from 'node:fs';
import { rootCertificates } from 'node:tls';

import { SUPABASE_ROOT_2021_CA } from './ca-certificates';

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
 *   - `require` does NOT lower a remote host to unverified TLS. Providers emit
 *     `?sslmode=require` in the connection strings they hand out — Supabase and
 *     Neon both do — so honouring it would mean the ordinary copy-paste path
 *     silently loses certificate checking, which is the invisible downgrade
 *     this module exists to prevent. It is read as a floor, not a ceiling;
 *   - dropping below verification on a remote host therefore takes an operator
 *     saying so out of band, through DATABASE_TLS_INSECURE=1, which no provider
 *     ever sets. On a loopback host `require` is honoured as written, since the
 *     default there is no encryption at all and asking for some is no downgrade;
 *   - `disable`, `allow` and `prefer` are ignored rather than obeyed: each
 *     permits a cleartext session, which is what this module exists to prevent.
 *     Anything else unrecognised is a mistake and throws, because guessing at a
 *     misspelled security setting is how one ends up unencrypted;
 *   - otherwise a loopback host is left unencrypted, so a local development
 *     database still runs without certificates, and every other host is
 *     verified in full.
 *
 * Verification means the full chain and hostname are checked. `require` would
 * stop only passive interception: it accepts any certificate, including one
 * presented by a machine in the middle.
 *
 * Verification is checked against the system store plus the extra roots in
 * {@link ca-certificates}, because Supabase signs its Postgres endpoints with
 * its own CA rather than a publicly trusted one. An operator can add another
 * through DATABASE_CA_CERT, as inline PEM or a path to one.
 */
export type SslSetting = false | 'require' | VerifiedTls;

/** Node TLS options that verify the chain and the hostname. */
export interface VerifiedTls {
  rejectUnauthorized: true;
  ca: string[];
}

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
function queryParamAll(url: string, name: string): string[] {
  const start = url.indexOf('?');
  if (start === -1) return [];
  // getAll, not get: a repeated parameter would otherwise be read as its first
  // occurrence only, so `?host=localhost&host=db.example.com` would look local.
  return new URLSearchParams(url.slice(start + 1)).getAll(name);
}

/** Opt-out of certificate checking, deliberately not expressible in a URL. */
function insecureOptIn(): boolean {
  return process.env.DATABASE_TLS_INSECURE?.trim() === '1';
}

/** An operator-supplied root, given inline or as a path to a PEM file. */
function operatorCa(): string | null {
  const value = process.env.DATABASE_CA_CERT?.trim();
  if (!value) return null;
  if (value.startsWith('-----BEGIN')) return value;
  try {
    return readFileSync(value, 'utf8');
  } catch (cause) {
    // Refusing here is the point: carrying on would fall back to a trust store
    // the operator has already said is not the right one.
    throw new Error(`DATABASE_CA_CERT points at ${value}, which could not be read.`, { cause });
  }
}

let trustStore: string[] | null = null;

/**
 * The system roots plus the extra ones. Appending rather than replacing keeps
 * publicly trusted providers working while adding the private CAs that managed
 * Postgres hosts actually use.
 */
function verifying(): VerifiedTls {
  if (!trustStore) {
    const extra = [SUPABASE_ROOT_2021_CA, operatorCa()].filter((pem): pem is string => pem !== null);
    trustStore = [...rootCertificates, ...extra];
  }
  return { rejectUnauthorized: true, ca: trustStore };
}

/** Test seam: the trust store is cached, and DATABASE_CA_CERT is read once. */
export function resetTrustStoreForTests(): void {
  trustStore = null;
}

/**
 * Every host the driver might connect to: the authority, plus any `host=`
 * parameter, which libpq-style strings use to list alternatives.
 */
function hostsOf(url: string): string[] {
  const hosts: string[] = [];

  for (const override of queryParamAll(url, 'host')) {
    hosts.push(...override.split(',').map((h) => h.trim()).filter(Boolean));
  }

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

/** True when the setting checks the certificate chain. */
export function verifies(setting: SslSetting): boolean {
  return typeof setting === 'object' && setting.rejectUnauthorized;
}

export function sslFor(url: string): SslSetting {
  const declared = [
    ...new Set(queryParamAll(url, 'sslmode').map((value) => value.trim().toLowerCase())),
  ];

  if (declared.length > 1) {
    // Which one the driver would pick is a guess, and guessing here decides
    // whether the session is encrypted.
    throw new Error(
      `DATABASE_URL declares conflicting sslmode values (${declared.join(', ')}). Keep one.`,
    );
  }

  const mode = declared[0];
  if (mode && !VERIFYING.has(mode) && mode !== 'require' && !PERMISSIVE.has(mode)) {
    throw new Error(
      `DATABASE_URL has sslmode=${mode}, which is not a recognised value. Use verify-full.`,
    );
  }

  // An explicit request to verify is honoured anywhere, local included.
  if (mode && VERIFYING.has(mode)) return verifying();

  if (isLoopback(url)) return mode === 'require' ? 'require' : false;

  return insecureOptIn() ? 'require' : verifying();
}
