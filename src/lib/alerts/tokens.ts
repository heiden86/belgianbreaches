/**
 * Unsubscribe capability tokens.
 *
 * An unsubscribe link has to be reproducible: every digest carries one, and the
 * digest job runs long after the subscription was confirmed. A stored random
 * token would therefore have to be kept in the clear, which puts a working
 * "unsubscribe anyone" capability in any dump of the table.
 *
 * So the token is derived instead — `id.HMAC-SHA256(secret, "unsub:" + id)` —
 * and nothing about it is stored. Regenerating it needs the server secret,
 * which the database does not contain.
 *
 * Web Crypto rather than `node:crypto`: this runs on workerd, and the digest
 * job is the one place that must work identically in both runtimes.
 */

const PREFIX = 'unsub:';

function secret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 16) {
    // Failing loudly beats minting tokens under a guessable key: a weak secret
    // would let anyone unsubscribe anyone, silently.
    throw new Error('AUTH_SECRET must be set (16+ characters) to issue unsubscribe links');
  }
  return value;
}

async function sign(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  );
}

export async function unsubscribeToken(subscriptionId: string): Promise<string> {
  return `${subscriptionId}.${await sign(`${PREFIX}${subscriptionId}`)}`;
}

/** Constant-time comparison, so a token cannot be recovered byte by byte. */
function equal(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** The subscription id a token vouches for, or null when it does not verify. */
export async function verifyUnsubscribeToken(token: string): Promise<string | null> {
  const separator = token.lastIndexOf('.');
  if (separator <= 0) return null;

  const id = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (id.length === 0 || signature.length === 0) return null;

  return equal(signature, await sign(`${PREFIX}${id}`)) ? id : null;
}
