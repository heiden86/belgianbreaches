'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

import { Button } from '@/components/ui/primitives';
import { getDictionary, type Locale } from '@/i18n';
import { submitErrorReport, type ReportState } from './actions';

const INITIAL: ReportState = { status: 'idle', message: '' };

export function ReportForm({
  incidentSlug,
  locale,
}: {
  incidentSlug: string;
  locale: Locale;
}) {
  const t = getDictionary(locale).reportForm;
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

      <Field label={t.referenceLabel} hint={t.referenceHint}>
        <input
          name="incident"
          defaultValue={incidentSlug}
          placeholder={t.referencePlaceholder}
          className={INPUT}
        />
      </Field>

      <Field label={t.categoryLabel}>
        <select name="category" defaultValue="factual" className={INPUT} required>
          <option value="factual">{t.categoryFactual}</option>
          <option value="contest">{t.categoryContest}</option>
          <option value="removal">{t.categoryRemoval}</option>
          <option value="other">{t.categoryOther}</option>
        </select>
      </Field>

      <Field label={t.messageLabel} hint={t.messageHint}>
        <textarea
          name="message"
          rows={6}
          required
          minLength={20}
          maxLength={4000}
          className={INPUT}
          placeholder={t.messagePlaceholder}
        />
      </Field>

      <Field label={t.contactLabel} hint={t.contactHint}>
        <input name="contact" type="text" className={INPUT} autoComplete="off" />
      </Field>

      {/* Honeypot — hidden from people, irresistible to bots. */}
      <div aria-hidden className="hidden">
        <label>
          {t.honeypotLabel}
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Submit sending={t.sending} send={t.send} />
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

function Submit({ sending, send }: { sending: string; send: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? sending : send}
    </Button>
  );
}
