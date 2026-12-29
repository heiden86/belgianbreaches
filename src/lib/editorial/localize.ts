import type { Locale } from '@/i18n';
import type { Incident, IncidentWithRelations } from '@/types';

/**
 * A cheap fingerprint of the English a translation was made from.
 *
 * Not cryptographic and not meant to be: nobody is forging these, and this
 * runs for every card on every render, so sha256 would be paying for a
 * property nothing here needs. FNV-1a over the three fields is enough to
 * notice that an editor changed the text.
 *
 * Both the writer (scripts/apply-translations.ts) and the reader below use
 * this one function, so the two can never disagree about what unchanged means.
 */
export function sourceFingerprint(parts: Array<string | null | undefined>): string {
  let hash = 0x811c9dc5;
  const joined = parts.map((part) => part ?? '').join('\u0000');
  for (let i = 0; i < joined.length; i += 1) {
    hash ^= joined.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

/**
 * Serve a record's text in the reader's language.
 *
 * Most of this register is imported from a source that publishes in English,
 * and the audience is Belgian. Until now a French page carried French chrome
 * around an English account of what happened, which is the kind of seam that
 * tells a reader the substance was not really meant for them.
 *
 * Three rules, all of them about not making things worse than the English:
 *
 * A missing translation falls back to the record's own text rather than to a
 * blank. A half-translated record is served field by field, so a translated
 * summary is not withheld because the caveat has none.
 *
 * And an empty string is not a translation. A pipeline that writes "" for a
 * field it could not handle would otherwise erase the English with nothing,
 * silently, and a record would simply lose its caveat — the one field whose
 * absence changes how everything else reads.
 */
export function localizeIncident<T extends Incident | IncidentWithRelations>(
  incident: T,
  locale: Locale,
): T {
  const translation = incident.translations?.[locale];
  if (!translation) return incident;

  // A translation belongs to the text it was made from. An editor who corrects
  // a figure in the record edits the English; the stored French still carries
  // the old one, and serving it would mean this site telling a French reader
  // something it had already corrected for an English one. When the source has
  // moved on, the translation is withdrawn until somebody redoes it: English
  // the reader can see is better than French the record no longer supports.
  const current = sourceFingerprint([
    incident.shortDescription,
    incident.description,
    incident.sourceCaveat,
  ]);
  if (translation.source !== current) return incident;

  // An empty string is not a translation: a pipeline that writes "" for a field
  // it could not handle must not erase the original with nothing. Nor is a
  // translation of a field the record no longer has — an editor who deletes a
  // caveat must not see it reappear in French.
  const pick = (translated: string | undefined, original: string | null): string | null => {
    if (original === null || original === '') return original;
    return translated && translated.trim() ? translated : original;
  };

  return {
    ...incident,
    shortDescription:
      pick(translation.shortDescription, incident.shortDescription) ?? incident.shortDescription,
    description: pick(translation.description, incident.description),
    sourceCaveat: pick(translation.sourceCaveat, incident.sourceCaveat),
  };
}

export function localizeIncidents<T extends Incident | IncidentWithRelations>(
  items: T[],
  locale: Locale,
): T[] {
  return items.map((incident) => localizeIncident(incident, locale));
}
