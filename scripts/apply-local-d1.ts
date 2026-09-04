/**
 * Applies the checked-in D1 migrations to the **local** miniflare database.
 *
 * Sites applies `drizzle/*.sql` to the production D1 during deployment, but the
 * local dev runtime starts from an empty database, so `npm run dev` renders a
 * 500 until the schema and the seed have been loaded once.
 *
 *   npm run db:local              apply schema + seed
 *   npm run db:local -- --reset   drop the local database first
 *
 * Stop the dev server before running this: miniflare holds the file open.
 */
import { readFile, readdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const D1_DIR = join(process.cwd(), '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
const MIGRATIONS_DIR = join(process.cwd(), 'drizzle');

/** The local D1 lives in the single non-metadata SQLite file miniflare created. */
async function findLocalDatabase(): Promise<string | null> {
  if (!existsSync(D1_DIR)) return null;
  const entries = await readdir(D1_DIR);
  const candidates = entries.filter(
    (name) => name.endsWith('.sqlite') && name !== 'metadata.sqlite',
  );
  const first = candidates[0];
  return first ? join(D1_DIR, first) : null;
}

async function main(): Promise<void> {
  const reset = process.argv.includes('--reset');

  const dbPath = await findLocalDatabase();
  if (!dbPath) {
    console.error(
      '[db:local] No local D1 database found.\n' +
        '           Run `npm run dev` once so miniflare provisions it, stop it, then re-run this.',
    );
    process.exit(1);
  }

  if (reset) {
    await rm(dbPath, { force: true });
    console.log('[db:local] removed the existing local database');
  }

  const files = (await readdir(MIGRATIONS_DIR)).filter((name) => name.endsWith('.sql')).sort();

  const db = new DatabaseSync(dbPath);
  const runSql = db.exec.bind(db);
  let applied = 0;

  try {
    for (const file of files) {
      const sql = await readFile(join(MIGRATIONS_DIR, file), 'utf8');
      let count = 0;

      for (const statement of sql.split('--> statement-breakpoint')) {
        const trimmed = statement.trim();
        if (trimmed.length === 0) continue;
        try {
          runSql(trimmed);
          count += 1;
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          // Re-running a schema migration on an existing database is expected
          // to report the object already being there: "already exists" from
          // CREATE, "duplicate column name" from ALTER TABLE ADD. Anything else
          // is a genuine failure.
          if (/already exists|duplicate column name/i.test(message)) continue;
          throw new Error(`${file}: ${message}\n  statement: ${trimmed.slice(0, 160)}`);
        }
      }

      applied += count;
      console.log(`[db:local] ${file}: ${count} statements`);
    }

    const tables = db
      .prepare("select count(*) as n from sqlite_master where type = 'table'")
      .get() as { n: number };
    const incidents = db.prepare('select count(*) as n from incidents').get() as { n: number };
    const rawItems = db.prepare('select count(*) as n from raw_feed_items').get() as { n: number };

    console.log(
      `[db:local] done — ${applied} statements, ${tables.n} tables, ` +
        `${incidents.n} incidents, ${rawItems.n} inbox items`,
    );
  } finally {
    db.close();
  }
}

main().catch((error: unknown) => {
  console.error('[db:local] failed:', error);
  process.exit(1);
});
