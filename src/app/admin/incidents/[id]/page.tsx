import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, Trash2 } from 'lucide-react';

import {
  addSourceToIncident,
  appendIncidentUpdate,
  deleteIncidentSource,
  deleteIncidentUpdate,
  removeIncident,
} from '@/app/admin/actions';
import { updateKindLabel } from '@/components/incidents/editorial-trail';
import { INCIDENT_UPDATE_KINDS } from '@/types';
import { IncidentForm } from '@/components/admin/incident-form';
import { RedactionPanel } from '@/components/admin/redaction-panel';
import {
  RegulatorLinkPanel,
  type SuggestedPublication,
} from '@/components/admin/regulator-link-panel';
import { SourceBadge } from '@/components/incidents/status-badges';
import { Button, Card, SectionHeading } from '@/components/ui/primitives';
import { requireAdmin } from '@/lib/auth/guard';
import { listOrganizations, listThreatActors } from '@/lib/db/queries/entities';
import { getIncidentById } from '@/lib/db/queries/incidents';
import {
  listRegulatorCandidates,
  listRegulatorLinks,
} from '@/lib/db/queries/regulator-links';
import { nameVariants, suggestRegulatorLinks } from '@/lib/editorial/regulator-match';
import { formatDateShort } from '@/lib/utils/dates';
import { TRUST_LEVELS } from '@/types';

export const dynamic = 'force-dynamic';

const INPUT =
  'w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500';

