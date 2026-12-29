import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';

import { __setDatabaseForTests, type Database } from '@/lib/db/client';
import { schema } from '@/lib/db/schema';

/**
 * Backs the query layer with a real, isolated PostgreSQL for the integration
 * test. PGlite is the actual Postgres engine compiled to WASM, not a mock, so
 * `to_char`, `ilike`, `filter (where …)` and the timestamptz comparisons behave
 * exactly as they will on Neon.
 *
 * Only `pipeline.integration.test.ts` needs this. It is a module the test
 * imports rather than a vitest `setupFiles` entry so the fifteen pure-logic
 * files do not each pay to boot a database.
 */

/**
 * Applies the schema from every migration, and only the schema.
 *
 * Statements are filtered by their leading keyword rather than the file being
 * named: `drizzle/` holds both generated DDL and hand-written seed data, and the
 * tests need the tables without the fixture rows they assert against. Picking
 * DDL up automatically also means a new migration can never leave this harness
 * silently behind the real schema — which is exactly how it broke before.
 */
const DDL_KEYWORDS = /^(create|alter|drop)\b/i;

/**
 * Leading SQL comments, which the keyword match must look past.
 *
 * A migration that opens by explaining itself -- the convention in this
 * repository -- starts with `--`, not with `alter`, so matching the raw text
 * skipped the whole file without a word. 0009 was applied to production and
 * silently absent from every test database, which is the exact drift the note
 * above warns about, arriving through the check meant to prevent it.
 */
const LEADING_COMMENTS = /^(?:\s*--[^\n]*\n)+/;

/**
 * Reference tables whose rows are part of what the schema *means* rather than
 * demonstration data: the compromised-data vocabulary is curated in config and
 * the query layer resolves incident categories against it, so a test database
 * without it is not a smaller database, it is a broken one. Incident and
 * organisation fixtures stay out — the tests assert exact counts.
 */
const REFERENCE_TABLE_INSERT = /^insert\s+into\s+"?data_types"?/i;

let client: PGlite | undefined;

export async function setupTestDatabase(): Promise<Database> {
  if (client) return drizzle(client, { schema });

  // An on-disk directory keeps the database out of the vitest worker's heap;
  // the test removes it in afterAll.
  client = new PGlite(process.env.PGLITE_DATA_DIR);
  await client.waitReady;

  const directory = join(process.cwd(), 'drizzle');
  const files = (await readdir(directory)).filter((name) => name.endsWith('.sql')).sort();
  let applied = 0;

  for (const file of files) {
    const contents = await readFile(join(directory, file), 'utf8');
    for (const statement of contents.split('--> statement-breakpoint')) {
      const sql = statement.trim();
      if (!sql) continue;
      const body = sql.replace(LEADING_COMMENTS, '').trim();
      if (!body) continue;
      if (DDL_KEYWORDS.test(body) || REFERENCE_TABLE_INSERT.test(body)) {
        await client.exec(sql);
        applied += 1;
      }
    }
  }

  if (applied === 0) {
    throw new Error('no DDL applied from drizzle/ — the test schema would be empty');
  }

  const db = drizzle(client, { schema });
  __setDatabaseForTests(db);
  return db;
}

/** Releases the embedded database. Called from the test's `afterAll`. */
export async function disposeTestDatabase(): Promise<void> {
  __setDatabaseForTests(undefined);
  await client?.close();
  client = undefined;
}
