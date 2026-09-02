import { createHash, randomBytes } from 'node:crypto';

/** Stable content fingerprint used for dedupe level 3. */
export function sha256(input: string): string {
  return createHash('sha256').update(input, 'utf8').digest('hex');
}

/** Deterministic id derived from a namespace and a natural key. */
export function stableId(namespace: string, key: string): string {
  return `${namespace}_${sha256(`${namespace}:${key}`).slice(0, 24)}`;
}

/** Random id for records without a natural key. */
export function randomId(namespace: string): string {
  return `${namespace}_${randomBytes(12).toString('hex')}`;
}
