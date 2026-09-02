/**
 * Smoke tests — `npm run test:smoke`.
 *
 * Boots the production build, requests the pages that matter and asserts that
 * each one returns 200 and actually contains the content it is supposed to.
 * Run `npm run build` (and `npm run db:seed`) first.
 */
import 'dotenv/config';

import { spawn, type ChildProcess } from 'node:child_process';
import { createRequire } from 'node:module';

interface Check {
  path: string;
  expectStatus?: number;
  mustContain?: string[];
  description: string;
}

const PORT = Number(process.env.SMOKE_PORT ?? 3311);
const BASE = process.env.SMOKE_BASE_URL ?? `http://127.0.0.1:${PORT}`;

const CHECKS: Check[] = [
  { path: '/', description: 'homepage', mustContain: ['Belgium Cyber', 'Latest incidents'] },
  { path: '/incidents', description: 'incident listing', mustContain: ['Incidents'] },
  {
    path: '/incidents?source=ccb-news&organisation=meridiaan-logistics',
    description: 'combined incident filters',
    mustContain: ['Incidents'],
  },
  { path: '/organisations', description: 'organisations', mustContain: ['Organisations'] },
  { path: '/groups', description: 'threat actors', mustContain: ['Threat actors'] },
  { path: '/statistics', description: 'statistics', mustContain: ['Statistics'] },
  {
    path: '/statistics?from=2025-01-01&to=2027-01-01',
    description: 'custom statistics period',
    mustContain: ['2025-01-01', '2027-01-01'],
  },
  { path: '/map', description: 'map', mustContain: ['Map'] },
  { path: '/alerts', description: 'alerts', mustContain: ['Alerts'] },
  { path: '/sources', description: 'sources', mustContain: ['Sources'] },
  { path: '/methodology', description: 'methodology', mustContain: ['Methodology'] },
  { path: '/rss.xml', description: 'public RSS feed', mustContain: ['<rss'] },
  { path: '/sitemap.xml', description: 'sitemap', mustContain: ['<urlset'] },
  { path: '/robots.txt', description: 'robots', mustContain: ['Sitemap'] },
  { path: '/admin/login', description: 'admin login', mustContain: ['Sign in'] },
  { path: '/admin', description: 'admin is protected', expectStatus: 200, mustContain: ['Sign in'] },
  { path: '/admin/inbox', description: 'inbox is protected', mustContain: ['Sign in'] },
  { path: '/api/cron/ingest?secret=wrong', description: 'cron rejects a bad secret', expectStatus: 401 },
  { path: '/incidents/does-not-exist', description: '404 for unknown slug', expectStatus: 404 },
];

async function waitForServer(timeoutMs = 60_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${BASE}/`, { redirect: 'manual' });
      if (response.status > 0) return;
    } catch {
      // Server is not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Server did not become reachable at ${BASE}`);
}

async function main(): Promise<void> {
  let server: ChildProcess | null = null;

  if (!process.env.SMOKE_BASE_URL) {
    // Launch Next's own JS entrypoint with the current Node binary: no shell,
    // no .cmd shim, identical behaviour on Windows and POSIX.
    const require_ = createRequire(import.meta.url);
    const nextBin = require_.resolve('next/dist/bin/next');
    server = spawn(process.execPath, [nextBin, 'start', '--port', String(PORT)], {
      stdio: 'ignore',
      shell: false,
      env: { ...process.env, PORT: String(PORT) },
    });
  }

  let failures = 0;
  try {
    await waitForServer();

    for (const check of CHECKS) {
      const expected = check.expectStatus ?? 200;
      let status = 0;
      let body = '';
      try {
        const response = await fetch(`${BASE}${check.path}`, { redirect: 'follow' });
        status = response.status;
        body = await response.text();
      } catch (error) {
        console.log(`FAIL  ${check.path} — ${error instanceof Error ? error.message : error}`);
        failures += 1;
        continue;
      }

      const missing = (check.mustContain ?? []).filter((needle) => !body.includes(needle));
      const ok = status === expected && missing.length === 0;
      if (ok) {
        console.log(`PASS  ${check.path.padEnd(32)} ${check.description}`);
      } else {
        failures += 1;
        console.log(
          `FAIL  ${check.path.padEnd(32)} ${check.description} — status ${status} (expected ${expected})` +
            (missing.length > 0 ? `, missing: ${missing.join(', ')}` : ''),
        );
      }
    }
  } finally {
    server?.kill();
  }

  console.log('');
  console.log(failures === 0 ? `All ${CHECKS.length} smoke checks passed.` : `${failures} smoke check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error: unknown) => {
  console.error('[smoke] failed:', error);
  process.exit(1);
});
