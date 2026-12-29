import Link from 'next/link';
import { MapPin, Link2 } from 'lucide-react';

import { OrganizationLogo } from '@/components/ui/media';
import { localizeIncident } from '@/lib/editorial/localize';
import { ClaimConfidenceBadge } from '@/components/incidents/claim-confidence';
import { CompromisedData, ImpactFigure } from '@/components/incidents/impact';
import {
  IncidentStatus,
  IncidentTypeBadge,
  ThreatActorBadge,
} from '@/components/incidents/status-badges';
import { cn } from '@/lib/utils/cn';
import { formatDateShort } from '@/lib/utils/dates';
import { DEFAULT_LOCALE, getDictionary, localePath, type Locale } from '@/i18n';
import { labelForStoredSector } from '@/config/sectors';
import type { IncidentWithRelations } from '@/types';

/**
 * The card used by "Latest incidents" and the incident listing (spec §19).
 * Everything on it comes from the record — nothing is hardcoded.
 */
export function IncidentCard({
  incident,
  locale = DEFAULT_LOCALE,
  className,
}: {
  incident: IncidentWithRelations;
  locale?: Locale;
  className?: string;
}) {
  const t = getDictionary(locale);
  // Imported records are written in the register's language, not the reader's.
  const text = localizeIncident(incident, locale);
  const org = incident.organization;
  const date = incident.attackDate ?? incident.publishedAt ?? incident.discoveredDate;
  const location = [incident.city, labelForStoredSector(org?.sector ?? null, locale)]
    .filter(Boolean)
    .join(' — ');

  return (
    <article
      className={cn(
        'surface group relative flex flex-col gap-4 p-4 transition-colors hover:border-white/[0.16] hover:bg-white/[0.03]',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <time
            className="numeric text-[11px] uppercase tracking-[0.12em] text-mist-500"
            dateTime={date ? new Date(date).toISOString() : undefined}
          >
            {formatDateShort(date, locale)}
          </time>
          {incident.isFixture ? (
            <span className="rounded border border-intel-500/40 bg-intel-500/10 px-1.5 py-[2px] font-mono text-[9px] uppercase tracking-[0.12em] text-intel-500">
              {t.incident.demoData}
            </span>
          ) : null}
        </div>
        <IncidentTypeBadge type={incident.incidentType} locale={locale} className="shrink-0 text-right" />
      </div>

      <div className="flex items-start gap-3">
        <OrganizationLogo name={org?.name ?? incident.title} logoUrl={org?.logoUrl} size={40} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] leading-snug font-medium text-mist-100">
            <Link
              href={localePath(locale, `/incidents/${incident.slug}`)}
              className="after:absolute after:inset-0"
            >
              {org?.name ?? incident.title}
            </Link>
          </h3>
          {location ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-mist-500">
              <MapPin className="size-3" aria-hidden />
              {location}
            </p>
          ) : null}
        </div>
      </div>

      <p className="line-clamp-2 text-sm text-mist-400">{text.shortDescription}</p>

      {/* On the card too, not only on the record: a reader who never opens it
          should still see where the account stops. */}
      {text.sourceCaveat ? (
        <p className="line-clamp-2 border-l-2 border-amber-500/40 pl-2 text-xs leading-relaxed text-mist-500">
          {text.sourceCaveat}
        </p>
      ) : null}

      {incident.peopleImpacted !== null ? (
        <ImpactFigure
          peopleImpacted={incident.peopleImpacted}
          basis={incident.peopleImpactedBasis}
          locale={locale}
        />
      ) : null}

      <CompromisedData dataTypes={incident.dataTypes} locale={locale} max={3} />

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <IncidentStatus status={incident.verificationStatus} locale={locale} />
        <ClaimConfidenceBadge confidence={incident.claimConfidence} locale={locale} />
        {incident.threatActor ? (
          <ThreatActorBadge name={`${t.claims.claimedBy} ${incident.threatActor.name}`} />
        ) : null}
        <span className="ml-auto flex items-center gap-1.5 text-[11px] text-mist-500">
          <Link2 className="size-3" aria-hidden />
          {incident.sources.length}{' '}
          {incident.sources.length === 1 ? t.common.source : t.common.sources}
        </span>
      </div>
    </article>
  );
}
