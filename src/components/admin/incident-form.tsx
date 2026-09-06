'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

import { IDLE, type ActionState } from '@/app/admin/action-state';
import { saveIncident } from '@/app/admin/actions';
import { Button } from '@/components/ui/primitives';
import { entityScopeLabel } from '@/i18n/vocabulary';
import { CLAIM_SIGNALS, confidenceFor } from '@/config/claim-signals';
import {
  DATA_TYPES,
  DATA_TYPE_CATEGORY_LABELS,
  type DataTypeCategory,
  type DataTypeDefinition,
} from '@/config/data-types';
import {
  IMPACT_BASES,
  IMPACT_BASIS_LABELS,
  EDITABLE_INCIDENT_STATUSES,
  ENTITY_SCOPES,
  INCIDENT_TYPES,
  INCIDENT_TYPE_LABELS,
  SEVERITIES,
  SEVERITY_LABELS,
  VERIFICATION_STATUSES,
  VERIFICATION_STATUS_LABELS,
  type IncidentWithRelations,
  type Organization,
  type ThreatActor,
} from '@/types';

/** Stable display order for the checkbox groups. */
const CATEGORY_ORDER: DataTypeCategory[] = [
  'IDENTITY',
  'CONTACT',
  'CREDENTIALS',
  'OFFICIAL_ID',
  'FINANCIAL',
  'HEALTH',
  'PROFESSIONAL',
  'BEHAVIOURAL',
  'TECHNICAL',
];

const INPUT =
  'w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500';

