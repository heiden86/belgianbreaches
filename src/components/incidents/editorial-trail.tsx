import { Badge, type BadgeTone } from '@/components/ui/badge';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';
import { formatDateShort } from '@/lib/utils/dates';
import type { IncidentUpdate, IncidentUpdateKind } from '@/types';

/**
 * The public record of what changed after publication.
 *
 * This exists because the alternative — editing the page and moving on — erases
 * the fact that a named organisation was described wrongly for a while. A
 * correction here is an appended, dated entry; the original text stays exactly
 * where it was, and the reader can see both.
 *
 * A RESPONSE entry is the organisation's own words, which is why it is toned
 * differently from our own notes: the reader must be able to tell who is
 * speaking without reading to the end.
 */

const TONES: Record<IncidentUpdateKind, BadgeTone> = {
  UPDATE: 'info',
  CORRECTION: 'critical',
  CLARIFICATION: 'neutral',
  RESPONSE: 'intel',
};

export function updateKindLabel(kind: IncidentUpdateKind, locale: Locale): string {
  const t = getDictionary(locale).updates;
  switch (kind) {
    case 'CORRECTION':
      return t.kindCorrection;
    case 'CLARIFICATION':
      return t.kindClarification;
    case 'RESPONSE':
      return t.kindResponse;
    default:
      return t.kindUpdate;
  }
}

export function EditorialTrail({
  updates,
  locale = DEFAULT_LOCALE,
  className,
}: {
  updates: IncidentUpdate[];
  locale?: Locale;
  className?: string;
}) {
  if (updates.length === 0) return null;

  const t = getDictionary(locale).updates;
  const hasCorrection = updates.some((update) => update.kind === 'CORRECTION');

  return (
    <section className={className}>
      <p className="label-xs mb-2">{t.heading}</p>
      <p className="mb-4 text-sm text-mist-400">{t.lede}</p>

      <ol className="space-y-0">
        {updates.map((update) => (
          <li
            key={update.id}
            className="relative border-l border-white/[0.08] py-3 pl-5 first:pt-0"
          >
            <span
              className={
                update.kind === 'CORRECTION'
                  ? 'absolute -left-[3px] top-[18px] size-[5px] rounded-full bg-critical-500'
                  : 'absolute -left-[3px] top-[18px] size-[5px] rounded-full bg-mist-500'
              }
              aria-hidden
            />
            <div className="mb-1.5 flex flex-wrap items-center gap-3">
              <time
                className="numeric text-xs text-mist-500"
                dateTime={update.publishedAt.toISOString()}
              >
                {formatDateShort(update.publishedAt, locale)}
              </time>
              <Badge tone={TONES[update.kind]}>{updateKindLabel(update.kind, locale)}</Badge>
            </div>
            <p className="max-w-3xl text-[15px] leading-relaxed text-mist-300">{update.body}</p>
          </li>
        ))}
      </ol>

      {hasCorrection ? (
        <p className="mt-4 border-t border-white/[0.06] pt-3 text-xs leading-relaxed text-mist-500">
          {t.correctionNote}
        </p>
      ) : null}
    </section>
  );
}
