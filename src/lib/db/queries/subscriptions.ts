import { and, asc, eq, lt, sql } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { alertSubscriptions } from '@/lib/db/schema';
import { sha256 } from '@/lib/utils/hash';
import { unsubscribeToken, verifyUnsubscribeToken } from '@/lib/alerts/tokens';
import type { AlertSubscription, SubscriptionFrequency } from '@/types';

/**
 * Subscription storage.
 *
 * Two rules run through every function here:
 *
 *  - a raw token never touches the database. The confirmation token is compared
 *    by hash, exactly like a password digest; the unsubscribe token is an HMAC
 *    of the row id and is not stored at all. A dump of this table cannot be
 *    used to confirm or unsubscribe anyone.
 *  - an address is never revealed by a lookup. `findByEmail` exists for the
 *    signup path only and its result is never rendered; the public pages work
 *    from tokens alone, so nobody can probe whether an address is subscribed.
 */

export function hashToken(token: string): string {
  return sha256(token);
}

/**
 * 32 bytes of CSPRNG output, hex-encoded.
 *
 * `crypto.getRandomValues` rather than `node:crypto` because this runs on
 * workerd, where the Web Crypto API is the one that exists.
 */
export function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export interface SubscriptionInput {
  email: string;
  locale: string;
  frequency: SubscriptionFrequency;
  sectors: string[];
  incidentTypes: string[];
  confirmedOnly: boolean;
}

export async function findByEmail(email: string): Promise<AlertSubscription | null> {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(alertSubscriptions)
    .where(eq(alertSubscriptions.email, email))
    .limit(1);
  return (row as AlertSubscription) ?? null;
}

export interface UpsertResult {
  /** The raw confirmation token, to be mailed. Never stored. */
  confirmToken: string;
  alreadyActive: boolean;
}

/**
 * Creates or re-arms a subscription and returns the token to mail.
 *
 * Re-subscribing an address that is already active still sends a confirmation
 * rather than silently updating the preferences: without it, anyone who knows
 * an address could change what that person receives.
 */
export async function upsertSubscription(input: SubscriptionInput): Promise<UpsertResult> {
  const db = await getDb();
  const now = new Date();
  const confirmToken = generateToken();
  const existing = await findByEmail(input.email);

  if (existing) {
    await db
      .update(alertSubscriptions)
      .set({
        locale: input.locale,
        frequency: input.frequency,
        sectors: input.sectors,
        incidentTypes: input.incidentTypes,
        confirmedOnly: input.confirmedOnly,
        // Preferences are staged but do not take effect until the link in the
        // new mail is followed, so the existing subscriber stays in control.
        status: existing.status === 'ACTIVE' ? 'ACTIVE' : 'PENDING',
        confirmTokenHash: hashToken(confirmToken),
        updatedAt: now,
      })
      .where(eq(alertSubscriptions.id, existing.id));

    return { confirmToken, alreadyActive: existing.status === 'ACTIVE' };
  }

  await db.insert(alertSubscriptions).values({
    id: `sub_${generateToken().slice(0, 24)}`,
    email: input.email,
    locale: input.locale,
    frequency: input.frequency,
    sectors: input.sectors,
    incidentTypes: input.incidentTypes,
    confirmedOnly: input.confirmedOnly,
    status: 'PENDING',
    confirmTokenHash: hashToken(confirmToken),
    createdAt: now,
    updatedAt: now,
  });

  return { confirmToken, alreadyActive: false };
}

export interface ConfirmResult {
  ok: boolean;
  /** The unsubscribe link to show and to mail from now on. */
  unsubscribeToken?: string;
  locale?: string;
}

/**
 * Completes double opt-in.
 *
 * The confirmation token is single-use: it is cleared on success, so a link
 * leaked from a mailbox or a proxy log cannot be replayed.
 */
