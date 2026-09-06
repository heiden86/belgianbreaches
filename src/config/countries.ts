import { LOCALE_TAGS, type Locale } from '@/i18n/config';

/**
 * Country names, in the reader's language.
 *
 * Resolved through `Intl.DisplayNames` rather than a hand-kept table. A table
 * would be three hundred names to translate three times, would go stale, and
 * would tempt whoever added a country to translate only the two languages they
 * speak — which on this platform means a page that silently reads as broken in
 * the third. The runtime already knows every country in every locale.
 *
 * It is wrapped because `Intl.DisplayNames` needs an ICU build that carries
 * region data, and a runtime without it must degrade to the bare code rather
 * than throw in the middle of rendering an incident page.
 */

const RESOLVERS = new Map<Locale, Intl.DisplayNames | null>();

function resolver(locale: Locale): Intl.DisplayNames | null {
  if (RESOLVERS.has(locale)) return RESOLVERS.get(locale) ?? null;

  let instance: Intl.DisplayNames | null = null;
  try {
    instance = new Intl.DisplayNames([LOCALE_TAGS[locale]], { type: 'region' });
  } catch {
    instance = null;
  }
  RESOLVERS.set(locale, instance);
  return instance;
}

/** ISO-3166 alpha-2, uppercase. Anything else is not a country code here. */
export function isCountryCode(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z]{2}$/.test(value);
}

export function normaliseCountryCode(value: string | null | undefined): string | null {
  return isCountryCode(value) ? value.toUpperCase() : null;
}

/**
 * The country's name, falling back to the code itself.
 *
 * A visible "LU" is a worse page than "Luxembourg" and a much better one than a
 * blank or a crash, so the code is the floor rather than the failure.
 */
export function countryName(code: string | null | undefined, locale: Locale): string | null {
  const normalised = normaliseCountryCode(code);
  if (!normalised) return null;

  try {
    return resolver(locale)?.of(normalised) ?? normalised;
  } catch {
    return normalised;
  }
}

/**
 * Suggestions for the back office, not a restriction.
 *
 * Belgium's four neighbours first, then the countries that in practice own
 * Belgian subsidiaries. The admin field accepts any valid code — a list that
 * refused an unlisted country would be a list that quietly forces an editor to
 * leave the field empty, and an empty field is read as "no parent".
 */
export const COMMON_PARENT_COUNTRIES = [
  'FR',
  'NL',
  'DE',
  'LU',
  'GB',
  'US',
  'CH',
  'IE',
  'ES',
  'IT',
  'SE',
  'DK',
  'NO',
  'FI',
  'AT',
  'PT',
  'PL',
  'CZ',
  'JP',
  'CA',
  'IN',
  'CN',
  'AU',
  'BE',
];
