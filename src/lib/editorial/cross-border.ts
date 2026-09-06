import { normaliseCountryCode } from '@/config/countries';
import type { Organization } from '@/types';

/**
 * Whether a record belongs to the cross-border stream.
 *
 * Both halves are required. A parent name with no country cannot be placed, and
 * a country with no name is not a group anybody can check — either alone would
 * put a note on a page asserting something the database does not hold.
 *
 * A Belgian company owned by a Belgian group is recorded through the very same
 * columns and is deliberately not cross-border: the note exists to warn that a
 * source may have named an entity in another country, and there is no other
 * country here.
 *
 * Lives apart from the component that renders it so it can be tested without a
 * framework — the cost of getting this wrong is a foreign group's breach shown
 * on a Belgian company's page, or the reverse.
 */
export function hasForeignParent(
  organisation: Pick<Organization, 'parentName' | 'parentCountry'> | null | undefined,
): boolean {
  if (!organisation?.parentName) return false;
  const country = organisation.parentCountry?.toUpperCase();
  return Boolean(country) && country !== 'BE';
}

export interface ParentInput {
  parentName: string | null;
  parentCountry: string | null;
  parentSourceUrl: string | null;
}

export interface ParentFields {
  parentName: string | null;
  parentCountry: string | null;
  parentSourceUrl: string | null;
}

export type ParentRejection =
  | 'SOURCE_REJECTED'
  | 'SOURCE_REQUIRED'
  | 'COUNTRY_REQUIRED'
  | 'COUNTRY_INVALID';

export type ParentResolution =
  | { ok: true; value: ParentFields }
  | { ok: false; reason: ParentRejection };

/**
 * The rule that keeps unsourced ownership out of the database.
 *
 * Corporate ownership is a factual claim about a named company and this
 * platform holds no company register, so a parent arrives with a country and a
 * source or it does not arrive at all: on the page, an unsourced parent is
 * indistinguishable from one somebody actually looked up.
 *
 * Clearing the name clears the other two with it. A country or a source left
 * behind by a removed parent would sit in the database describing a group the
 * record no longer names, and the next editor would have no way to tell.
 *
 * Kept out of the server action so the rule can be tested without an admin
 * session — `checkUrl` is the caller's URL guard.
 */
export function resolveParent(
  input: ParentInput,
  checkUrl: (url: string) => string | null,
): ParentResolution {
  const source = input.parentSourceUrl ? checkUrl(input.parentSourceUrl) : null;
  if (input.parentSourceUrl && !source) return { ok: false, reason: 'SOURCE_REJECTED' };

  const country = normaliseCountryCode(input.parentCountry);
  if (input.parentCountry && !country) return { ok: false, reason: 'COUNTRY_INVALID' };

  if (!input.parentName) {
    return { ok: true, value: { parentName: null, parentCountry: null, parentSourceUrl: null } };
  }

  if (!source) return { ok: false, reason: 'SOURCE_REQUIRED' };
  if (!country) return { ok: false, reason: 'COUNTRY_REQUIRED' };

  return {
    ok: true,
    value: { parentName: input.parentName, parentCountry: country, parentSourceUrl: source },
  };
}
