'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { CheckCircle2 } from 'lucide-react';

import { Button } from '@/components/ui/primitives';
import { SECTOR_DEFINITIONS, sectorLabel } from '@/config/sectors';
import { getDictionary, type Locale } from '@/i18n';
import { INCIDENT_TYPE_LABELS_BY_LOCALE } from '@/i18n/vocabulary';
import { INCIDENT_TYPES, SUBSCRIPTION_FREQUENCIES } from '@/types';

import { subscribe, SUBSCRIBE_IDLE, type SubscribeState } from './actions';

const INPUT =
  'w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500';

export function SubscribeForm({
  locale,
  mailerConfigured,
}: {
  locale: Locale;
  mailerConfigured: boolean;
}) {
  const t = getDictionary(locale).watchlist;
  const [state, formAction] = useActionState<SubscribeState, FormData>(subscribe, SUBSCRIBE_IDLE);

  if (state.status === 'pending') {
    return (
      <div
        className="flex gap-3 rounded border border-success-500/35 bg-success-500/[0.07] p-4"
        role="status"
      >
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success-500" aria-hidden />
        <div>
          <p className="mb-1.5 text-sm font-medium text-mist-100">{t.pendingTitle}</p>
          <p className="text-sm leading-relaxed text-mist-300">{state.message}</p>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />

      {state.status === 'error' ? (
        <p
          className="rounded border border-critical-500/35 bg-critical-500/[0.07] p-3 text-sm text-critical-500"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}

      {!mailerConfigured ? (
        <p
          className="rounded border border-warning-500/35 bg-warning-500/[0.07] p-3 text-sm text-mist-300"
          role="note"
        >
          {t.notConfiguredNotice}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="label-xs block">{t.emailLabel}</span>
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className={INPUT}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="label-xs block">{t.frequencyLabel}</span>
          <select name="frequency" defaultValue="DAILY" className={INPUT}>
            {SUBSCRIPTION_FREQUENCIES.map((frequency) => (
              <option key={frequency} value={frequency}>
                {frequency === 'DAILY' ? t.daily : t.weekly}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset>
        <legend className="label-xs mb-1.5">{t.sectorsLabel}</legend>
        <p className="mb-3 text-xs text-mist-500">{t.sectorsHint}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded border border-white/10 bg-ink-850 p-3">
          {SECTOR_DEFINITIONS.map((sector) => (
            <label key={sector.slug} className="flex items-center gap-2 text-[13px] text-mist-300">
              <input
                type="checkbox"
                name="sector"
                value={sector.slug}
                className="size-3.5 accent-[#f5c518]"
              />
              {sectorLabel(sector, locale)}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label-xs mb-1.5">{t.typesLabel}</legend>
        <p className="mb-3 text-xs text-mist-500">{t.typesHint}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded border border-white/10 bg-ink-850 p-3">
          {INCIDENT_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2 text-[13px] text-mist-300">
              <input
                type="checkbox"
                name="incidentType"
                value={type}
                className="size-3.5 accent-[#f5c518]"
              />
              {INCIDENT_TYPE_LABELS_BY_LOCALE[locale][type]}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-start gap-2.5 text-sm text-mist-300">
        <input type="checkbox" name="confirmedOnly" className="mt-0.5 size-4 accent-[#f5c518]" />
        <span>
          {t.confirmedOnlyLabel}
          <span className="mt-1 block text-xs text-mist-500">{t.confirmedOnlyHint}</span>
        </span>
      </label>

      {/* Honeypot — hidden from people, irresistible to bots. */}
      <div aria-hidden className="hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Submit label={t.submit} disabled={!mailerConfigured} />
    </form>
  );
}

function Submit({ label, disabled }: { label: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending || disabled}>
      {label}
    </Button>
  );
}
