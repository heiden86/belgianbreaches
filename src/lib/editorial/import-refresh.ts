import { createHash } from 'node:crypto';

import type { IncidentStatus } from '@/types';

/**
 * Whether a nightly importer may rewrite a record it created earlier.
 *
 * An importer that refreshes a register every night is useful: upstream
 * corrections reach readers without anyone retyping them. It is also the most
 * plausible way this platform could quietly undo an editorial decision — a
 * withdrawal reinstated at 05:17, a hand-written correction replaced by the
 * aggregator's original wording, with nobody watching.
 *
 * So the rule is explicit and lives here rather than inside a script, where it
 * can be read and tested on its own:
 *
 *   - a record that is no longer PUBLISHED has been withdrawn, archived or
 *     pulled back to draft, and each of those is a decision somebody made;
 *   - a record whose text no longer matches the fingerprint of what the
 *     importer last wrote has been rewritten by hand since.
 *
 * Both are left alone. The importer counts them and says so, because silently
 * skipping records is its own kind of failure.
 */
export type RefreshVerdict = 'refresh' | 'preserve-withdrawn' | 'preserve-edited';

/** Hash of the fields an importer owns on a record. */
export function fingerprintOf(parts: Array<string | null | undefined>): string {
  return createHash('sha256')
    .update(parts.map((part) => part ?? '').join('\u0000'))
    .digest('hex')
    .slice(0, 32);
}

export interface ExistingRecord {
  status: IncidentStatus;
  /** The fields the importer owns, as they stand in the database now. */
  ownedText: Array<string | null | undefined>;
  /** What the importer recorded writing last time, or null if never. */
  importFingerprint: string | null;
  /** What the register says now — needed only when there is no fingerprint. */
  incomingText: Array<string | null | undefined>;
}

export function refreshVerdict(existing: ExistingRecord): RefreshVerdict {
  if (existing.status !== 'PUBLISHED') return 'preserve-withdrawn';

  if (!existing.importFingerprint) {
    // No fingerprint means we do not know whether anyone has been in this
    // record, and "do not know" must not resolve to "go ahead" in a check whose
    // only job is protecting edits. A record that still matches the register
    // verbatim is demonstrably untouched and can be refreshed and stamped;
    // anything else is left alone and reported, and an editor can clear it.
    return fingerprintOf(existing.ownedText) === fingerprintOf(existing.incomingText)
      ? 'refresh'
      : 'preserve-edited';
  }

  return fingerprintOf(existing.ownedText) === existing.importFingerprint
    ? 'refresh'
    : 'preserve-edited';
}
