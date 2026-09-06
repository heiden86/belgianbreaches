import Link from 'next/link';
import { ExternalLink, Globe2 } from 'lucide-react';

import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Card } from '@/components/ui/primitives';
import { countryName } from '@/config/countries';
import { DEFAULT_LOCALE, getDictionary, localePath, type Locale } from '@/i18n';
import { entityScopeLabel, entityScopeNote } from '@/i18n/vocabulary';
import { hasForeignParent } from '@/lib/editorial/cross-border';
import type { EntityScope, Organization } from '@/types';

/**
 * The cross-border note on a record.
 *
 * Belgium is a small open economy, so a great many of the organisations named
 * here are subsidiaries — and an extortion group lists the brand it recognises
 * rather than the legal entity it breached. That makes "who was actually
 * named?" a real editorial question, and this component's job is to answer it
 * out loud, including when the answer is "nobody has decided yet".
 *
 * It renders nothing unless an editor recorded a parent abroad. Ownership is
 * never inferred from a domain or a name: a wrong parent would attach one
 * company's breach to another company's page.
 */

const SCOPE_TONES: Record<EntityScope, BadgeTone> = {
  BELGIAN_ENTITY: 'info',
  GROUP: 'warning',
};

export function CrossBorderNote({
  organisation,
  entityScope,
  locale = DEFAULT_LOCALE,
  className = 'p-4',
}: {
  organisation: Pick<Organization, 'parentName' | 'parentCountry' | 'parentSourceUrl'> | null;
  entityScope: EntityScope | null;
  locale?: Locale;
  className?: string;
}) {
  if (!hasForeignParent(organisation) || !organisation?.parentName) return null;

  const t = getDictionary(locale).crossBorder;
  const country = countryName(organisation.parentCountry, locale) ?? organisation.parentCountry;

  return (
    <Card className={className}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Globe2 className="size-3.5 text-mist-500" aria-hidden />
        <p className="label-xs">{t.noteHeading}</p>
      </div>

      <p className="text-sm leading-relaxed text-mist-300">
        {t.partOfGroup(organisation.parentName, country ?? '')}
      </p>

      {organisation.parentSourceUrl ? (
        <a
          href={organisation.parentSourceUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="mt-2 inline-flex items-center gap-1 text-xs text-mist-400 hover:text-accent-500"
        >
          {t.sourceLabel}
          <ExternalLink className="size-3" aria-hidden />
        </a>
      ) : null}

      <div className="mt-4 border-t border-white/[0.06] pt-3">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <p className="label-xs">{t.scopeHeading}</p>
          <Badge tone={entityScope ? SCOPE_TONES[entityScope] : 'neutral'}>
            {entityScopeLabel(entityScope, locale)}
          </Badge>
        </div>
        <p className="text-xs leading-relaxed text-mist-500">
          {entityScopeNote(entityScope, locale)}
        </p>
      </div>

      {/* The line that stops a group listing from being read as a Belgian breach. */}
      <p className="mt-3 border-t border-white/[0.06] pt-3 text-xs leading-relaxed text-mist-500">
        {t.caveat}
      </p>

      <Link
        href={localePath(locale, '/cross-border')}
        className="mt-3 inline-block text-xs text-accent-500 hover:underline"
      >
        {t.title} →
      </Link>
    </Card>
  );
}
