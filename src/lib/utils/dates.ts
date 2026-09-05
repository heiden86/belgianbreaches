import { DEFAULT_LOCALE, type Locale } from '@/i18n/config';

/**
 * Month abbreviations per language.
 *
 * Written out rather than taken from `Intl`: the editorial format is a fixed
 * three-to-four letter uppercase token that has to line up in narrow numeric
 * columns, and `Intl` returns lowercase, dotted, and variable-width forms that
 * differ between runtimes. MEI, AOÛT and DÉC are not decoration — a Dutch
 * reader seeing MAY has been handed someone else's calendar.
 */
const MONTHS: Record<Locale, string[]> = {
  en: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
  fr: ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEP', 'OCT', 'NOV', 'DÉC'],
  nl: ['JAN', 'FEB', 'MRT', 'APR', 'MEI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEC'],
};

/** Relative-time wording. Kept beside the months so a new locale adds both. */
const RELATIVE: Record<Locale, {
  never: string;
  justNow: string;
  seconds: (n: number) => string;
  minutes: (n: number) => string;
  hours: (n: number) => string;
  days: (n: number) => string;
}> = {
  en: {
    never: 'never',
    justNow: 'just now',
    seconds: (n) => `${n} sec ago`,
    minutes: (n) => `${n} min ago`,
    hours: (n) => `${n} h ago`,
    days: (n) => `${n} d ago`,
  },
  fr: {
    never: 'jamais',
    justNow: "à l'instant",
    seconds: (n) => `il y a ${n} s`,
    minutes: (n) => `il y a ${n} min`,
    hours: (n) => `il y a ${n} h`,
    days: (n) => `il y a ${n} j`,
  },
  nl: {
    never: 'nooit',
    justNow: 'zojuist',
    seconds: (n) => `${n} sec geleden`,
    minutes: (n) => `${n} min geleden`,
    hours: (n) => `${n} u geleden`,
    days: (n) => `${n} d geleden`,
  },
};

/** `02 SEP 2026` — the editorial date format used across cards and tables. */
export function formatDateShort(
  value: Date | string | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const d = toDate(value);
  if (!d) return '—';
  const month = MONTHS[locale][d.getUTCMonth()] ?? '???';
  return `${String(d.getUTCDate()).padStart(2, '0')} ${month} ${d.getUTCFullYear()}`;
}

/** `02/09/2026` — used in the incident fact table. */
export function formatDateNumeric(value: Date | string | null | undefined): string {
  const d = toDate(value);
  if (!d) return '—';
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${d.getUTCFullYear()}`;
}

/** `09:42` in UTC — a stable zone keeps SSR and client renders identical. */
export function formatTime(value: Date | string | null | undefined): string {
  const d = toDate(value);
  if (!d) return '—';
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

export function formatDateTime(
  value: Date | string | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const d = toDate(value);
  if (!d) return '—';
  return `${formatDateShort(d, locale)} ${formatTime(d)} UTC`;
}

/** Compact "32 sec ago" / "8 min ago" used by the live indicator and admin. */
export function formatRelative(
  value: Date | string | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
  now = new Date(),
): string {
  const words = RELATIVE[locale];
  const d = toDate(value);
  if (!d) return words.never;
  const seconds = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (seconds < 0) return words.justNow;
  if (seconds < 60) return words.seconds(seconds);
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return words.minutes(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return words.hours(hours);
  const days = Math.floor(hours / 24);
  if (days < 31) return words.days(days);
  return formatDateShort(d, locale);
}

export function toDate(value: Date | string | number | null | undefined): Date | null {
  if (value === null || value === undefined) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function daysAgo(days: number, from = new Date()): Date {
  return new Date(from.getTime() - days * 86_400_000);
}

/** `2026-09` bucket key used by the monthly aggregations. */
export function monthKey(value: Date): string {
  return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(key: string, locale: Locale = DEFAULT_LOCALE): string {
  const [year = '', month = ''] = key.split('-');
  const index = Number(month) - 1;
  return `${MONTHS[locale][index] ?? '???'} ${year.slice(2)}`;
}

export function startOfDay(value: Date): Date {
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
}

export function isSameUtcDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}
