import { Badge, type BadgeTone } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import {
  INCIDENT_TYPE_LABELS,
  SEVERITY_LABELS,
  VERIFICATION_STATUS_LABELS,
  VERIFICATION_STATUS_LABELS_FR,
  type IncidentType,
  type Severity,
  type TrustLevel,
  type VerificationStatus,
} from '@/types';

/* IncidentStatus / SeverityBadge / ThreatActorBadge / SourceBadge (spec §53). */

const VERIFICATION_TONES: Record<VerificationStatus, BadgeTone> = {
  CLAIMED: 'warning',
  REPORTED: 'info',
  CONFIRMED: 'success',
  DISPUTED: 'intel',
  RESOLVED: 'neutral',
};

/**
 * The verification chip. It shows both the English and the French label because
 * the editorial vocabulary of spec §3 is French ("REVENDIQUÉ") while the
 * interface is English — conflating the two would blur the distinction the
 * whole platform rests on.
 */
export function IncidentStatus({
  status,
  showFrench = true,
  size = 'sm',
  className,
}: {
  status: VerificationStatus;
  showFrench?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <Badge tone={VERIFICATION_TONES[status]} size={size} className={className}>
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
      {VERIFICATION_STATUS_LABELS[status]}
      {showFrench ? (
        <span className="text-mist-500">/ {VERIFICATION_STATUS_LABELS_FR[status]}</span>
      ) : null}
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

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <Badge tone={SEVERITY_TONES[severity]} className={className}>
      {SEVERITY_LABELS[severity]}
    </Badge>
  );
}

export function IncidentTypeBadge({
  type,
  className,
}: {
  type: IncidentType;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'font-mono text-[10px] uppercase tracking-[0.14em] text-accent-500',
        className,
      )}
    >
      {INCIDENT_TYPE_LABELS[type]}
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

export const TRUST_LABELS: Record<TrustLevel, string> = {
  OFFICIAL: 'Official source',
  HIGH: 'High confidence',
  MEDIUM: 'Medium confidence',
  LOW: 'Low confidence',
  CRIMINAL_CLAIM: 'Criminal claim',
};

export function SourceBadge({ trust, className }: { trust: TrustLevel; className?: string }) {
  return (
    <Badge tone={TRUST_TONES[trust]} className={className}>
      {TRUST_LABELS[trust]}
    </Badge>
  );
}