export default async function EditIncidentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin('/admin/incidents');
  const { id } = await params;
  const query = await searchParams;

  const [incident, organisations, actors, regulatorLinks, regulatorCandidates] = await Promise.all([
    getIncidentById(id),
    listOrganizations(),
    listThreatActors(),
    listRegulatorLinks(id),
    listRegulatorCandidates(),
  ]);
  if (!incident) notFound();

  // Name matching only, and only against publications not already attached.
  // Both spellings are tried because the authority writes "Acme SA" in one
  // decision and "Acme" in the next.
  const linkedIds = new Set(regulatorLinks.map((link) => link.rawFeedItemId));
  const byId = new Map(regulatorCandidates.map((candidate) => [candidate.id, candidate]));
  const suggestions: SuggestedPublication[] = suggestRegulatorLinks(
    nameVariants([incident.organization?.name, incident.organization?.legalName]),
    regulatorCandidates.filter((candidate) => !linkedIds.has(candidate.id)),
  )
    .map((suggestion) => {
      const candidate = byId.get(suggestion.candidateId);
      return candidate ? { ...suggestion, candidate } : null;
    })
    .filter((entry): entry is SuggestedPublication => entry !== null)
    .slice(0, 8);

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-mist-500">
        <Link href="/admin/incidents" className="hover:text-mist-200">
          Incidents
        </Link>
        <span className="mx-2">/</span>
        <span className="text-mist-400">{incident.slug}</span>
      </nav>

      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Edit incident</h1>
        {incident.status === 'PUBLISHED' || incident.status === 'REDACTED' ? (
          <Link
            href={`/incidents/${incident.slug}`}
            className="flex items-center gap-1 text-sm text-accent-500 hover:underline"
          >
            {incident.status === 'REDACTED' ? 'View the tombstone' : 'View public page'}{' '}
            <ExternalLink className="size-3.5" aria-hidden />
          </Link>
        ) : null}
      </header>

      {query.saved ? (
        <p
          className="mb-4 rounded border border-success-500/35 bg-success-500/[0.07] p-3 text-sm text-mist-200"
          role="status"
        >
          Changes saved.
        </p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="p-5">
          <IncidentForm incident={incident} organisations={organisations} actors={actors} />
        </Card>

        <aside className="space-y-4">
          <Card className="p-4">
            <SectionHeading eyebrow={`${incident.sources.length}`} title="Sources" />
            <ul className="mb-4 space-y-2">
              {incident.sources.map((source) => (
                <li key={source.id} className="border-t border-white/[0.06] pt-2 first:border-0 first:pt-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-mist-200">{source.title}</p>
                      <p className="numeric mt-0.5 text-xs text-mist-500">
                        {formatDateShort(source.publishedAt)}
                        {source.isPrimary ? ' · primary' : ''}
                      </p>
                      <div className="mt-1.5">
                        <SourceBadge trust={source.sourceType} />
                      </div>
                    </div>
                    <form action={deleteIncidentSource}>
                      <input type="hidden" name="id" value={source.id} />
                      <input type="hidden" name="incidentId" value={incident.id} />
                      <button
                        type="submit"
                        aria-label="Remove source"
                        className="rounded p-1 text-mist-500 hover:text-critical-500"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </form>
                  </div>
                </li>
              ))}
              {incident.sources.length === 0 ? (
                <li className="text-sm text-mist-500">No source attached yet.</li>
              ) : null}
            </ul>

            <form action={addSourceToIncident} className="space-y-3 border-t border-white/[0.06] pt-3">
              <input type="hidden" name="incidentId" value={incident.id} />
              <label className="block space-y-1.5">
                <span className="label-xs block">Source title</span>
                <input name="title" required className={INPUT} />
              </label>
              <label className="block space-y-1.5">
                <span className="label-xs block">URL</span>
                <input name="url" type="url" required className={INPUT} />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="label-xs block">Confidence</span>
                  <select name="sourceType" defaultValue="MEDIUM" className={INPUT}>
                    {TRUST_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="label-xs block">Published</span>
                  <input name="publishedAt" type="date" className={INPUT} />
                </label>
              </div>
              <Button type="submit" className="text-xs">
                Add source
              </Button>
            </form>
          </Card>

          <Card className="p-4">
            <SectionHeading
              eyebrow={`${incident.updates.length}`}
              title="Editorial trail"
            />
            <p className="mb-3 text-xs leading-relaxed text-mist-500">
              Appended to the public record, newest first. A correction is never applied by
              editing the text above — it is written here so the change stays visible.
            </p>

            <ul className="mb-3 space-y-3">
              {incident.updates.map((update) => (
                <li key={update.id} className="border-t border-white/[0.06] pt-3 first:border-0 first:pt-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="numeric text-xs text-mist-500">
                        {formatDateShort(update.publishedAt)} · {updateKindLabel(update.kind, 'en')}
                      </p>
                      <p className="mt-1 text-sm text-mist-300">{update.body}</p>
                    </div>
                    <form action={deleteIncidentUpdate} className="shrink-0">
                      <input type="hidden" name="id" value={update.id} />
                      <input type="hidden" name="incidentId" value={incident.id} />
                      <button
                        type="submit"
                        className="text-xs text-mist-500 hover:text-critical-500"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                        <span className="sr-only">Remove entry</span>
                      </button>
                    </form>
                  </div>
                </li>
              ))}
              {incident.updates.length === 0 ? (
                <li className="text-sm text-mist-500">Nothing appended yet.</li>
              ) : null}
            </ul>

            <form action={appendIncidentUpdate} className="space-y-3 border-t border-white/[0.06] pt-3">
              <input type="hidden" name="incidentId" value={incident.id} />
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="label-xs block">Kind</span>
                  <select name="kind" defaultValue="UPDATE" className={INPUT}>
                    {INCIDENT_UPDATE_KINDS.map((kind) => (
                      <option key={kind} value={kind}>
                        {updateKindLabel(kind, 'en')}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="label-xs block">Dated</span>
                  <input name="publishedAt" type="date" className={INPUT} />
                </label>
              </div>
              <label className="block space-y-1.5">
                <span className="label-xs block">Entry</span>
                <textarea
                  name="body"
                  rows={4}
                  required
                  minLength={10}
                  maxLength={2000}
                  className={INPUT}
                  placeholder="What changed, and what it changes about the record."
                />
              </label>
              <Button type="submit" className="text-xs">
                Append entry
              </Button>
            </form>
          </Card>

          <Card className="p-4">
            <RegulatorLinkPanel
              incidentId={incident.id}
              hasOrganisation={incident.organization !== null}
              links={regulatorLinks}
              suggestions={suggestions}
              attachable={regulatorCandidates
                .filter((candidate) => !linkedIds.has(candidate.id))
                .slice(0, 60)}
            />
          </Card>

          <Card className="p-4">
            <RedactionPanel id={incident.id} status={incident.status} />
          </Card>

          <Card className="p-4">
            <p className="label-xs mb-3">Danger zone</p>
            <form action={removeIncident}>
              <input type="hidden" name="id" value={incident.id} />
              <Button type="submit" variant="danger" className="text-xs">
                <Trash2 className="size-3.5" aria-hidden />
                Delete this incident
              </Button>
            </form>
            <p className="mt-2 text-xs text-mist-500">
              Deletion is permanent and is recorded in the audit log.
            </p>
          </Card>
        </aside>
      </div>
    </>
  );
}
