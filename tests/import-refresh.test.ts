import { describe, expect, it } from 'vitest';

import { fingerprintOf, refreshVerdict } from '@/lib/editorial/import-refresh';

/**
 * The property under test is one-directional: no state of a record lets a
 * nightly importer overwrite an editorial decision. Everything else about the
 * importer can be rerun, retried and rewritten; this cannot.
 */
const TEXT = ['Inagro says contact details may have been exposed.', null, 'No sign the data was read.'];

describe('what a nightly importer may rewrite', () => {
  it('refreshes a published record it wrote and nobody has touched', () => {
    expect(
      refreshVerdict({
        status: 'PUBLISHED',
        ownedText: TEXT,
        importFingerprint: fingerprintOf(TEXT),
        incomingText: TEXT,
      }),
    ).toBe('refresh');
  });

  it.each(['REDACTED', 'ARCHIVED', 'DRAFT'] as const)(
    'leaves a %s record alone even when its text still matches',
    (status) => {
      expect(
        refreshVerdict({
          status,
          ownedText: TEXT,
          importFingerprint: fingerprintOf(TEXT),
          incomingText: TEXT,
        }),
      ).toBe('preserve-withdrawn');
    },
  );

  it('leaves a withdrawal alone — the case that matters most', () => {
    // A takedown reinstated by a cron at 05:17 is the failure this exists to
    // prevent, so it is asserted on its own rather than only inside the loop.
    expect(
      refreshVerdict({
        status: 'REDACTED',
        ownedText: ['anything at all'],
        importFingerprint: null,
        incomingText: TEXT,
      }),
    ).toBe('preserve-withdrawn');
  });

  it('leaves a record an editor has rewritten', () => {
    expect(
      refreshVerdict({
        status: 'PUBLISHED',
        ownedText: ['An editor rewrote this summary.', null, 'No sign the data was read.'],
        importFingerprint: fingerprintOf(TEXT),
        incomingText: TEXT,
      }),
    ).toBe('preserve-edited');
  });

  it('notices an edit confined to the caveat', () => {
    // The caveat is the field most worth protecting and the easiest to miss,
    // being short and rarely read.
    expect(
      refreshVerdict({
        status: 'PUBLISHED',
        ownedText: [TEXT[0], null, 'The organisation has since confirmed the breach.'],
        importFingerprint: fingerprintOf(TEXT),
        incomingText: TEXT,
      }),
    ).toBe('preserve-edited');
  });

  it('refreshes an unfingerprinted record that still matches the register', () => {
    expect(
      refreshVerdict({
        status: 'PUBLISHED',
        ownedText: TEXT,
        importFingerprint: null,
        incomingText: TEXT,
      }),
    ).toBe('refresh');
  });

  it('preserves an unfingerprinted record that no longer matches', () => {
    // Unknown must not resolve to "go ahead" in a check whose only job is
    // protecting edits: a legacy record someone rewrote has no fingerprint to
    // prove it, and refreshing it anyway would be the one case that matters.
    expect(
      refreshVerdict({
        status: 'PUBLISHED',
        ownedText: ['An editor rewrote this long before fingerprints existed.'],
        importFingerprint: null,
        incomingText: TEXT,
      }),
    ).toBe('preserve-edited');
  });

  it('does not confuse a null field with an empty one', () => {
    // Joining on a separator rather than concatenating: ['a', null] and
    // ['a', ''] are the same record, but ['ab', null] and ['a', 'b'] are not.
    expect(fingerprintOf(['ab', null])).not.toBe(fingerprintOf(['a', 'b']));
    expect(fingerprintOf(['a', null])).toBe(fingerprintOf(['a', '']));
  });
});
