import { ExternalLink } from 'lucide-react';

import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Card, SectionHeading } from '@/components/ui/primitives';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';
import { formatDateShort } from '@/lib/utils/dates';
import type { RegulatorLinkRelation, RegulatorLinkWithItem } from '@/types';

/**
 * Decisions of the supervisory authority an editor attached to a record.
 *
 * The caveat under the list is the part that matters. The authority
 * pseudonymises most of what it publishes and the notifications made to it are
 * not public, so a record with nothing attached says nothing about whether
 * anything was notified, decided or investigated. Without that sentence, an
 * empty section reads as a finding — and readers would draw exactly the wrong
 * conclusion about every organisation on the site.
 */

const TONES: Record<RegulatorLinkRelation, BadgeTone> = {
  SAME_CASE: 'info',
  SAME_ORGANISATION: 'neutral',
  RELATED: 'neutral',
};

export function relationLabel(relation: RegulatorLinkRelation, locale: Locale): string {
  const t = getDictionary(locale).regulator;
  switch (relation) {
    case 'SAME_CASE':
      return t.relationSameCase;
    case 'RELATED':
      return t.relationRelated;
    default:
      return t.relationSameOrganisation;
  }
}

export function RegulatorLinks({
  links,
  locale = DEFAULT_LOCALE,
}: {
  links: RegulatorLinkWithItem[];
  locale?: Locale;
}) {
  if (links.length === 0) return null;

  const t = getDictionary(locale).regulator;

  return (
    <section>
      <SectionHeading eyebrow={t.eyebrow} title={t.linksHeading} />
      <p className="mb-4 max-w-3xl text-sm text-mist-400">{t.linksLede}</p>

      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.id}>
            <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-[15px] leading-snug text-mist-100">{link.item.title}</p>
                {link.note ? (
                  <p className="mt-1.5 text-sm leading-relaxed text-mist-300">{link.note}</p>
                ) : null}
                <p className="numeric mt-2 text-xs text-mist-500">
                  {formatDateShort(link.item.publishedAt ?? link.item.discoveredAt, locale)}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Badge tone={TONES[link.relation]}>{relationLabel(link.relation, locale)}</Badge>
                <a
                  href={link.item.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="flex items-center gap-1 text-xs text-mist-400 hover:text-accent-500"
                >
                  {t.openOriginal}
                  <ExternalLink className="size-3" aria-hidden />
                </a>
              </div>
            </Card>
          </li>
        ))}
      </ul>

      <p className="mt-3 max-w-3xl text-xs leading-relaxed text-mist-500">{t.linksCaveat}</p>
    </section>
  );
}
