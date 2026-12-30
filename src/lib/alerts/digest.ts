import { localizeIncident } from '@/lib/editorial/localize';
import { getDictionary, localePath, resolveLocale, type Locale } from '@/i18n';
import { VERIFICATION_LABELS } from '@/i18n/vocabulary';
import { listIncidents } from '@/lib/db/queries/incidents';
import {
  listDue,
  markSent,
  purgeUnconfirmed,
  type SubscriptionInput,
} from '@/lib/db/queries/subscriptions';
import { unsubscribeToken } from '@/lib/alerts/tokens';
import { matches, windowStart } from '@/lib/alerts/filter';
import { createMailer, type Mailer } from '@/lib/mail/mailer';
import { formatDateShort } from '@/lib/utils/dates';
import type { IncidentWithRelations } from '@/types';
import { siteUrl } from '@/lib/site-url';

/**
 * Digest assembly and sending.
 *
 * The one editorial rule that shapes this file: a digest must not turn an
 * unverified claim into a notification that reads like news. Every line carries
 * its verification status, and a subscriber can ask to be told only about
 * records an official source has confirmed.
 */

const SITE_URL = siteUrl();

export interface DigestResult {
  sent: number;
  skippedEmpty: number;
  failed: number;
  purged: number;
  /** False when no provider is configured, so the caller can report it. */
  mailerConfigured: boolean;
}

export function renderDigest(
  incidents: IncidentWithRelations[],
  locale: Locale,
  unsubscribeUrl: string,
): { subject: string; text: string } {
  const t = getDictionary(locale);
  const lines: string[] = [];

  lines.push(t.watchlist.digestIntro(incidents.length));
  lines.push('');

  for (const raw of incidents) {
    // The subscriber chose a language; the register wrote in another.
    const incident = localizeIncident(raw, locale);
    const name = incident.organization?.name ?? incident.title;
    const status = VERIFICATION_LABELS[locale][incident.verificationStatus];
    const date = formatDateShort(
      incident.attackDate ?? incident.publishedAt ?? incident.discoveredDate,
      locale,
    );
    lines.push(`- [${status}] ${name} — ${date}`);
    lines.push(`  ${incident.shortDescription}`);
    lines.push(`  ${SITE_URL}${localePath(locale, `/incidents/${incident.slug}`)}`);
    lines.push('');
  }

  lines.push(t.watchlist.digestCaveat);
  lines.push('');
  lines.push(`${t.watchlist.unsubscribeLine}: ${unsubscribeUrl}`);

  return { subject: t.watchlist.digestSubject(incidents.length), text: lines.join('\n') };
}

/**
 * Sends one frequency's digests.
 *
 * Each subscriber is fetched, matched and mailed individually. That is more
 * queries than a single grouped pass, but the alternative leaks: one shared
 * result set makes it far too easy to send person A a record that only matched
 * person B's filters.
 */
export async function sendDigests(
  frequency: 'DAILY' | 'WEEKLY',
  mailer: Mailer = createMailer(process.env as Record<string, string | undefined>),
  now = new Date(),
): Promise<DigestResult> {
  const purged = await purgeUnconfirmed();
  const subscriptions = await listDue(frequency);

  const result: DigestResult = {
    sent: 0,
    skippedEmpty: 0,
    failed: 0,
    purged,
    mailerConfigured: mailer.configured,
  };

  for (const subscription of subscriptions) {
    const locale = resolveLocale(subscription.locale);
    const page = await listIncidents(
      { status: 'PUBLISHED', from: windowStart(subscription, now) },
      { page: 1, perPage: 40 },
    );

    const matched = page.items.filter((incident) => matches(incident, subscription));
    if (matched.length === 0) {
      // Nothing to say. The watermark still moves so the next run does not
      // re-examine the same window, but no empty mail is sent.
      await markSent(subscription.id, now);
      result.skippedEmpty += 1;
      continue;
    }

    // Derived per message rather than stored — see lib/alerts/tokens.ts.
    const token = await unsubscribeToken(subscription.id);
    const unsubscribeUrl = `${SITE_URL}${localePath(locale, '/watchlist/unsubscribe')}?t=${token}`;
    const { subject, text } = renderDigest(matched, locale, unsubscribeUrl);

    const sent = await mailer.send({
      to: subscription.email,
      subject,
      text,
      listUnsubscribeUrl: unsubscribeUrl,
    });

    if (sent.ok) {
      await markSent(subscription.id, now);
      result.sent += 1;
    } else {
      // The watermark is deliberately not moved: a failed send must be
      // retried on the next run rather than silently skipping those incidents.
      result.failed += 1;
    }
  }

  return result;
}

export type { SubscriptionInput };
