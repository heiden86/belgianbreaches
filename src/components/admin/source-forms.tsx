'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { PlugZap } from 'lucide-react';

import {
  IDLE,
  TEST_IDLE,
  type ActionState,
  type TestConnectionState,
} from '@/app/admin/action-state';
import { saveSource, testSourceConnection } from '@/app/admin/actions';
import { Button } from '@/components/ui/primitives';
import { formatDateTime } from '@/lib/utils/dates';
import { SOURCE_TYPES, TRUST_LEVELS, type Source } from '@/types';

const INPUT =
  'w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500';

const CONNECTORS = [
  { value: 'rss', label: 'RSS / Atom' },
  { value: 'ransomware-live', label: 'ransomware.live API' },
  { value: 'ransomfeed', label: 'Ransomfeed API' },
  { value: 'hibp', label: 'Have I Been Pwned API' },
  { value: 'databreaches', label: 'DataBreaches.net RSS' },
  { value: 'leakix', label: 'LeakIX API' },
  { value: 'vysion', label: 'Vysion API' },
  { value: 'circl-misp', label: 'CIRCL MISP manifest' },
  { value: 'apd', label: 'APD / GBA' },
  { value: 'manual', label: 'Manual entry' },
];

/** SourceCard form (spec §34): add / edit a source. */
export function SourceForm({ source }: { source?: Source }) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveSource, IDLE);

  return (
    <form action={formAction} className="space-y-4">
      {source ? <input type="hidden" name="id" value={source.id} /> : null}

      {state.status !== 'idle' ? (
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
      ) : null}

      <Field label="Name">
        <input name="name" required defaultValue={source?.name} className={INPUT} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type">
          <select name="type" defaultValue={source?.type ?? 'rss'} className={INPUT}>
            {SOURCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Connector">
          <select name="connector" defaultValue={source?.connector ?? 'rss'} className={INPUT}>
            {CONNECTORS.map((connector) => (
              <option key={connector.value} value={connector.value}>
                {connector.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Feed URL">
        <input
          name="feedUrl"
          type="url"
          defaultValue={source?.feedUrl ?? ''}
          placeholder="https://example.be/rss.xml"
          className={INPUT}
        />
      </Field>

      <Field label="Base URL">
        <input name="baseUrl" type="url" defaultValue={source?.baseUrl ?? ''} className={INPUT} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Language">
          <input
            name="language"
            maxLength={5}
            defaultValue={source?.language ?? ''}
            placeholder="fr"
            className={INPUT}
          />
        </Field>
        <Field label="Country">
          <input
            name="country"
            maxLength={2}
            defaultValue={source?.country ?? ''}
            placeholder="BE"
            className={INPUT}
          />
        </Field>
        <Field label="Poll interval (min)">
          <input
            name="pollInterval"
            type="number"
            min={0}
            max={10080}
            defaultValue={source?.pollInterval ?? 60}
            className={INPUT}
          />
        </Field>
      </div>

      <Field label="Trust level">
        <select name="trustLevel" defaultValue={source?.trustLevel ?? 'MEDIUM'} className={INPUT}>
          {TRUST_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Description">
        <textarea
          name="description"
          rows={3}
          defaultValue={source?.description ?? ''}
          className={INPUT}
        />
      </Field>

      <label className="flex items-center gap-2.5 text-sm text-mist-300">
        <input
          type="checkbox"
          name="enabled"
          defaultChecked={source?.enabled ?? true}
          className="size-4 accent-[#f5c518]"
        />
        Enabled
      </label>

      <SaveButton isNew={!source} />
    </form>
  );
}

function SaveButton({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? 'Saving…' : isNew ? 'Add source' : 'Save source'}
    </Button>
  );
}

/** "Test connection" with the exact feedback shape asked for in spec §34. */
export function TestConnectionButton({ sourceId }: { sourceId: string }) {
  const [state, formAction] = useActionState<TestConnectionState, FormData>(
    testSourceConnection,
    TEST_IDLE,
  );

  return (
    <div className="space-y-2">
      <form action={formAction}>
        <input type="hidden" name="id" value={sourceId} />
        <TestButton />
      </form>

      {state.status !== 'idle' ? (
        <div
          className={
            state.status === 'error'
              ? 'rounded border border-critical-500/35 bg-critical-500/[0.07] p-3 text-xs text-critical-500'
              : 'rounded border border-success-500/35 bg-success-500/[0.07] p-3 text-xs text-mist-200'
          }
          role="status"
        >
          <p className="font-medium">{state.message}</p>
          {state.result?.detectedFormat ? (
            <p className="mt-1 text-mist-400">Feed detected: {state.result.detectedFormat}</p>
          ) : null}
          {typeof state.result?.itemCount === 'number' ? (
            <p className="numeric text-mist-400">{state.result.itemCount} items available</p>
          ) : null}
          {state.result?.latestItemAt ? (
            <p className="numeric text-mist-400">
              Latest: {formatDateTime(state.result.latestItemAt)}
            </p>
          ) : null}
          {state.result?.httpStatus ? (
            <p className="numeric text-mist-500">HTTP {state.result.httpStatus}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function TestButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-1.5 rounded border border-white/10 px-2.5 py-1.5 text-xs text-mist-300 hover:border-white/25 disabled:opacity-50"
    >
      <PlugZap className="size-3.5" aria-hidden />
      {pending ? 'Testing…' : 'Test connection'}
    </button>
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
