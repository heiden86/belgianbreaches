import { readFile } from 'node:fs/promises';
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

const bindings = await miniflare.getBindings<{ DB: any }>();
export const env = { DB: bindings.DB };

const migration = await readFile(join(process.cwd(), 'drizzle', '0000_magenta_vision.sql'), 'utf8');
for (const statement of migration.split('--> statement-breakpoint')) {
  const sql = statement.trim();
  if (sql) await env.DB.prepare(sql).run();
}
