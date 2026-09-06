'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

import { IDLE, type ActionState } from '@/app/admin/action-state';
import { saveOrganisation, saveThreatActor } from '@/app/admin/actions';
import { Button } from '@/components/ui/primitives';
import { COMMON_PARENT_COUNTRIES, countryName } from '@/config/countries';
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

      {/*
        Ownership is the one field here that asserts something about a company
        we did not observe, so it carries its own note and the action refuses a
        parent that arrives without a source and a country.
      */}
      <div className="rounded border border-white/10 p-3">
        <p className="mb-3 text-xs leading-relaxed text-mist-500">
          Corporate ownership is a factual claim about a named company and this platform holds no
          register, so a parent group needs a country and a source — the group&rsquo;s own site, the
          KBO/BCE entry, an annual report. Nothing here is inferred from a domain or a name.
        </p>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Parent group">
            <input
              name="parentName"
              defaultValue={organisation?.parentName ?? ''}
              className={INPUT}
            />
          </Field>
          <Field label="Country (ISO-3166 alpha-2)">
            <input
              name="parentCountry"
              list="parent-country-codes"
              maxLength={2}
              defaultValue={organisation?.parentCountry ?? ''}
              className={INPUT}
            />
            {/* A datalist rather than a select: suggestions must not stop an
                editor recording a country nobody put on the list. */}
            <datalist id="parent-country-codes">
              {COMMON_PARENT_COUNTRIES.map((code) => (
                <option key={code} value={code}>
                  {countryName(code, 'en') ?? code}
                </option>
              ))}
            </datalist>
          </Field>
          <Field label="Source for the ownership">
            <input
              name="parentSourceUrl"
              type="url"
              defaultValue={organisation?.parentSourceUrl ?? ''}
              className={INPUT}
            />
          </Field>
        </div>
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
