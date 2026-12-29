import { describe, expect, it } from 'vitest';

import { isLoopback, sslFor } from '@/lib/db/ssl';

/**
 * The property under test is one-directional: no input may produce an
 * unencrypted session for a host that is not demonstrably on this machine.
 */
describe('Postgres TLS policy', () => {
  const REMOTE = 'postgresql://user:pw@aws-0-eu-central-1.pooler.supabase.com:6543/postgres';
  const LOCAL = 'postgresql://user:pw@localhost:5432/belgianbreaches';

  it('verifies the certificate chain for a remote host by default', () => {
    expect(sslFor(REMOTE)).toBe('verify-full');
  });

  it('leaves a local database unencrypted so it runs without certificates', () => {
    expect(sslFor(LOCAL)).toBe(false);
    expect(sslFor('postgresql://user:pw@127.0.0.1:5432/db')).toBe(false);
  });

  it('honours every verifying mode, not just verify-full', () => {
    expect(sslFor(`${REMOTE}?sslmode=verify-full`)).toBe('verify-full');
    expect(sslFor(`${REMOTE}?sslmode=verify-ca`)).toBe('verify-full');
  });

  it('treats an explicit verifying mode as binding even on a local host', () => {
    expect(sslFor(`${LOCAL}?sslmode=verify-full`)).toBe('verify-full');
  });

  it('allows an explicit, deliberate downgrade to encryption without verification', () => {
    expect(sslFor(`${REMOTE}?sslmode=require`)).toBe('require');
  });

  /**
   * The modes that would permit cleartext. Obeying them is the one thing this
   * module must never do, so they are ignored rather than honoured.
   */
  it.each(['disable', 'allow', 'prefer'])('ignores sslmode=%s rather than going cleartext', (mode) => {
    expect(sslFor(`${REMOTE}?sslmode=${mode}`)).toBe('verify-full');
  });

  it('throws on an unrecognised mode instead of guessing', () => {
    expect(() => sslFor(`${REMOTE}?sslmode=verify_full`)).toThrow(/not a recognised value/);
    expect(() => sslFor(`${REMOTE}?sslmode=verifyfull`)).toThrow(/not a recognised value/);
  });

  it('is case-insensitive about the mode', () => {
    expect(sslFor(`${REMOTE}?sslmode=VERIFY-FULL`)).toBe('verify-full');
    expect(sslFor(`${REMOTE}?sslmode=Require`)).toBe('require');
  });

  /**
   * A libpq-style `host=` parameter is what the driver actually connects to, so
   * a loopback authority does not make the target local.
   */
  it('counts a host parameter, not just the authority', () => {
    expect(isLoopback('postgresql://user:pw@localhost:5432/db?host=db.example.com')).toBe(false);
    expect(sslFor('postgresql://user:pw@localhost:5432/db?host=db.example.com')).toBe('verify-full');
  });

  it('is local only when every listed host is local', () => {
    expect(isLoopback('postgresql://user:pw@localhost:5432/db?host=localhost,127.0.0.1')).toBe(true);
    expect(isLoopback('postgresql://user:pw@localhost:5432/db?host=localhost,db.example.com')).toBe(
      false,
    );
  });

  it('does not fall back to cleartext when the URL cannot be parsed', () => {
    expect(isLoopback('not a url')).toBe(false);
    expect(sslFor('not a url')).toBe('verify-full');
    expect(sslFor('')).toBe('verify-full');
  });
});
