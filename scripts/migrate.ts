/**
 * Applies the checked-in migrations to the Postgres database in DATABASE_URL.
 *
 *   npm run db:migrate            apply everything not yet applied
 *   npm run db:migrate -- --dry   list what would run, change nothing
 *
 * Codex Sites used to apply `drizzle/*.sql` during deployment. Vercel does not,
 * so this is the only thing that creates the schema — run it once against a new
 * database before the first deploy, and after any migration is added.
 *
 * Each file is applied inside one transaction and recorded, so a half-applied
 * file can never be marked done and re-running is a no-op.
 */
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { config as loadEnv } from 'dotenv';
import postgres from 'postgres';

import { sslFor } from '../src/lib/db/ssl';

loadEnv({ path: '.env.local' });
loadEnv({ path: '.env' });

const MIGRATIONS_DIR = join(process.cwd(), 'drizzle');

async function main(): Promise<void> {
  const dry = process.argv.includes('--dry');
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    console.error(
      '[migrate] DATABASE_URL is not set.\n' +
        '          Put the Postgres connection string in .env.local, or export it.',
    );
    process.exit(1);
  }

  // `max: 1` keeps the statements in one session: migrations are ordered, and a
  // pooled second connection could run a later file against an earlier schema.
  // TLS comes from the host, not from the URL's sslmode — see src/lib/db/ssl.ts.
  const sql = postgres(url, { max: 1, prepare: false, ssl: sslFor(url), onnotice: () => {} });

  try {
    await sql`
      create table if not exists "_migrations" (
        "name" text primary key,
        "applied_at" timestamp with time zone not null default now()
      )
    `;

    const applied = new Set(
      (await sql<{ name: string }[]>`select "name" from "_migrations"`).map((r) => r.name),
    );

    const files = (await readdir(MIGRATIONS_DIR)).filter((n) => n.endsWith('.sql')).sort();
    const pending = files.filter((name) => !applied.has(name));

    if (pending.length === 0) {
      console.log(`[migrate] up to date — ${files.length} migration(s) already applied`);
      return;
    }

    if (dry) {
      console.log(`[migrate] ${pending.length} pending:`);
      for (const name of pending) console.log(`          ${name}`);
      return;
    }

    for (const name of pending) {
      const contents = await readFile(join(MIGRATIONS_DIR, name), 'utf8');
      const statements = contents
        .split('--> statement-breakpoint')
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && !s.split('\n').every((line) => line.trim().startsWith('--')));

      await sql.begin(async (tx) => {
        for (const statement of statements) {
          await tx.unsafe(statement);
        }
        await tx`insert into "_migrations" ("name") values (${name})`;
      });

      console.log(`[migrate] ${name}: ${statements.length} statement(s)`);
    }

    const tables = await sql<{ count: string }[]>`
      select count(*)::text as count from information_schema.tables where table_schema = 'public'
    `;
    const count = tables[0]?.count ?? '0';
    console.log(`[migrate] done — ${pending.length} migration(s) applied, ${count} tables`);
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((error: unknown) => {
  console.error('[migrate] failed:', error);
  process.exit(1);
});
