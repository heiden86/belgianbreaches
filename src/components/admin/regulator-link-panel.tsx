import { Trash2 } from 'lucide-react';

import { attachRegulatorLink, detachRegulatorLink } from '@/app/admin/actions';
import { relationLabel } from '@/components/incidents/regulator-links';
import { Button, SectionHeading } from '@/components/ui/primitives';
import { getDictionary } from '@/i18n';
import type { RegulatorCandidate, RegulatorSuggestion } from '@/lib/editorial/regulator-match';
import { formatDateShort } from '@/lib/utils/dates';
import { REGULATOR_LINK_RELATIONS, type RegulatorLinkWithItem } from '@/types';

const INPUT =
  'w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-500';

export interface SuggestedPublication extends RegulatorSuggestion {
  candidate: RegulatorCandidate;
}

/**
 * Attaching regulator publications to a record.
 *
 * Suggestions are name matches and nothing more, so the panel says so, keeps
 * the relation dropdown next to each one, and defaults it to
 * SAME_ORGANISATION — the honest reading of a name appearing in a decision.
 * Claiming the decision is about the incident takes a deliberate change.
 *
 * The empty state is written carefully too: "no suggestion" is the normal
 * outcome, because the authority pseudonymises most of what it publishes, and
 * an editor who read it as "nothing was ever decided about this organisation"
 * would be drawing a conclusion the data cannot carry.
 */
export function RegulatorLinkPanel({
  incidentId,
  hasOrganisation,
  links,
  suggestions,
  attachable,
}: {
  incidentId: string;
  hasOrganisation: boolean;
  links: RegulatorLinkWithItem[];
  suggestions: SuggestedPublication[];
  /** Recent unlinked publications, for the manual path. */
  attachable: RegulatorCandidate[];
}) {
  const t = getDictionary('en').regulator;

  return (
    <>
      <SectionHeading eyebrow={`${links.length}`} title={t.linksAdminHeading} />
      <p className="mb-3 text-xs leading-relaxed text-mist-500">{t.linksAdminHint}</p>

      <ul className="mb-4 space-y-3">
        {links.map((link) => (
          <li key={link.id} className="border-t border-white/[0.06] pt-3 first:border-0 first:pt-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-mist-200">{link.item.title}</p>
                <p className="numeric mt-0.5 text-xs text-mist-500">
                  {formatDateShort(link.item.publishedAt ?? link.item.discoveredAt)} ·{' '}
                  {relationLabel(link.relation, 'en')}
                </p>
                {link.note ? <p className="mt-1 text-sm text-mist-400">{link.note}</p> : null}
              </div>
              <form action={detachRegulatorLink} className="shrink-0">
                <input type="hidden" name="id" value={link.id} />
                <input type="hidden" name="incidentId" value={incidentId} />
                <button type="submit" className="text-xs text-mist-500 hover:text-critical-500">
                  <Trash2 className="size-3.5" aria-hidden />
                  <span className="sr-only">Detach</span>
                </button>
              </form>
            </div>
          </li>
        ))}
        {links.length === 0 ? (
          <li className="text-sm text-mist-500">{t.linksAdminNone}</li>
        ) : null}
      </ul>

      <div className="border-t border-white/[0.06] pt-3">
        <p className="label-xs mb-2">{t.linksAdminSuggested}</p>

        {!hasOrganisation ? (
          <p className="text-sm text-mist-500">{t.linksAdminNoOrganisation}</p>
        ) : suggestions.length === 0 ? (
          <p className="text-sm text-mist-500">{t.linksAdminNoSuggestions}</p>
        ) : (
          <ul className="space-y-4">
            {suggestions.map((suggestion) => (
              <li key={suggestion.candidateId}>
                <p className="text-sm text-mist-200">{suggestion.candidate.title}</p>
                <p className="numeric mb-2 mt-0.5 text-xs text-mist-500">
                  {formatDateShort(suggestion.candidate.publishedAt)} ·{' '}
                  {suggestion.matchedOn === 'title'
                    ? t.linksAdminMatchedTitle
                    : t.linksAdminMatchedDescription}
                </p>

                <form action={attachRegulatorLink} className="space-y-2">
                  <input type="hidden" name="incidentId" value={incidentId} />
                  <input type="hidden" name="rawFeedItemId" value={suggestion.candidateId} />
                  <select name="relation" defaultValue="SAME_ORGANISATION" className={INPUT}>
                    {REGULATOR_LINK_RELATIONS.map((relation) => (
                      <option key={relation} value={relation}>
                        {relationLabel(relation, 'en')}
                      </option>
                    ))}
                  </select>
                  <input
                    name="note"
                    maxLength={2000}
                    className={INPUT}
                    placeholder={t.linksAdminNote}
                  />
                  <Button type="submit" className="text-xs">
                    {t.linksAdminAttach}
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/*
        The manual path is not a convenience. The authority pseudonymises most
        of what it publishes, so name matching finds almost nothing — a panel
        that only offered suggestions would be a feature that never fires. An
        editor who reads a decision and recognises the case needs to be able to
        say so.
      */}
      {attachable.length > 0 ? (
        <div className="mt-4 border-t border-white/[0.06] pt-3">
          <p className="label-xs mb-2">{t.linksAdminManual}</p>
          <p className="mb-3 text-xs leading-relaxed text-mist-500">{t.linksAdminManualHint}</p>

          <form action={attachRegulatorLink} className="space-y-2">
            <input type="hidden" name="incidentId" value={incidentId} />
            <label className="block space-y-1.5">
              <span className="label-xs block">{t.linksAdminPick}</span>
              <select name="rawFeedItemId" required className={INPUT} defaultValue="">
                <option value="" disabled>
                  —
                </option>
                {attachable.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {formatDateShort(candidate.publishedAt)} · {candidate.title}
                  </option>
                ))}
              </select>
            </label>
            <select name="relation" defaultValue="SAME_ORGANISATION" className={INPUT}>
              {REGULATOR_LINK_RELATIONS.map((relation) => (
                <option key={relation} value={relation}>
                  {relationLabel(relation, 'en')}
                </option>
              ))}
            </select>
            <input name="note" maxLength={2000} className={INPUT} placeholder={t.linksAdminNote} />
            <Button type="submit" className="text-xs">
              {t.linksAdminAttach}
            </Button>
          </form>
        </div>
      ) : null}
    </>
  );
}