/** Create/edit form shared by /admin/incidents/new and /admin/incidents/[id]. */
export function IncidentForm({
  incident,
  organisations,
  actors,
}: {
  incident?: IncidentWithRelations;
  organisations: Organization[];
  actors: ThreatActor[];
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveIncident, IDLE);

  const selected = new Set(incident?.dataTypes.map((type) => type.slug) ?? []);
  const recordedSignals = new Set(incident?.claimSignals ?? []);
  const grouped = new Map<DataTypeCategory, DataTypeDefinition[]>();
  for (const type of DATA_TYPES) {
    const bucket = grouped.get(type.category) ?? [];
    bucket.push(type);
    grouped.set(type.category, bucket);
  }

  const date = (value: Date | null | undefined): string =>
    value ? new Date(value).toISOString().slice(0, 10) : '';

  return (
    <form action={formAction} className="space-y-5">
      {incident ? <input type="hidden" name="id" value={incident.id} /> : null}

      {state.status === 'error' ? (
        <p
          className="rounded border border-critical-500/35 bg-critical-500/[0.07] p-3 text-sm text-critical-500"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}

      <Field label="Title">
        <input name="title" required defaultValue={incident?.title} className={INPUT} />
      </Field>

      <Field label="Short description" hint="10–400 characters. Shown on cards and in the hero.">
        <textarea
          name="shortDescription"
          rows={3}
          required
          minLength={10}
          maxLength={400}
          defaultValue={incident?.shortDescription}
          className={INPUT}
        />
      </Field>

      <Field label="Full description">
        <textarea
          name="description"
          rows={6}
          defaultValue={incident?.description ?? ''}
          className={INPUT}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Type">
          <select name="incidentType" defaultValue={incident?.incidentType ?? 'OTHER'} className={INPUT}>
            {INCIDENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {INCIDENT_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Verification">
          <select
            name="verificationStatus"
            defaultValue={incident?.verificationStatus ?? 'REPORTED'}
            className={INPUT}
          >
            {VERIFICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {VERIFICATION_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Which entity the source named">
          <select
            name="entityScope"
            defaultValue={incident?.entityScope ?? ''}
            className={INPUT}
          >
            {/* Undecided is the default and a real answer: guessing between a
                Belgian subsidiary and its group is exactly the assumption this
                field exists to stop. */}
            <option value="">Not decided</option>
            {ENTITY_SCOPES.map((scope) => (
              <option key={scope} value={scope}>
                {entityScopeLabel(scope, 'en')}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Severity">
          <select name="severity" defaultValue={incident?.severity ?? 'UNKNOWN'} className={INPUT}>
            {SEVERITIES.map((severity) => (
              <option key={severity} value={severity}>
                {SEVERITY_LABELS[severity]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Publication state">
          <select name="status" defaultValue={incident?.status ?? 'DRAFT'} className={INPUT}>
            {EDITABLE_INCIDENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Organisation">
          <select
            name="organizationId"
            defaultValue={incident?.organizationId ?? ''}
            className={INPUT}
          >
            <option value="">— none —</option>
            {organisations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Threat actor">
          <select name="threatActorId" defaultValue={incident?.threatActorId ?? ''} className={INPUT}>
            <option value="">— none —</option>
            {actors.map((actor) => (
              <option key={actor.id} value={actor.id}>
                {actor.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="City">
          <input name="city" defaultValue={incident?.city ?? ''} className={INPUT} />
        </Field>
        <Field label="Province">
          <input name="province" defaultValue={incident?.province ?? ''} className={INPUT} />
        </Field>
        <Field label="Latitude">
          <input
            name="latitude"
            type="number"
            step="any"
            defaultValue={incident?.latitude ?? ''}
            className={INPUT}
          />
        </Field>
        <Field label="Longitude">
          <input
            name="longitude"
            type="number"
            step="any"
            defaultValue={incident?.longitude ?? ''}
            className={INPUT}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Attack date">
          <input
            name="attackDate"
            type="date"
            defaultValue={date(incident?.attackDate)}
            className={INPUT}
          />
        </Field>
        <Field label="Discovered date">
          <input
            name="discoveredDate"
            type="date"
            defaultValue={date(incident?.discoveredDate)}
            className={INPUT}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Claimed data volume">
          <input name="dataVolume" defaultValue={incident?.dataVolume ?? ''} className={INPUT} />
        </Field>
        <Field label="Services impacted">
          <input
            name="servicesImpacted"
            defaultValue={incident?.servicesImpacted ?? ''}
            className={INPUT}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="People impacted"
          hint="Accepts 5 300, 5,300, 6,8 M or 80k. Leave empty when no figure is published."
        >
          <input
            name="peopleImpacted"
            defaultValue={incident?.peopleImpacted ?? ''}
            placeholder="e.g. 12 400"
            className={INPUT}
          />
        </Field>
        <Field label="Basis of that figure" hint="A number from a leak-site post is CLAIMED.">
          <select
            name="peopleImpactedBasis"
            defaultValue={incident?.peopleImpactedBasis ?? ''}
            className={INPUT}
          >
            <option value="">—</option>
            {IMPACT_BASES.map((basis) => (
              <option key={basis} value={basis}>
                {IMPACT_BASIS_LABELS[basis]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <fieldset>
        <legend className="label-xs mb-2">Compromised data</legend>
        <p className="mb-3 text-xs text-mist-500">
          Tick the categories reported as exposed. Names a kind of data, never a value.
        </p>
        <div className="max-h-64 space-y-3 overflow-y-auto rounded border border-white/10 bg-ink-850 p-3">
          {CATEGORY_ORDER.filter((category) => grouped.has(category)).map((category) => (
            <div key={category}>
              <p className="label-xs mb-1.5">{DATA_TYPE_CATEGORY_LABELS[category]}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                {(grouped.get(category) ?? []).map((type) => (
                  <label
                    key={type.slug}
                    className="flex items-center gap-2 text-[13px] text-mist-300"
                  >
                    <input
                      type="checkbox"
                      name="dataType"
                      value={type.slug}
                      defaultChecked={selected.has(type.slug)}
                      className="size-3.5 accent-[#f5c518]"
                    />
                    {type.labelEn}
                    {type.special ? (
                      <span className="text-warning-500" title="Special category">
                        •
                      </span>
                    ) : null}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label-xs mb-2">Claim signals</legend>
        <p className="mb-3 text-xs text-mist-500">
          Tick only what you observed yourself. The confidence level is computed from these
          weights — it is not a field, and leaving every box unticked records the claim as{' '}
          <span className="text-mist-300">not assessed</span>, which is the honest state for a
          listing nobody has reviewed.
        </p>
        <div className="space-y-3 rounded border border-white/10 bg-ink-850 p-3">
          {(['SUPPORTS', 'UNDERMINES'] as const).map((direction) => (
            <div key={direction}>
              <p className="label-xs mb-1.5">
                {direction === 'SUPPORTS' ? 'Supports the claim' : 'Undermines it'}
              </p>
              <div className="space-y-1.5">
                {CLAIM_SIGNALS.filter((signal) => signal.direction === direction).map((signal) => (
                  <label
                    key={signal.slug}
                    className="flex items-start gap-2 text-[13px] text-mist-300"
                    title={signal.criterionEn}
                  >
                    <input
                      type="checkbox"
                      name="claimSignal"
                      value={signal.slug}
                      defaultChecked={recordedSignals.has(signal.slug)}
                      className="mt-[3px] size-3.5 shrink-0 accent-[#f5c518]"
                    />
                    <span>{signal.labelEn}</span>
                    <span
                      className={
                        direction === 'SUPPORTS'
                          ? 'numeric ml-auto shrink-0 text-xs text-success-500'
                          : 'numeric ml-auto shrink-0 text-xs text-critical-500'
                      }
                    >
                      {direction === 'SUPPORTS' ? '+' : '−'}
                      {signal.weight}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-mist-500">
          Currently recorded:{' '}
          <span className="text-mist-300">
            {confidenceFor(incident?.claimSignals ?? []) ?? 'not assessed'}
          </span>
          . Saving recomputes it.
        </p>
      </fieldset>

      <Field label="Tags" hint="Comma separated, 12 maximum.">
        <input
          name="tags"
          defaultValue={incident?.tags.map((tag) => tag.name).join(', ') ?? ''}
          className={INPUT}
        />
      </Field>

      <Field label="Hero image URL" hint="HTTPS image referenced from its original host; never re-hosted.">
        <input
          name="heroImageUrl"
          type="url"
          defaultValue={incident?.heroImageUrl ?? ''}
          className={INPUT}
        />
      </Field>

      <div className="flex flex-wrap gap-5">
        <label className="flex items-center gap-2.5 text-sm text-mist-300">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={incident?.featured}
            className="size-4 accent-[#f5c518]"
          />
          Featured
        </label>
        <label className="flex items-center gap-2.5 text-sm text-mist-300">
          <input
            type="checkbox"
            name="dataClaimed"
            defaultChecked={incident?.dataClaimed}
            className="size-4 accent-[#f5c518]"
          />
          Data exfiltration claimed
        </label>
      </div>

      <Submit isNew={!incident} />
    </form>
  );
}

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

function Submit({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? 'Saving…' : isNew ? 'Create incident' : 'Save changes'}
    </Button>
  );
}
