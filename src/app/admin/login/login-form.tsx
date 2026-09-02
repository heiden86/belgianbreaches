'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

import { Button } from '@/components/ui/primitives';
import { signIn, type LoginState } from './actions';

const INITIAL: LoginState = { error: null };

export function LoginForm({ next, defaultEmail }: { next: string; defaultEmail: string }) {
  const [state, formAction] = useActionState(signIn, INITIAL);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />

      {state.error ? (
        <p
          className="rounded border border-critical-500/35 bg-critical-500/[0.07] p-3 text-sm text-critical-500"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}

      <label className="block space-y-1.5">
        <span className="label-xs block">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="username"
          defaultValue={defaultEmail}
          className="w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100"
        />
      </label>

      <label className="block space-y-1.5">
        <span className="label-xs block">Password</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100"
        />
      </label>

      <Submit />
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" className="w-full" disabled={pending}>
      {pending ? 'Signing in…' : 'Sign in'}
    </Button>
  );
}
