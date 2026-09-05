import { Badge, type BadgeTone } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/config';
import {
  INCIDENT_TYPE_LABELS_BY_LOCALE,
  SEVERITY_LABELS_BY_LOCALE,
  TRUST_LABELS_BY_LOCALE,
  VERIFICATION_DESCRIPTIONS,
  VERIFICATION_LABELS,
} from '@/i18n/vocabulary';
import type { IncidentType, Severity, TrustLevel, VerificationStatus } from '@/types';

/* IncidentStatus / SeverityBadge / ThreatActorBadge / SourceBadge (spec §53). */

const VERIFICATION_TONES: Record<VerificationStatus, BadgeTone> = {
  CLAIMED: 'warning',
  REPORTED: 'info',
  CONFIRMED: 'success',
  DISPUTED: 'intel',
  RESOLVED: 'neutral',
};

/**
 * The verification chip.
 *
 * It used to print the English and French labels side by side, because the
 * editorial vocabulary of spec §3 is French while the interface was English.
 * Now that the interface speaks all three languages the chip shows the reader's
 * own word and carries the full definition in its tooltip — pairing two of the
 * three languages would just pick a side.
 */
export function IncidentStatus({
  status,
  locale = DEFAULT_LOCALE,
  size = 'sm',
  className,
}: {
  status: VerificationStatus;
  locale?: Locale;
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <Badge
      tone={VERIFICATION_TONES[status]}
      size={size}
      className={className}
      title={VERIFICATION_DESCRIPTIONS[locale][status]}
    >
      <span
        className={cn(
          'inline-block size-1.5 rounded-full',
          status === 'CONFIRMED' && 'bg-success-500',
          status === 'CLAIMED' && 'bg-warning-500',
          status === 'REPORTED' && 'bg-info-500',
          status === 'DISPUTED' && 'bg-intel-500',
          status === 'RESOLVED' && 'bg-mist-500',
        )}
        aria-hidden
      />
      {VERIFICATION_LABELS[locale][status]}
    </Badge>
  );
}

const SEVERITY_TONES: Record<Severity, BadgeTone> = {
  CRITICAL: 'critical',
  HIGH: 'critical',
  MEDIUM: 'warning',
  LOW: 'info',
  INFO: 'neutral',
  UNKNOWN: 'neutral',
};

export function SeverityBadge({
  severity,
  locale = DEFAULT_LOCALE,
  className,
}: {
  severity: Severity;
  locale?: Locale;
  className?: string;
}) {
  return (
    <Badge tone={SEVERITY_TONES[severity]} className={className}>
      {SEVERITY_LABELS_BY_LOCALE[locale][severity]}
    </Badge>
  );
}

export function IncidentTypeBadge({
  type,
  locale = DEFAULT_LOCALE,
  className,
}: {
  type: IncidentType;
  locale?: Locale;
  className?: string;
}) {
  return (
    <span
      className={cn('font-mono text-[10px] uppercase tracking-[0.14em] text-accent-500', className)}
    >
      {INCIDENT_TYPE_LABELS_BY_LOCALE[locale][type]}
    </span>
  );
}

export function ThreatActorBadge({ name, className }: { name: string; className?: string }) {
  return (
    <Badge tone="intel" className={className}>
      {name}
    </Badge>
  );
}

const TRUST_TONES: Record<TrustLevel, BadgeTone> = {
  OFFICIAL: 'success',
  HIGH: 'info',
  MEDIUM: 'neutral',
  LOW: 'neutral',
  CRIMINAL_CLAIM: 'critical',
};

export function SourceBadge({
  trust,
  locale = DEFAULT_LOCALE,
  className,
}: {
  trust: TrustLevel;
  locale?: Locale;
  className?: string;
}) {
  return (
    <Badge tone={TRUST_TONES[trust]} className={className}>
      {TRUST_LABELS_BY_LOCALE[locale][trust]}
    </Badge>
  );
}

/** Trust labels for prose that is not a chip (the incident source list). */
export function trustLabel(trust: TrustLevel, locale: Locale = DEFAULT_LOCALE): string {
  return TRUST_LABELS_BY_LOCALE[locale][trust];
}
