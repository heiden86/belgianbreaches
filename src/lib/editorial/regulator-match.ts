/**
 * Suggests regulator publications that may concern an incident record.
 *
 * The point of this file is how little it claims. The Belgian Data Protection
 * Authority pseudonymises most of what it publishes — a decision reads
 * "Décision quant au fond n° 123/2026" and names the parties as X and Y — and
 * Article 33 breach notifications are not public at all. So:
 *
 *  - most records will get no suggestion, and that means nothing. An absent
 *    link is not evidence that nothing was notified, decided or investigated;
 *  - a suggestion is never a link. Nothing here writes to the database. An
 *    editor reads the decision and decides, and the relation they pick says
 *    whether the decision is about this incident (rare) or merely about the
 *    same organisation (usual);
 *  - a name match is not a case match. Two Belgian organisations can share a
 *    trading name, and the same organisation appears in decisions about
 *    marketing lists and access requests far more often than about breaches.
 *
 * Kept free of database and network imports so it can be tested on its own —
 * the cost of a false positive here is an editor being nudged toward asserting
 * a regulatory connection that does not exist, which is precisely the kind of
 * claim this platform must not make by accident.
 */

/** Legal forms, stripped before matching so "Acme NV" matches "Acme". */
const LEGAL_FORMS = [
  'nv',
  'sa',
  'bv',
  'bvba',
  'sprl',
  'srl',
  'cvba',
  'scrl',
  'vzw',
  'asbl',
  'vof',
  'snc',
  'comm.v',
  'gmbh',
  'ltd',
  'plc',
  'inc',
  'sas',
  'gcv',
];

/**
 * Below this, a name is too generic to match on.
 *
 * Three-letter names are exactly the dangerous ones: an acronym like "CPA" or
 * "ITC" appears inside ordinary French and Dutch legal prose often enough that
 * matching on it would suggest links for nearly every record.
 */
export const MIN_NAME_LENGTH = 4;

export interface RegulatorCandidate {
  id: string;
  title: string;
  description: string | null;
  publishedAt: Date | null;
}

export interface RegulatorSuggestion {
  candidateId: string;
  /** Which field carried the match — a title match is the stronger signal. */
  matchedOn: 'title' | 'description';
  /** The organisation spelling that matched, as normalised. */
  matchedName: string;
}

/** Lowercases, strips accents and collapses punctuation to single spaces. */
export function normalise(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * The forms of an organisation name worth searching for.
 *
 * Both the full name and the name minus its legal form, because the authority
 * writes "Acme SA" in some decisions and "Acme" in others. Names that fall
 * under MIN_NAME_LENGTH after normalising are dropped rather than searched.
 */
export function nameVariants(names: (string | null | undefined)[]): string[] {
  const variants = new Set<string>();

  for (const raw of names) {
    if (!raw) continue;
    const normalised = normalise(raw);
    if (!normalised) continue;

    const words = normalised.split(' ');
    const withoutForm = words.filter((word) => !LEGAL_FORMS.includes(word)).join(' ');

    for (const candidate of [normalised, withoutForm]) {
      if (candidate.length >= MIN_NAME_LENGTH) variants.add(candidate);
    }
  }

  return [...variants];
}

/** True when `needle` appears in `haystack` on word boundaries, not mid-word. */
function containsPhrase(haystack: string, needle: string): boolean {
  let from = 0;
  for (;;) {
    const at = haystack.indexOf(needle, from);
    if (at === -1) return false;

    const before = at === 0 ? ' ' : haystack[at - 1];
    const afterIndex = at + needle.length;
    const after = afterIndex >= haystack.length ? ' ' : haystack[afterIndex];
    // Normalised text has only letters, digits and single spaces, so a boundary
    // is simply "a space or the end" — this is what stops "acme" matching
    // "acmecorp" and inventing a link between two unrelated organisations.
    if (before === ' ' && after === ' ') return true;

    from = at + 1;
  }
}

/**
 * Publications whose title or description names one of these organisations.
 *
 * Title matches come first: the authority puts the party in the title only when
 * it decided not to pseudonymise, which is itself the useful signal.
 */
export function suggestRegulatorLinks(
  variants: string[],
  candidates: RegulatorCandidate[],
): RegulatorSuggestion[] {
  if (variants.length === 0) return [];

  const suggestions: RegulatorSuggestion[] = [];

  for (const candidate of candidates) {
    const title = normalise(candidate.title);
    const description = candidate.description ? normalise(candidate.description) : '';

    const inTitle = variants.find((variant) => containsPhrase(title, variant));
    if (inTitle) {
      suggestions.push({ candidateId: candidate.id, matchedOn: 'title', matchedName: inTitle });
      continue;
    }

    const inDescription = variants.find((variant) => containsPhrase(description, variant));
    if (inDescription) {
      suggestions.push({
        candidateId: candidate.id,
        matchedOn: 'description',
        matchedName: inDescription,
      });
    }
  }

  return suggestions.sort((a, b) =>
    a.matchedOn === b.matchedOn ? 0 : a.matchedOn === 'title' ? -1 : 1,
  );
}