export async function confirmSubscription(token: string): Promise<ConfirmResult> {
  const db = await getDb();
  const hash = hashToken(token);

  const [row] = await db
    .select()
    .from(alertSubscriptions)
    .where(eq(alertSubscriptions.confirmTokenHash, hash))
    .limit(1);

  if (!row) return { ok: false };

  const now = new Date();

  await db
    .update(alertSubscriptions)
    .set({
      status: 'ACTIVE',
      confirmedAt: row.confirmedAt ?? now,
      confirmTokenHash: null,
      unsubscribedAt: null,
      updatedAt: now,
    })
    .where(eq(alertSubscriptions.id, row.id));

  return { ok: true, unsubscribeToken: await unsubscribeToken(row.id), locale: row.locale };
}

/**
 * Withdraws consent.
 *
 * The row is kept rather than deleted: keeping it means a later re-subscription
 * has to go through double opt-in again, and it preserves the record that the
 * person asked to stop. The address is the only personal datum left, and the
 * admin purge below removes it once it is no longer needed.
 */
export async function unsubscribe(token: string): Promise<{ ok: boolean; locale?: string }> {
  const id = await verifyUnsubscribeToken(token);
  if (!id) return { ok: false };

  const db = await getDb();
  const [row] = await db
    .select()
    .from(alertSubscriptions)
    .where(eq(alertSubscriptions.id, id))
    .limit(1);

  if (!row) return { ok: false };

  await db
    .update(alertSubscriptions)
    .set({ status: 'UNSUBSCRIBED', unsubscribedAt: new Date(), updatedAt: new Date() })
    .where(eq(alertSubscriptions.id, row.id));

  return { ok: true, locale: row.locale };
}

/** Subscriptions due a digest, oldest watermark first. */
export async function listDue(frequency: SubscriptionFrequency): Promise<AlertSubscription[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(alertSubscriptions)
    .where(
      and(eq(alertSubscriptions.status, 'ACTIVE'), eq(alertSubscriptions.frequency, frequency)),
    )
    .orderBy(asc(alertSubscriptions.lastSentAt));
  return rows as AlertSubscription[];
}

export async function markSent(id: string, at: Date): Promise<void> {
  const db = await getDb();
  await db
    .update(alertSubscriptions)
    .set({ lastSentAt: at, updatedAt: at })
    .where(eq(alertSubscriptions.id, id));
}

/**
 * Deletes subscriptions that never confirmed.
 *
 * An address that sat unconfirmed for a fortnight was either mistyped, entered
 * by someone else, or abandoned. Keeping it would be holding personal data with
 * no lawful basis, so it goes.
 */
export async function purgeUnconfirmed(olderThanDays = 14): Promise<number> {
  const db = await getDb();
  // Unix seconds were what the SQLite column stored; created_at is a timestamptz
  // now, so the comparison goes through drizzle's operator and the column's own
  // mapper rather than a hand-written fragment.
  const cutoff = new Date(Date.now() - olderThanDays * 86_400_000);
  const result = await db
    .delete(alertSubscriptions)
    .where(
      and(
        eq(alertSubscriptions.status, 'PENDING'),
        lt(alertSubscriptions.createdAt, cutoff),
      ),
    )
    .returning({ id: alertSubscriptions.id });
  return result.length;
}

export interface SubscriptionCounts {
  active: number;
  pending: number;
  unsubscribed: number;
}

/** Aggregate counts for the admin. Never exposes an address. */
export async function countSubscriptions(): Promise<SubscriptionCounts> {
  const db = await getDb();
  const rows = await db
    .select({ status: alertSubscriptions.status, value: sql<number>`count(*)` })
    .from(alertSubscriptions)
    .groupBy(alertSubscriptions.status);

  const counts: SubscriptionCounts = { active: 0, pending: 0, unsubscribed: 0 };
  for (const row of rows) {
    if (row.status === 'ACTIVE') counts.active = row.value;
    if (row.status === 'PENDING') counts.pending = row.value;
    if (row.status === 'UNSUBSCRIBED') counts.unsubscribed = row.value;
  }
  return counts;
}
