import { describe, expect, it } from 'vitest';

import { LOCALES } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { REDACTION_REASON_LABELS } from '@/i18n/vocabulary';
import {
  EDITABLE_INCIDENT_STATUSES,
  INCIDENT_STATUSES,
  REDACTION_REASONS,
} from '@/types';

/**
 * Withdrawal is the one editorial act that removes a page a reader may already
 * have quoted. These tests guard the two properties that make it defensible:
 * it cannot be reached without a reason, and the reason is readable in every
 * language the site publishes in.
 */

describe('the withdrawn state', () => {
  it('exists as a publication status', () => {
    expect(INCIDENT_STATUSES).toContain('REDACTED');
  });

  it('is not offered in the status dropdown', () => {
    // The only path to REDACTED is the action that requires a reason and a
    // public note. A dropdown entry would let an editor produce a tombstone
    // announcing a withdrawal and declining to explain it.
    expect(EDITABLE_INCIDENT_STATUSES).not.toContain('REDACTED');
  });

  it('offers every other status, so nothing was lost making room for it', () => {
    expect([...EDITABLE_INCIDENT_STATUSES].sort()).toEqual(
      INCIDENT_STATUSES.filter((status) => status !== 'REDACTED')
        .slice()
        .sort(),
    );
  });
});

describe('withdrawal reasons', () => {
  it('reads in all three languages', () => {
    for (const reason of REDACTION_REASONS) {
      for (const locale of LOCALES) {
        expect(REDACTION_REASON_LABELS[locale][reason].length, `${reason}/${locale}`).toBeGreaterThan(
          0,
        );
      }
    }
  });

  it('gives each reason its own wording, so the label says which one it is', () => {
    for (const locale of LOCALES) {
      const labels = REDACTION_REASONS.map((reason) => REDACTION_REASON_LABELS[locale][reason]);
      expect(new Set(labels).size, locale).toBe(REDACTION_REASONS.length);
    }
  });

  it('explains in every language why the address is kept', () => {
    // The tombstone answers 200 on purpose; the page has to say why, or it
    // reads as a broken record rather than a withdrawn one.
    for (const locale of LOCALES) {
      expect(getDictionary(locale).redaction.urlKept.length, locale).toBeGreaterThan(80);
    }
  });
});
