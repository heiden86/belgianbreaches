'use server';

import { z } from 'zod';

import { INCIDENT_TYPES, SUBSCRIPTION_FREQUENCIES } from '@/types';
import { SECTOR_DEFINITIONS } from '@/config/sectors';
import { getDictionary, localePath, resolveLocale, LOCALES } from '@/i18n';
import { upsertSubscription } from '@/lib/db/queries/subscriptions';
import { createMailer } from '@/lib/mail/mailer';
import { siteUrl } from '@/lib/site-url';

const SITE_URL = siteUrl();
const SECTOR_SLUGS = SECTOR_DEFINITIONS.map((sector) => sector.slug);

export interface SubscribeState {
  status: 'idle' | 'pending' | 'error';
  message: string;
}

export const SUBSCRIBE_IDLE: SubscribeState = { status: 'idle', message: '' };

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  locale: z.enum(LOCALES),
  frequency: z.enum(SUBSCRIPTION_FREQUENCIES),
  confirmedOnly: z.union([z.literal('on'), z.literal('')]).optional(),
  // Honeypot: hidden from people, irresistible to bots.
  website: z.string().max(0).optional(),
});

/**
 * Starts a subscription.
 *
 * Three things this deliberately does not do:
 *
 *  - it never says whether the address was already subscribed. Answering that
 *    would turn the form into an oracle for testing addresses against our list.
 *  - it never activates anything. The row is PENDING until the mailed link is
 *    followed, which is what makes this consent rather than an assumption.
 *  - it does not claim success when the mail could not go out. A provider
 *    failure is reported, because a reader told to "check your inbox" for a
 *    message that was never sent has no way to tell what went wrong.
 */
export async function subscribe(
  _previous: SubscribeState,
  formData: FormData,
): Promise<SubscribeState> {
  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const locale = resolveLocale(formData.get('locale'));
    return { status: 'error', message: getDictionary(locale).watchlist.errorEmail };
  }

  const { email, locale, frequency, confirmedOnly, website } = parsed.data;
  const t = getDictionary(locale).watchlist;

  // A filled honeypot gets the same answer a person would get. Telling a bot it
  // was detected only teaches whoever wrote it to try again.
  if (website && website.length > 0) return { status: 'pending', message: t.pendingBody };

  const sectors = formData
    .getAll('sector')
    .filter((value): value is string => typeof value === 'string')
    .filter((slug) => SECTOR_SLUGS.includes(slug));
  const incidentTypes = formData
    .getAll('incidentType')
    .filter((value): value is string => typeof value === 'string')
    .filter((type) => (INCIDENT_TYPES as readonly string[]).includes(type));

  const mailer = createMailer(process.env as Record<string, string | undefined>);
  if (!mailer.configured) {
    // Refuse before writing anything: storing an address we cannot mail would
    // be holding personal data for a purpose we cannot fulfil.
    return { status: 'error', message: t.errorMailer };
  }

  const { confirmToken } = await upsertSubscription({
    email,
    locale,
    frequency,
    sectors,
    incidentTypes,
    confirmedOnly: confirmedOnly === 'on',
  });

  const url = `${SITE_URL}${localePath(locale, '/watchlist/confirm')}?t=${confirmToken}`;
  const sent = await mailer.send({
    to: email,
    subject: t.metaTitle,
    text: `${t.pendingBody}\n\n${url}\n`,
  });

  if (!sent.ok) return { status: 'error', message: t.errorGeneric };
  return { status: 'pending', message: t.pendingBody };
}
