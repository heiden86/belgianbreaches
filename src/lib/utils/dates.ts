const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** `02 SEP 2026` — the editorial date format used across cards and tables. */
export function formatDateShort(value: Date | string | null | undefined): string {
  const d = toDate(value);
  if (!d) return '—';
  return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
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

export function formatDateTime(value: Date | string | null | undefined): string {
  const d = toDate(value);
  if (!d) return '—';
  return `${formatDateShort(d)} ${formatTime(d)} UTC`;
}

/** Compact "32 sec ago" / "8 min ago" used by the admin dashboard. */
export function formatRelative(value: Date | string | null | undefined, now = new Date()): string {
  const d = toDate(value);
  if (!d) return 'never';
  const seconds = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (seconds < 0) return 'just now';
  if (seconds < 60) return `${seconds} sec ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 31) return `${days} d ago`;
  return formatDateShort(d);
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

export function monthLabel(key: string): string {
  const [year = '', month = ''] = key.split('-');
  const index = Number(month) - 1;
  return `${MONTHS[index] ?? '???'} ${year.slice(2)}`;
}

export function startOfDay(value: Date): Date {
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
}

export function isSameUtcDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}
