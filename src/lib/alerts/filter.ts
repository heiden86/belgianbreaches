import { labelsForSector } from '@/config/sectors';
import type { AlertSubscription, IncidentWithRelations } from '@/types';

/**
 * Who gets told what.
 *
 * Kept apart from digest.ts, which reaches for the database and the mailer:
 * this is the function that decides whether one record belongs in one
 * subscriber's mail, and a bug here sends person A a record that only matched
 * person B's filters. It should be testable without booting anything.
 *
 * Every active filter must pass. An empty list means "no preference", not
 * "nothing" — someone who ticked no sector asked to hear about all of them.
 */
export function matches(
  incident: IncidentWithRelations,
  subscription: AlertSubscription,
): boolean {
  if (subscription.confirmedOnly && incident.verificationStatus !== 'CONFIRMED') return false;

  if (subscription.incidentTypes.length > 0) {
    if (!subscription.incidentTypes.includes(incident.incidentType)) return false;
  }

  if (subscription.sectors.length > 0) {
    // Compare against every stored spelling of the chosen sectors, for the same
    // reason the sector pages do — see config/sectors.ts. Missing one would
    // silently drop records the subscriber explicitly asked for.
    const wanted = new Set(
      subscription.sectors.flatMap((slug) =>
        labelsForSector(slug).map((label) => label.toLowerCase()),
      ),
    );
    const sector = incident.organization?.sector?.toLowerCase();
    if (!sector || !wanted.has(sector)) return false;
  }

  return true;
}

/**
 * The window a digest covers.
 *
 * Floored so a freshly confirmed subscription — whose watermark is null — gets
 * the past week rather than the entire archive. Someone who signed up yesterday
 * wants to know what happened since, not two years of ransomware claims about
 * organisations they have never heard of.
 */
export const FIRST_DIGEST_WINDOW_DAYS = 7;

export function windowStart(subscription: AlertSubscription, now: Date): Date {
  const floor = new Date(now.getTime() - FIRST_DIGEST_WINDOW_DAYS * 86_400_000);
  if (!subscription.lastSentAt) return floor;
  return subscription.lastSentAt > floor ? subscription.lastSentAt : floor;
}
