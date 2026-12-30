import { afterEach, describe, expect, it } from 'vitest';

/**
 * The site's address must never fall back to localhost in a deployment.
 *
 * It did, everywhere, for as long as the site has been live: SITE_URL was
 * never set on Vercel and six files each carried their own
 * `?? 'http://localhost:3000'`, so the sitemap advertised localhost URLs, the
 * RSS feed linked to them, and subscribers were mailed them.
 */

const KEYS = ['SITE_URL', 'VERCEL_PROJECT_PRODUCTION_URL'] as const;
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));

afterEach(() => {
  for (const key of KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

async function load() {
  const mod = await import('@/lib/site-url');
  return mod.siteUrl;
}

describe('siteUrl', () => {
  it('prefers an explicit SITE_URL, for a custom domain', async () => {
    process.env.SITE_URL = 'https://belgianbreaches.be';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'belgianbreaches.vercel.app';
    expect((await load())()).toBe('https://belgianbreaches.be');
  });

  it('falls back to the deployment domain rather than to localhost', async () => {
    delete process.env.SITE_URL;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'belgianbreaches.vercel.app';
    expect((await load())()).toBe('https://belgianbreaches.vercel.app');
  });

  it('uses localhost only when nothing is deployed', async () => {
    delete process.env.SITE_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    expect((await load())()).toBe('http://localhost:3000');
  });

  it('does not double the slash when a value carries a trailing one', async () => {
    process.env.SITE_URL = 'https://belgianbreaches.be/';
    expect(`${(await load())()}/fr`).toBe('https://belgianbreaches.be/fr');
  });

  it('ignores a blank value instead of serving an empty address', async () => {
    process.env.SITE_URL = '   ';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'belgianbreaches.vercel.app';
    expect((await load())()).toBe('https://belgianbreaches.vercel.app');
  });
});
