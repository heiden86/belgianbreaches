import { redirect } from 'next/navigation';

import { getSession, type AdminSession } from './session';

/** Server-side guard for admin pages and server actions. */
export async function requireAdmin(returnTo = '/admin'): Promise<AdminSession> {
  const session = await getSession();
  if (!session) redirect(`/admin/login?next=${encodeURIComponent(returnTo)}`);
  return session;
}

/** Guard for route handlers: returns null instead of redirecting. */
export async function requireAdminApi(): Promise<AdminSession | null> {
  return getSession();
}

/** Constant-time-ish comparison for the cron secret. */
export function isValidCronSecret(provided: string | null): boolean {
  const expected = process.env.CRON_SECRET?.trim();
  if (!expected) return false;
  if (!provided) return false;
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i += 1) {
    diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}
