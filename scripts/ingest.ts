/**
 * Ingestion runner.
 *
 *   npm run ingest                    poll every source that is due
 *   npm run ingest -- --force         poll every enabled source now
 *   npm run ingest -- --url=https://…  run against a deployed instance
 *   npm run ingest:test               connectivity check, writes nothing
 *
 * This drives the `/api/cron/ingest` endpoint rather than running the pipeline
 * in Node. The pipeline reads its database through the Cloudflare `DB` binding,
 * which only exists inside the Workers runtime — importing it from Node fails
 * outright. Going through HTTP also means the CLI exercises the exact code path
 * a real cron trigger takes, instead of a Node lookalike of it.
 *
 * Start `npm run dev` first, or point --url at a deployed instance.
 */
import { config as loadEnv } from 'dotenv';

// `dotenv/config` only reads `.env`; the project's secrets live in `.env.local`,
// which is what the dev server itself loads.
loadEnv({ path: '.env.local' });
loadEnv({ path: '.env' });

function flag(name: string): boolean {
  return process.argv.includes(`--${name}`);
}

function option(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

interface SourceResult {
  sourceSlug: string;
  status: string;
  fetched: number;
  created: number;
  duplicates: number;
  filtered: number;
  errorMessage: string | null;
  durationMs: number;
}

interface IngestResponse {
  ok: boolean;
  error?: string;
  durationMs?: number;
  results?: SourceResult[];
}

const pad = (value: string | number, width: number): string => String(value).padEnd(width);

async function main(): Promise<void> {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    console.error('[ingest] CRON_SECRET is not set. Add it to .env.local.');
    process.exit(1);
  }

  const base = (
    option('url') ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    'http://localhost:3000'
  ).replace(/\/+$/, '');

  const dryRun = flag('dry-run');
  const target = new URL('/api/cron/ingest', base);
  if (flag('force')) target.searchParams.set('force', '1');
  if (dryRun) target.searchParams.set('dryRun', '1');

  console.log(`[ingest] POST ${target.origin}${target.pathname}${target.search}`);

  let response: Response;
  try {
    response = await fetch(target, {
      method: 'POST',
      headers: { authorization: `Bearer ${secret}` },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[ingest] cannot reach ${base}: ${message}`);
    console.error('[ingest] Is the server running? Start it with `npm run dev`.');
    process.exit(1);
  }

  if (response.status === 401) {
    console.error('[ingest] rejected: the CRON_SECRET does not match the running server.');
    process.exit(1);
  }

  const body = (await response.json().catch(() => null)) as IngestResponse | null;
  if (!response.ok || !body?.ok) {
    console.error(`[ingest] failed: HTTP ${response.status} ${body?.error ?? ''}`.trim());
    process.exit(1);
  }

  const results = body.results ?? [];
  if (results.length === 0) {
    console.log('No source was due. Use --force to poll everything now.');
    return;
  }

  console.log('');
  console.log(
    `${pad('SOURCE', 22)}${pad('STATUS', 10)}${pad('FETCHED', 9)}${pad('CREATED', 9)}${pad('DUPES', 8)}${pad('FILTERED', 10)}TIME`,
  );
  for (const r of results) {
    console.log(
      `${pad(r.sourceSlug, 22)}${pad(r.status, 10)}${pad(r.fetched, 9)}${pad(r.created, 9)}${pad(r.duplicates, 8)}${pad(r.filtered, 10)}${r.durationMs} ms`,
    );
    if (r.errorMessage) console.log(`  └─ ${r.errorMessage}`);
  }

  const failed = results.filter((r) => r.status === 'ERROR');
  console.log('');
  console.log(`[ingest] ${results.length} sources in ${body.durationMs ?? 0} ms, ${failed.length} failed`);
  if (dryRun) console.log('[ingest] dry run: nothing was written to the database.');
  if (failed.length > 0) process.exit(1);
}

main().catch((error: unknown) => {
  console.error('[ingest] failed:', error);
  process.exit(1);
});
