import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { Card } from '@/components/ui/primitives';
import { adminEmail, getSession, isAuthConfigured } from '@/lib/auth/session';

import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Admin sign in', robots: { index: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (session) redirect('/admin');

  const params = await searchParams;
  const raw = params.next;
  const next = (Array.isArray(raw) ? raw[0] : raw) ?? '/admin';

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-6">
      <div className="mb-8">
        <p className="text-[15px] font-semibold tracking-tight text-mist-100">
          Belgian<span className="text-accent-500">Breaches</span>
        </p>
        <p className="label-xs mt-2">Editorial administration</p>
      </div>

      <Card className="p-6">
        <LoginForm next={next.startsWith('/admin') ? next : '/admin'} defaultEmail={adminEmail()} />
      </Card>

      {!isAuthConfigured() ? (
        <p className="mt-4 rounded border border-warning-500/35 bg-warning-500/[0.07] p-3 text-xs leading-relaxed text-mist-300">
          Authentication is not configured yet. Copy <code>.env.example</code> to{' '}
          <code>.env.local</code>, set <code>ADMIN_PASSWORD</code> and a 32-character{' '}
          <code>AUTH_SECRET</code>, then restart the dev server.
        </p>
      ) : null}
    </div>
  );
}
