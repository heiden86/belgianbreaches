import type { IncidentWithRelations } from '@/types';

/**
 * Media priority ladder (spec §25):
 *   1. image supplied by the source   2. OpenGraph image
 *   3. organisation logo              4. favicon
 *   5. generated CSS fallback (handled by the MediaPreview component)
 */

export interface ResolvedImage {
  url: string;
  origin: 'incident' | 'media' | 'organisation-logo' | 'favicon';
}

export function resolveIncidentImage(incident: IncidentWithRelations): ResolvedImage | null {
  if (incident.heroImageUrl) return { url: incident.heroImageUrl, origin: 'incident' };

  const image = incident.media.find((m) => m.type === 'image');
  if (image) return { url: image.url, origin: 'media' };

  if (incident.organization?.logoUrl) {
    return { url: incident.organization.logoUrl, origin: 'organisation-logo' };
  }

  const favicon = incident.media.find((m) => m.type === 'logo');
  if (favicon) return { url: favicon.url, origin: 'favicon' };

  return null;
}

/**
 * Deterministic palette index so the generated fallback keeps the same colours
 * for the same organisation across renders.
 */
export function fallbackSeed(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 100_000;
  }
  return hash;
}
