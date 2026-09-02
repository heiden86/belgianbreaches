import { env } from 'cloudflare:workers';
import { drizzle, type DrizzleD1Database } from 'drizzle-orm/d1';

import { schema } from './schema';

export type Database = DrizzleD1Database<typeof schema>;
export type DriverName = 'd1';

let cachedDb: Database | undefined;

/** Returns the Sites-provisioned D1 database through its logical DB binding. */
export async function getDb(): Promise<Database> {
  if (!env.DB) {
    throw new Error(
      'Cloudflare D1 binding `DB` is unavailable. Keep `d1: "DB"` in .openai/hosting.json.',
    );
  }
  cachedDb ??= drizzle(env.DB, { schema });
  return cachedDb;
}

export async function getDriver(): Promise<DriverName> {
  return 'd1';
}
