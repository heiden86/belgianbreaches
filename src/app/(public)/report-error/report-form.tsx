'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

import { Button } from '@/components/ui/primitives';
import { submitErrorReport, type ReportState } from './actions';

const INITIAL: ReportState = { status: 'idle', message: '' };

export function ReportForm({ incidentSlug }: { incidentSlug: string }) {
  const [state, formAction] = useActionState(submitErrorReport, INITIAL);

  if (state.status === 'success') {
    return (
      <div
        className="rounded border border-success-500/35 bg-success-500/[0.07] p-4 text-sm text-mist-200"
        role="status"
      >
        {state.message}
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state.status === 'error' ? (
        <p
          className="rounded border border-critical-500/35 bg-critical-500/[0.07] p-3 text-sm text-critical-500"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}

      <Field label="Incident reference" hint="Slug or URL of the record, if the report concerns one.">
        <input
          name="incident"
          defaultValue={incidentSlug}
          placeholder="e.g. gemeente-varenbeek-ransomware"
          className={INPUT}
        />
      </Field>

      <Field label="Category">
        <select name="category" defaultValue="factual" className={INPUT} required>
          <option value="factual">Factual error</option>
          <option value="contest">Contest a claim about my organisation</option>
          <option value="removal">Removal request</option>
          <option value="other">Other</option>
        </select>
      </Field>

      <Field label="What is wrong?" hint="Please be specific. At least 20 characters.">
        <textarea
          name="message"
          rows={6}
          required
          minLength={20}
          maxLength={4000}
          className={INPUT}
          placeholder="Describe the inaccuracy and, if possible, point to a source."
        />
      </Field>

      <Field label="Contact (optional)" hint="Email or phone, only used to follow up on this report.">
        <input name="contact" type="text" className={INPUT} autoComplete="off" />
      </Field>

      {/* Honeypot — hidden from people, irresistible to bots. */}
      <div aria-hidden className="hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Submit />
    </form>
  );
}

const INPUT =
  'w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500';

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="label-xs block">{label}</span>
      {children}
      {hint ? <span className="block text-xs text-mist-500">{hint}</span> : null}
    </label>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? 'Sending…' : 'Send report'}
    </Button>
  );
}
