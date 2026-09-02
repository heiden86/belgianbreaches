'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';

import { IDLE, type ActionState } from '@/app/admin/action-state';
import { promoteToIncident } from '@/app/admin/actions';
import { Button } from '@/components/ui/primitives';
import {
  INCIDENT_TYPES,
  INCIDENT_TYPE_LABELS,
  SEVERITIES,
  SEVERITY_LABELS,
  VERIFICATION_STATUSES,
  VERIFICATION_STATUS_LABELS,
  type IncidentType,
  type Severity,
  type VerificationStatus,
} from '@/types';

export interface PromoteDefaults {
  rawItemId: string;
  title: string;
  shortDescription: string;
  incidentType: IncidentType;
  verificationStatus: VerificationStatus;
  severity: Severity;
  organisationName: string;
  threatActorName: string;
  city: string;
  province: string;
  attackDate: string;
  /** True when the item comes from a criminal leak site (spec §3). */
  claimOnly: boolean;
}

const INPUT =
  'w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500';

export function PromoteForm({ defaults }: { defaults: PromoteDefaults }) {
  const [state, formAction] = useActionState<ActionState, FormData>(promoteToIncident, IDLE);
  const [verification, setVerification] = useState<VerificationStatus>(defaults.verificationStatus);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="rawItemId" value={defaults.rawItemId} />

      {state.status === 'error' ? (
        <p
          className="rounded border border-critical-500/35 bg-critical-500/[0.07] p-3 text-sm text-critical-500"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}

      <Field label="Title">
        <input name="title" required defaultValue={defaults.title} className={INPUT} />
      </Field>

      <Field label="Short description" hint="Shown on cards and in the incident hero. 10–400 characters.">
        <textarea
          name="shortDescription"
          rows={3}
          required
          minLength={10}
          maxLength={400}
          defaultValue={defaults.shortDescription}
          className={INPUT}
        />
      </Field>

      <Field label="Full description (optional)">
        <textarea name="description" rows={4} className={INPUT} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Type">
          <select name="incidentType" defaultValue={defaults.incidentType} className={INPUT}>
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
            value={verification}
            onChange={(event) => setVerification(event.target.value as VerificationStatus)}
            className={INPUT}
          >
            {VERIFICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {VERIFICATION_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Severity">
          <select name="severity" defaultValue={defaults.severity} className={INPUT}>
            {SEVERITIES.map((severity) => (
              <option key={severity} value={severity}>
                {SEVERITY_LABELS[severity]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {defaults.claimOnly && verification === 'CONFIRMED' ? (
        <p
          className="rounded border border-warning-500/35 bg-warning-500/[0.07] p-3 text-sm text-mist-200"
          role="alert"
        >
          This item comes from a criminal leak site. Only mark it confirmed if the organisation, an
          authority or another official source has actually confirmed the incident — and add that
          source to the record.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Organisation" hint="Created if it does not exist yet.">
          <input name="organisationName" defaultValue={defaults.organisationName} className={INPUT} />
        </Field>
        <Field label="Threat actor" hint="Leave empty if no group is involved.">
          <input name="threatActorName" defaultValue={defaults.threatActorName} className={INPUT} />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="City">
          <input name="city" defaultValue={defaults.city} className={INPUT} />
        </Field>
        <Field label="Province">
          <input name="province" defaultValue={defaults.province} className={INPUT} />
        </Field>
        <Field label="Latitude">
          <input name="latitude" type="number" step="any" className={INPUT} />
        </Field>
        <Field label="Longitude">
          <input name="longitude" type="number" step="any" className={INPUT} />
        </Field>
      </div>

      <Field label="Attack date">
        <input name="attackDate" type="date" defaultValue={defaults.attackDate} className={INPUT} />
      </Field>

      <label className="flex items-center gap-2.5 text-sm text-mist-300">
        <input type="checkbox" name="publish" className="size-4 accent-[#f5c518]" />
        Publish immediately
      </label>

      <Submit />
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

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? 'Creating…' : 'Create incident'}
    </Button>
  );
}
