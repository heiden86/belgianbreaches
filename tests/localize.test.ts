import { describe, expect, it } from 'vitest';

import { localizeIncident, sourceFingerprint } from '@/lib/editorial/localize';
import type { IncidentWithRelations } from '@/types';

/**
 * These cover the one thing that makes serving a translation safe: a
 * translation is only ever shown beside the text it was made from.
 *
 * The register is translated by hand into French and Dutch, and an editor
 * works on the English. Nothing stops those two from diverging — an editor
 * corrects a figure, and the stored French still carries the old one. Without
 * the fingerprint check this site would tell a French reader something it had
 * already corrected for an English one, which is the exact failure the whole
 * platform exists to avoid.
 */
function record(over: Partial<IncidentWithRelations> = {}): IncidentWithRelations {
  const base = {
    shortDescription: 'The tax office says data on 600,000 people was taken.',
    description: 'The tax office says data on 600,000 people was taken.',
    sourceCaveat: 'The cause has not been given.',
  };
  return {
    shortDescription: base.shortDescription,
    description: base.description,
    sourceCaveat: base.sourceCaveat,
    translations: {
      fr: {
        shortDescription: "Le fisc indique que les données de 600 000 personnes ont été dérobées.",
        description: "Le fisc indique que les données de 600 000 personnes ont été dérobées.",
        sourceCaveat: "La cause n'a pas été communiquée.",
        source: sourceFingerprint([base.shortDescription, base.description, base.sourceCaveat]),
      },
    },
    ...over,
  } as IncidentWithRelations;
}

describe('localizeIncident', () => {
  it('serves the translation when it matches the record', () => {
    const out = localizeIncident(record(), 'fr');
    expect(out.shortDescription).toContain('Le fisc indique');
    expect(out.sourceCaveat).toBe("La cause n'a pas été communiquée.");
  });

  it('leaves a record alone in a language it has no translation for', () => {
    const out = localizeIncident(record(), 'nl');
    expect(out.shortDescription).toContain('The tax office');
  });

  it('withdraws the translation once an editor corrects the record', () => {
    // The correction every other guard in this codebase exists for: the figure
    // was wrong, an editor fixed the English, and the French was not redone.
    const corrected = record({
      shortDescription: 'The tax office says data on 60,000 people was taken.',
    });
    const out = localizeIncident(corrected, 'fr');
    expect(out.shortDescription).toBe('The tax office says data on 60,000 people was taken.');
    expect(out.shortDescription).not.toContain('600 000');
  });

  it('withdraws the translation when only the caveat was edited', () => {
    const out = localizeIncident(record({ sourceCaveat: 'The cause is now known.' }), 'fr');
    expect(out.sourceCaveat).toBe('The cause is now known.');
    expect(out.shortDescription).toContain('The tax office');
  });

  it('does not reinstate a caveat an editor removed', () => {
    const stripped = record({ sourceCaveat: null });
    // Re-stamp so only the null caveat, not the fingerprint, is under test.
    stripped.translations.fr!.source = sourceFingerprint([
      stripped.shortDescription,
      stripped.description,
      null,
    ]);
    expect(localizeIncident(stripped, 'fr').sourceCaveat).toBeNull();
  });

  it('treats an empty translated field as no translation, not as an erasure', () => {
    const blank = record();
    blank.translations.fr!.sourceCaveat = '   ';
    expect(localizeIncident(blank, 'fr').sourceCaveat).toBe('The cause has not been given.');
  });

  it('ignores a translation carrying no source fingerprint at all', () => {
    const unstamped = record();
    delete unstamped.translations.fr!.source;
    expect(localizeIncident(unstamped, 'fr').shortDescription).toContain('The tax office');
  });
});

describe('sourceFingerprint', () => {
  it('separates the fields, so moving text between them is a change', () => {
    expect(sourceFingerprint(['ab', 'c'])).not.toBe(sourceFingerprint(['a', 'bc']));
  });

  it('tells a null field from an empty one', () => {
    expect(sourceFingerprint([null, 'x'])).toBe(sourceFingerprint(['', 'x']));
    expect(sourceFingerprint(['x'])).not.toBe(sourceFingerprint(['x', '']));
  });
});
