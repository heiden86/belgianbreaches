import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

/**
 * Admin session (spec §6 "Supabase Auth or an equivalent solution", §42).
 *
 * A signed, HttpOnly cookie holding nothing but the user id and an expiry. No
 * token ever reaches client JavaScript, and the prototype needs no external
 * identity provider to run. Swapping in Supabase Auth later means replacing
 * `getSession` / `signIn` — call sites only use `requireAdmin()`.
 */

export const SESSION_COOKIE = 'bb_session';
const SESSION_TTL_MS = 12 * 3_600_000;

export interface AdminSession {
  userId: string;
  role: 'admin' | 'editor';
  expiresAt: number;
}

function secret(): string {
  const value = process.env.AUTH_SECRET?.trim();
  if (!value || value.length < 16) {
    // Refusing to start with a weak signing key is deliberate: a predictable
    // secret would make the admin cookie forgeable.
    throw new Error(
      'AUTH_SECRET is missing or too short. Set it in .env.local (32+ characters).',
    );
  }
  return value;
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

export function encodeSession(session: AdminSession): string {
  const payload = Buffer.from(JSON.stringify(session), 'utf8').toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function decodeSession(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as AdminSession;
    if (!session.userId || typeof session.expiresAt !== 'number') return null;
    if (session.expiresAt < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

export function newSession(userId: string, role: AdminSession['role'] = 'admin'): AdminSession {
  return { userId, role, expiresAt: Date.now() + SESSION_TTL_MS };
}

export async function getSession(): Promise<AdminSession | null> {
  const store = await cookies();
  return decodeSession(store.get(SESSION_COOKIE)?.value);
}

/** Verifies the submitted password against ADMIN_PASSWORD in constant time. */
export function verifyPassword(submitted: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? '';
  if (expected.length === 0) return false;
  const a = Buffer.from(submitted);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function adminEmail(): string {
  return process.env.ADMIN_EMAIL?.trim() || 'admin@belgianbreaches.be';
}

export function isAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET?.trim()) && Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  secure: process.env.NODE_ENV === 'production',
  maxAge: SESSION_TTL_MS / 1000,
} as const;
