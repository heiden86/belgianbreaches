import type { ExtractTablesWithRelations } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres, { type Sql } from 'postgres';

import { schema } from './schema';
import { sslFor } from './ssl';

/**
 * Deliberately the driver-agnostic drizzle type rather than the postgres.js one:
 * production talks to Postgres over a socket while the integration test talks to
 * PGlite in-process, and the query layer must typecheck against both.
 */
export type Database = PgDatabase<
  PgQueryResultHKT,
  typeof schema,
  ExtractTablesWithRelations<typeof schema>
>;
export type DriverName = 'postgres';

/**
 * Serverless connection handling.
 *
 * Each Vercel function instance gets at most one connection and keeps it for
 * as long as the instance stays warm, so a burst of requests on one instance
 * does not open a connection each. `prepare: false` is required: Neon's pooled
 * endpoint and Supabase's transaction pooler both multiplex statements across
 * backends, where a named prepared statement from an earlier request is not
 * guaranteed to exist.
 */
const CONNECTION_OPTIONS = {
  max: 1,
  idle_timeout: 20,
  connect_timeout: 10,
  prepare: false,
} as const;

/** TLS is decided from the host, never left to the connection string — see ssl.ts. */
const optionsFor = (url: string) => ({ ...CONNECTION_OPTIONS, ssl: sslFor(url) });

let cachedSql: Sql | undefined;
let cachedDb: Database | undefined;

function connectionString(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      'DATABASE_URL is not set. Point it at the Postgres pooled connection string ' +
        '(Neon: the -pooler host; Supabase: port 6543).',
    );
  }
  return url;
}

export async function getDb(): Promise<Database> {
  if (!cachedDb) {
    const url = connectionString();
    cachedSql ??= postgres(url, optionsFor(url));
    cachedDb = drizzle(cachedSql, { schema });
  }
  return cachedDb;
}

export async function getDriver(): Promise<DriverName> {
  return 'postgres';
}

/**
 * Replaces the cached connection. Only the test harness calls this: it swaps in
 * a PGlite-backed database so the suite runs against real Postgres semantics
 * without a server.
 */
export function __setDatabaseForTests(db: Database | undefined): void {
  cachedDb = db;
  cachedSql = undefined;
}
