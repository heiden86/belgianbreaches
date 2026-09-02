'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import {
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
  adminEmail,
  encodeSession,
  isAuthConfigured,
  newSession,
  verifyPassword,
} from '@/lib/auth/session';
import { logAudit } from '@/lib/db/queries/audit';
import { log } from '@/lib/feeds/logger';
import { rateLimit } from '@/lib/security/rate-limit';

const schema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(200),
  next: z.string().max(200).optional().default('/admin'),
});

export interface LoginState {
  error: string | null;
}

export async function signIn(_previous: LoginState, formData: FormData): Promise<LoginState> {
  if (!isAuthConfigured()) {
    return {
      error:
        'Admin authentication is not configured. Set ADMIN_PASSWORD and AUTH_SECRET in .env.local, then restart the server.',
    };
  }

  const headerList = await headers();
  const ip = headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';

  // Brute-force protection on the only credential endpoint (spec §42).
  const limit = rateLimit(`login:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.allowed) {
    return { error: `Too many attempts. Try again in ${limit.retryAfterSeconds} seconds.` };
  }

  const parsed = schema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    next: formData.get('next') ?? '/admin',
  });
  if (!parsed.success) return { error: 'Invalid credentials.' };

  const emailMatches = parsed.data.email.toLowerCase() === adminEmail().toLowerCase();
  const passwordMatches = verifyPassword(parsed.data.password);

  if (!emailMatches || !passwordMatches) {
    log.warn({ event: 'admin_login_failed', ip });
    // One message for both cases so the form never reveals which half was wrong.
    return { error: 'Invalid credentials.' };
  }

  const session = newSession(parsed.data.email, 'admin');
  const store = await cookies();
  store.set(SESSION_COOKIE, encodeSession(session), SESSION_COOKIE_OPTIONS);

  await logAudit({
    userId: session.userId,
    action: 'sign_in',
    entityType: 'session',
    entityId: session.userId,
  });
  log.info({ event: 'admin_login', user: session.userId });

  const target = parsed.data.next.startsWith('/admin') ? parsed.data.next : '/admin';
  redirect(target);
}

export async function signOut(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect('/admin/login');
}
