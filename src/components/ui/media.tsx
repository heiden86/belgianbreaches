import { cn } from '@/lib/utils/cn';
import { fallbackSeed } from '@/lib/media/image-priority';
import { formatDateShort } from '@/lib/utils/dates';
import { initials } from '@/lib/utils/text';
import { INCIDENT_TYPE_LABELS, type IncidentType } from '@/types';

/* OrganizationLogo / MediaPreview + the generated CSS fallback (spec §25). */

export function OrganizationLogo({
  name,
  logoUrl,
  size = 40,
  className,
}: {
  name: string;
  logoUrl?: string | null;
  size?: number;
  className?: string;
}) {
  if (logoUrl) {
    return (
      // Remote logos are referenced, never re-hosted, so a plain <img> with a
      // fixed box is the honest primitive here.
      <img
        src={logoUrl}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        className={cn('shrink-0 rounded border border-white/10 bg-ink-800 object-contain', className)}
        style={{ width: size, height: size }}
      />
    );
  }

  const hue = fallbackSeed(name) % 360;
  return (
    <div
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded border border-white/10 font-mono text-[10px] font-semibold tracking-wider text-mist-200',
        className,
      )}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(140deg, hsl(${hue} 40% 16%), hsl(${(hue + 40) % 360} 35% 9%))`,
      }}
    >
      {initials(name, 3)}
    </div>
  );
}

/**
 * Fifth and last rung of the media ladder: a generated visual built entirely in
 * CSS, so an incident without any usable image still renders as a designed card
 * rather than an empty box.
 */
export function GeneratedVisual({
  organisation,
  incidentType,
  city,
  date,
  className,
}: {
  organisation: string;
  incidentType: IncidentType;
  city?: string | null;
  date?: Date | string | null;
  className?: string;
}) {
  const hue = fallbackSeed(organisation) % 360;
  return (
    <div
      className={cn('relative overflow-hidden rounded border border-white/10', className)}
      style={{
        background: `radial-gradient(120% 120% at 15% 0%, hsl(${hue} 45% 14%), var(--color-ink-900) 62%)`,
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          maskImage: 'radial-gradient(80% 80% at 20% 10%, #000, transparent 75%)',
        }}
      />
      <div
        aria-hidden
        className="absolute -right-10 -top-14 size-48 rounded-full opacity-25 blur-3xl"
        style={{ background: `hsl(${hue} 70% 45%)` }}
      />
      <div className="relative flex h-full flex-col justify-between gap-6 p-5">
        <span className="font-mono text-xs tracking-[0.18em] text-mist-200">
          [{initials(organisation, 6)}]
        </span>
        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent-500">
            {INCIDENT_TYPE_LABELS[incidentType]}
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist-400">
            {city ?? 'Belgium'}
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist-500">
            {formatDateShort(date ?? null)}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Resolved image with a graceful fall back to the generated visual. */
export function MediaPreview({
  imageUrl,
  organisation,
  incidentType,
  city,
  date,
  className,
  alt = '',
}: {
  imageUrl?: string | null;
  organisation: string;
  incidentType: IncidentType;
  city?: string | null;
  date?: Date | string | null;
  className?: string;
  alt?: string;
}) {
  if (!imageUrl) {
    return (
      <GeneratedVisual
        organisation={organisation}
        incidentType={incidentType}
        city={city}
        date={date}
        className={className}
      />
    );
  }
  return (
    <div className={cn('overflow-hidden rounded border border-white/10 bg-ink-850', className)}>
      <img src={imageUrl} alt={alt} loading="lazy" className="size-full object-cover" />
    </div>
  );
}
