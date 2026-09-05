import Link from 'next/link';
import { FileX2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, Container, FactRow } from '@/components/ui/primitives';
import { DEFAULT_LOCALE, getDictionary, localePath, type Locale } from '@/i18n';
import { REDACTION_REASON_LABELS } from '@/i18n/vocabulary';
import { formatDateShort } from '@/lib/utils/dates';
import type { Incident } from '@/types';

/**
 * The tombstone left behind by a withdrawn record.
 *
 * Everything about it is a deliberate refusal of the easy option:
 *
 *  - it answers 200, not 404. The page has been linked, quoted and cached; a
 *    404 tells a reader arriving from one of those links only that we would
 *    rather they had not come.
 *  - it keeps the URL. Breaking it would scatter the readers who need the
 *    correction most — the ones holding a link to the version that was wrong.
 *  - it names the reason. "This page was removed" with no reason is
 *    indistinguishable from a removal made to please whoever complained.
 *  - it shows none of the withdrawn content. Not the title, not the summary,
 *    not the organisation, not the sources, and not the editorial trail — the
 *    trail is our own words *about* this record and can restate exactly what
 *    the redaction took down. It stays in the database, where accountability
 *    lives; it does not stay on the page, which is what was withdrawn.
 *
 * The slug is not rendered either. It is in the address bar, unavoidably, and
 * repeating it as text on the page would republish in prose the name the
 * redaction removed.
 */

export function RedactedRecord({
  incident,
  locale = DEFAULT_LOCALE,
}: {
  incident: Pick<Incident, 'redactedAt' | 'redactionReason' | 'redactionNote' | 'publishedAt'>;
  locale?: Locale;
}) {
  const t = getDictionary(locale);

  return (
    <Container className="py-16">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-3">
          <FileX2 className="size-5 text-mist-500" aria-hidden />
          <Badge tone="neutral">{t.redaction.badge}</Badge>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">
          {t.redaction.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-mist-300">{t.redaction.lede}</p>

        <Card className="mt-8 p-5">
          <p className="label-xs mb-3">{t.redaction.whyHeading}</p>
          <dl>
            {incident.redactionReason ? (
              <FactRow label={t.redaction.reasonLabel}>
                {REDACTION_REASON_LABELS[locale][incident.redactionReason]}
              </FactRow>
            ) : null}
            <FactRow label={t.redaction.dateLabel}>
              {formatDateShort(incident.redactedAt, locale)}
            </FactRow>
            {incident.publishedAt ? (
              <FactRow label={t.redaction.originallyPublished}>
                {formatDateShort(incident.publishedAt, locale)}
              </FactRow>
            ) : null}
          </dl>

          {incident.redactionNote ? (
            <p className="mt-4 border-t border-white/[0.06] pt-4 text-[15px] leading-relaxed text-mist-300">
              {incident.redactionNote}
            </p>
          ) : null}
        </Card>

        <p className="mt-6 text-sm leading-relaxed text-mist-500">{t.redaction.urlKept}</p>

        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link
            href={localePath(locale, '/incidents')}
            className="text-accent-500 hover:underline"
          >
            {t.redaction.backToIncidents} →
          </Link>
          <Link
            href={localePath(locale, '/methodology')}
            className="text-accent-500 hover:underline"
          >
            {t.redaction.readMethodology} →
          </Link>
          <Link
            href={localePath(locale, '/report-error')}
            className="text-accent-500 hover:underline"
          >
            {t.incident.reportAnError} →
          </Link>
        </div>
      </div>
    </Container>
  );
}
