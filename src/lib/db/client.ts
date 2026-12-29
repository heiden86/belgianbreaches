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
 * endpoint and Supabase's poolers multiplex statements across backends, where a
 * named prepared statement from an earlier request is not guaranteed to exist.
 *
 * On Supabase, use the SESSION pooler on port 5432, not the transaction pooler
 * on 6543, despite 6543 being the documented choice for serverless. Over eight
 * connect-and-query cycles against this project's database, 6543 had a median
 * of 3.9 s with peaks near 8 s while 5432 held a steady 246 ms — same host,
 * same credentials, same certificate, measured back to back from one machine.
 * A Vercel build on 6543 failed with the matching signature, which is weaker
 * evidence than the timings but points the same way.
 *
 * Four seconds spent opening a connection is enough to exhaust the 60 s
 * static-generation budget on any page issuing several queries, and that is how
 * this surfaced: /map, /sources, /sectors and /cross-border all timing out
 * while every individual query they ran took milliseconds. Re-measure before
 * moving back; the transaction pooler is the better fit on paper and this may
 * well have been a capacity problem on one project rather than a rule.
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
        '(Neon: the -pooler host; Supabase: the session pooler on port 5432).',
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
