'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

import { IDLE, type ActionState } from '@/app/admin/action-state';
import { saveOrganisation, saveThreatActor } from '@/app/admin/actions';
import { Button } from '@/components/ui/primitives';
import { SECTORS, BELGIAN_PROVINCES, type Organization, type ThreatActor } from '@/types';

const INPUT =
  'w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500';

function Status({ state }: { state: ActionState }) {
  if (state.status === 'idle') return null;
  return (
    <p
      className={
        state.status === 'error'
          ? 'rounded border border-critical-500/35 bg-critical-500/[0.07] p-3 text-sm text-critical-500'
          : 'rounded border border-success-500/35 bg-success-500/[0.07] p-3 text-sm text-mist-200'
      }
      role={state.status === 'error' ? 'alert' : 'status'}
    >
      {state.message}
    </p>
  );
}

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? 'Saving…' : label}
    </Button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="label-xs block">{label}</span>
      {children}
    </label>
  );
}

export function OrganisationForm({ organisation }: { organisation?: Organization }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveOrganisation, IDLE);

  return (
    <form action={formAction} className="space-y-4">
      {organisation ? <input type="hidden" name="id" value={organisation.id} /> : null}
      <Status state={state} />

      <Field label="Name">
        <input name="name" required defaultValue={organisation?.name} className={INPUT} />
      </Field>

      <Field label="Legal name">
        <input name="legalName" defaultValue={organisation?.legalName ?? ''} className={INPUT} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sector">
          <select name="sector" defaultValue={organisation?.sector ?? ''} className={INPUT}>
            <option value="">—</option>
            {SECTORS.map((sector) => (
              <option key={sector} value={sector}>
                {sector}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Province">
          <select name="province" defaultValue={organisation?.province ?? ''} className={INPUT}>
            <option value="">—</option>
            {BELGIAN_PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="City">
          <input name="city" defaultValue={organisation?.city ?? ''} className={INPUT} />
        </Field>
        <Field label="Latitude">
          <input
            name="latitude"
            type="number"
            step="any"
            defaultValue={organisation?.latitude ?? ''}
            className={INPUT}
          />
        </Field>
        <Field label="Longitude">
          <input
            name="longitude"
            type="number"
            step="any"
            defaultValue={organisation?.longitude ?? ''}
            className={INPUT}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Domain">
          <input name="domain" defaultValue={organisation?.domain ?? ''} className={INPUT} />
        </Field>
        <Field label="Website">
          <input
            name="website"
            type="url"
            defaultValue={organisation?.website ?? ''}
            className={INPUT}
          />
        </Field>
      </div>

      <Field label="Logo URL">
        <input
          name="logoUrl"
          type="url"
          defaultValue={organisation?.logoUrl ?? ''}
          className={INPUT}
        />
      </Field>

      <Field label="Description">
        <textarea
          name="description"
          rows={3}
          defaultValue={organisation?.description ?? ''}
          className={INPUT}
        />
      </Field>

      <Submit label={organisation ? 'Save organisation' : 'Create organisation'} />
    </form>
  );
}

export function ThreatActorForm({ actor }: { actor?: ThreatActor }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveThreatActor, IDLE);

  return (
    <form action={formAction} className="space-y-4">
      {actor ? <input type="hidden" name="id" value={actor.id} /> : null}
      <Status state={state} />

      <Field label="Name">
        <input name="name" required defaultValue={actor?.name} className={INPUT} />
      </Field>

      <Field label="Aliases (comma separated)">
        <input name="aliases" defaultValue={actor?.aliases.join(', ')} className={INPUT} />
      </Field>

      <Field label="Description">
        <textarea
          name="description"
          rows={4}
          defaultValue={actor?.description ?? ''}
          className={INPUT}
        />
      </Field>

      <Submit label={actor ? 'Save threat actor' : 'Create threat actor'} />
    </form>
  );
}
