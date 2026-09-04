import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { Miniflare } from 'miniflare';

/**
 * Stands in for the `cloudflare:workers` module under test (see the alias in
 * vitest.config.ts), backing the `DB` binding with a real, isolated
 * D1-compatible database so the query layer runs against actual SQLite rather
 * than a mock.
 */
const miniflare = new Miniflare({
  modules: true,
  script: 'export default { fetch() { return new Response("ok") } }',
  d1Databases: ['DB'],
});

// The Workers ambient types are not loaded in the test tsconfig, and the only
// thing this harness needs from the binding is `prepare`.
interface D1Like {
  prepare(sql: string): { run(): Promise<unknown> };
}

const bindings = await miniflare.getBindings<{ DB: D1Like }>();
export const env = { DB: bindings.DB };

/**
 * Releases the workerd child process miniflare keeps alive.
 *
 * The harness otherwise leaves it running until the vitest worker is killed.
 * Every test file that imports this module should call it from `afterAll`.
 *
 * Note this does *not* cure the intermittent "Worker exited unexpectedly" that
 * this suite shows on Windows — that was measured at 5 runs in 10 before any of
 * this was added, and it kills the worker mid-file rather than at teardown. See
 * README §16.
 */
export async function disposeTestDatabase(): Promise<void> {
  await miniflare.dispose();
}

/**
 * Applies the schema from every migration, and only the schema.
 *
 * Statements are filtered by their leading keyword rather than the file being
 * named: `drizzle/` holds both generated DDL and hand-written seed data, and the
 * tests need the tables without the fixture rows they assert against. Picking
 * DDL up automatically also means a new migration can never leave this harness
 * silently behind the real schema — which is exactly how it broke before.
 */
const DDL_KEYWORDS = /^(create|alter|drop|pragma)\b/i;

/**
 * Reference tables whose rows are part of what the schema *means* rather than
 * demonstration data: the compromised-data vocabulary is curated in config and
 * the query layer resolves incident categories against it, so a test database
 * without it is not a smaller database, it is a broken one. Incident and
 * organisation fixtures stay out — the tests assert exact counts.
 */
const REFERENCE_TABLE_INSERT = /^insert\s+(or\s+\w+\s+)?into\s+`?data_types`?/i;

const directory = join(process.cwd(), 'drizzle');
const files = (await readdir(directory)).filter((name) => name.endsWith('.sql')).sort();

for (const file of files) {
  const contents = await readFile(join(directory, file), 'utf8');
  for (const statement of contents.split('--> statement-breakpoint')) {
    const sql = statement.trim();
    if (!sql) continue;
    if (DDL_KEYWORDS.test(sql) || REFERENCE_TABLE_INSERT.test(sql)) {
      await env.DB.prepare(sql).run();
    }
  }
}
