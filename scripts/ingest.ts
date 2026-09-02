/**
 * Manual ingestion runner.
 *
 *   npm run ingest                 poll every source that is due
 *   npm run ingest -- --force      poll every enabled source now
 *   npm run ingest -- --source=ccb-news
 *   npm run ingest:test            full pipeline, writes nothing (dry run)
 */
import 'dotenv/config';

import { runIngestion } from '../src/lib/feeds/ingest';

function flag(name: string): boolean {
  return process.argv.includes(`--${name}`);
}

function option(name: string): string | undefined {
  const prefix = `--${name}=`;
  return process.argv.find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

async function main(): Promise<void> {
  const dryRun = flag('dry-run');
  const results = await runIngestion({
    // `ingest:test` is an explicit connectivity check, so it must exercise all
    // enabled feeds even when their normal polling interval is not due yet.
    force: flag('force') || dryRun || Boolean(option('source')),
    dryRun,
    onlySlug: option('source'),
    skipEnrichment: flag('no-enrichment') || dryRun,
  });

  if (results.length === 0) {
    console.log('No source was due. Use --force to poll everything now.');
    return;
  }

  const pad = (value: string | number, width: number): string => String(value).padEnd(width);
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
  console.log('');
  if (dryRun) console.log('Dry run: nothing was written to the database.');
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error('[ingest] failed:', error);
    process.exit(1);
  });
