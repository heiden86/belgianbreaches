import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/primitives';
import { nis2ForSector, nis2Heading, nis2Scope, type Nis2Mapping } from '@/config/nis2';
import { DEFAULT_LOCALE, getDictionary, localePath, type Locale } from '@/i18n';

/**
 * The NIS2 tag, and the sentence that keeps it honest.
 *
 * The badge says a *sector* appears in an annex. It never says the organisation
 * is a regulated entity, because that depends on headcount, turnover and a CCB
 * register none of which are in this database — see src/config/nis2.ts. The
 * caveat travels with the badge rather than living on a methodology page: a
 * reader who takes the tag for a legal status is the failure this component is
 * designed around, and a caveat one click away does not prevent it.
 */

export function nis2AnnexLabel(mapping: Nis2Mapping, locale: Locale): string {
  const t = getDictionary(locale).nis2;
  return mapping.annex === 'I' ? t.annexI : t.annexII;
}

export function Nis2Badge({
  sectorSlug,
  locale = DEFAULT_LOCALE,
}: {
  sectorSlug: string | null | undefined;
  locale?: Locale;
}) {
  const mapping = nis2ForSector(sectorSlug);
  if (!mapping) return null;

  return (
    <Badge tone={mapping.annex === 'I' ? 'info' : 'neutral'}>
      {nis2AnnexLabel(mapping, locale)}
    </Badge>
  );
}

/**
 * The block on an incident or sector page.
 *
 * It carries its own Card so an unlisted sector renders nothing at all: a call
 * site that wrapped this in a Card of its own would leave an empty bordered box
 * on every page whose sector is not in an annex.
 */
export function Nis2Note({
  sectorSlug,
  locale = DEFAULT_LOCALE,
  className = 'p-4',
}: {
  sectorSlug: string | null | undefined;
  locale?: Locale;
  className?: string;
}) {
  const mapping = nis2ForSector(sectorSlug);
  if (!mapping) return null;

  const t = getDictionary(locale).nis2;

  return (
    <Card className={className}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <p className="label-xs">{t.noteHeading}</p>
        <Badge tone={mapping.annex === 'I' ? 'info' : 'neutral'}>
          {nis2AnnexLabel(mapping, locale)}
        </Badge>
      </div>

      <p className="text-sm leading-relaxed text-mist-300">
        {t.sectorAppears(nis2Heading(mapping, locale))}
      </p>

      <p className="mt-2 text-xs leading-relaxed text-mist-500">{nis2Scope(mapping, locale)}</p>

      {/* The line that stops the badge from being read as a legal status. */}
      <p className="mt-3 border-t border-white/[0.06] pt-3 text-xs leading-relaxed text-mist-500">
        {t.notAStatus}
      </p>

      <Link
        href={localePath(locale, '/nis2')}
        className="mt-3 inline-block text-xs text-accent-500 hover:underline"
      >
        {t.whatThisMeans} →
      </Link>
    </Card>
  );
}
