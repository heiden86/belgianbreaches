'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

import { IDLE, type ActionState } from '@/app/admin/action-state';
import { redactPublishedIncident, restoreRedactedIncident } from '@/app/admin/actions';
import { Button } from '@/components/ui/primitives';
import { getDictionary } from '@/i18n';
import { REDACTION_REASON_LABELS } from '@/i18n/vocabulary';
import { REDACTION_REASONS, type IncidentStatus } from '@/types';

const INPUT =
  'w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500';

/**
 * Withdrawal, kept apart from the status dropdown above it.
 *
 * Withdrawing is not "pick another status": it demands a reason and a note that
 * a reader will see, and it is the only path that can set REDACTED — the save
 * form's schema does not accept that value. Restoring is separate again, and
 * lands in DRAFT, so nothing that was taken down goes back up in one click.
 *
 * The back office is single-language by design, so it reads the English
 * dictionary directly rather than taking a locale it would never vary.
 */
export function RedactionPanel({ id, status }: { id: string; status: IncidentStatus }) {
  const t = getDictionary('en').redaction;
  const [state, formAction] = useActionState<ActionState, FormData>(
    redactPublishedIncident,
    IDLE,
  );

  if (status === 'REDACTED') {
    return (
      <>
        <p className="label-xs mb-2">{t.adminHeading}</p>
        <p className="mb-3 text-sm text-mist-300">{t.adminCurrent}</p>
        <form action={restoreRedactedIncident}>
          <input type="hidden" name="id" value={id} />
          <Button type="submit" className="text-xs">
            {t.adminRestore}
          </Button>
        </form>
        <p className="mt-2 text-xs leading-relaxed text-mist-500">{t.adminRestoreHint}</p>
      </>
    );
  }

  return (
    <>
      <p className="label-xs mb-2">{t.adminHeading}</p>
      <p className="mb-3 text-xs leading-relaxed text-mist-500">{t.adminHint}</p>

      {state.status === 'error' ? (
        <p
          className="mb-3 rounded border border-critical-500/35 bg-critical-500/[0.07] p-3 text-sm text-critical-500"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}

      <form action={formAction} className="space-y-3">
        <input type="hidden" name="id" value={id} />

        <label className="block space-y-1.5">
          <span className="label-xs block">{t.adminReason}</span>
          <select name="reason" defaultValue="FACTUAL_ERROR" className={INPUT}>
            {REDACTION_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {REDACTION_REASON_LABELS.en[reason]}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="label-xs block">{t.adminNote}</span>
          <textarea
            name="note"
            rows={4}
            required
            minLength={10}
            maxLength={2000}
            className={INPUT}
          />
          <span className="block text-xs leading-relaxed text-mist-500">{t.adminNoteHint}</span>
        </label>

        <Submit label={t.adminSubmit} />
      </form>
    </>
  );
}

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="danger" className="text-xs" disabled={pending}>
      {label}
    </Button>
  );
}
