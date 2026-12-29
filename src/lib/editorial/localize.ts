import type { Locale } from '@/i18n';
import type { Incident, IncidentWithRelations } from '@/types';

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

  const pick = (translated: string | undefined, original: string | null): string | null =>
    translated && translated.trim() ? translated : original;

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
