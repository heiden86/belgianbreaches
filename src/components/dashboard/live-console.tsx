'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';

import { useLive, type LiveArrival, type LivePayload, type LiveSource } from '@/lib/hooks/use-live';
import { getDictionary, localePath, type Locale } from '@/i18n';
import { cn } from '@/lib/utils/cn';

/**
 * The live collection console.
 *
 * This surface exists because the site spent three and a half months telling
 * readers it was live while nothing had been collected since September. So it
 * is built to be checkable rather than reassuring: it shows when collection
 * last ran, how many feeds actually answered, and what arrived — and when it is
 * out of date it says so and goes and fetches, in front of the reader.
 *
 * Monospace is used only where digits line up: counts, scores, clocks. The
 * prose is the same sans as the rest of the site.
 */

const TRUST_TONE: Record<string, string> = {
  OFFICIAL: 'text-success-500',
  HIGH: 'text-info-500',
  MEDIUM: 'text-mist-400',
  LOW: 'text-mist-500',
  CRIMINAL_CLAIM: 'text-critical-500',
};

const HEALTH_TONE: Record<LiveSource['health'], string> = {
  OK: 'bg-success-500',
  DEGRADED: 'bg-warning-500',
  ERROR: 'bg-critical-500',
  IDLE: 'bg-mist-500',
  DISABLED: 'bg-ink-600',
};

function elapsed(fromIso: string | null, nowIso: string, t: ReturnType<typeof getDictionary>['live']): string {
  if (!fromIso) return t.never;
  const seconds = Math.max(0, Math.round((Date.parse(nowIso) - Date.parse(fromIso)) / 1000));
  if (seconds < 60) return t.secondsAgo(seconds);
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return t.minutesAgo(minutes);
  const hours = Math.round(minutes / 60);
  if (hours < 48) return t.hoursAgo(hours);
  return t.daysAgo(Math.round(hours / 24));
}

export function LiveConsole({
  initial,
  locale,
}: {
  initial: LivePayload;
  locale: Locale;
}) {
  const { data, status, freshIds, since, collect } = useLive(initial);
  const t = getDictionary(locale).live;

  const peak = useMemo(
    () => Math.max(1, ...data.activity.map((d) => d.value)),
    [data.activity],
  );

  return (
    <div className="space-y-5">
      <StatusStrip
        data={data}
        status={status}
        since={since}
        onCollect={collect}
        locale={locale}
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="arrivals-heading">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 id="arrivals-heading" className="text-lg font-semibold text-mist-100">
              {t.arrivalsTitle}
            </h2>
            <p className="text-sm text-mist-500">{t.arrivalsHint}</p>
          </div>

          {data.arrivals.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-ink-900 p-8 text-center">
              <p className="text-sm text-mist-300">{t.emptyTitle}</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-mist-500">
                {t.emptyBody}
              </p>
            </div>
          ) : (
            <ol className="overflow-hidden rounded-xl border border-white/10 bg-ink-900">
              {data.arrivals.map((arrival) => (
                <ArrivalRow
                  key={arrival.id}
                  arrival={arrival}
                  fresh={freshIds.has(arrival.id)}
                  nowIso={data.serverTime}
                  locale={locale}
                />
              ))}
            </ol>
          )}

          <p className="mt-3 text-xs leading-relaxed text-mist-500">{t.arrivalsNote}</p>
        </section>

        <aside className="space-y-5">
          <section
            aria-labelledby="activity-heading"
            className="rounded-xl border border-white/10 bg-ink-900 p-4"
          >
            <h2 id="activity-heading" className="mb-1 text-sm font-semibold text-mist-100">
              {t.activityTitle}
            </h2>
            <p className="mb-4 text-xs text-mist-500">{t.activityHint}</p>

            <div className="flex h-20 items-end gap-[3px]" role="img" aria-label={t.activityTitle}>
              {data.activity.map((day) => (
                <div
                  key={day.day}
                  title={`${day.day} — ${day.value}`}
                  style={{ height: `${Math.max(2, (day.value / peak) * 100)}%` }}
                  className={cn(
                    'flex-1 rounded-sm transition-[height] duration-300',
                    day.value === 0 ? 'bg-ink-700' : 'bg-info-500/70',
                  )}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[11px] tabular-nums text-mist-500">
              <span>{t.daysAgoShort(data.activity.length)}</span>
              <span>{t.today}</span>
            </div>

            <dl className="mt-4 space-y-2 border-t border-white/[0.07] pt-3 text-sm">
              <Row label={t.collected24h} value={data.counts.collected24h} />
              <Row label={t.inbox} value={data.counts.inbox} />
              <Row label={t.published} value={data.counts.published} />
            </dl>
          </section>

          <section
            aria-labelledby="sources-heading"
            className="rounded-xl border border-white/10 bg-ink-900 p-4"
          >
            <h2 id="sources-heading" className="mb-1 text-sm font-semibold text-mist-100">
              {t.sourcesTitle}
            </h2>
            <p className="mb-3 text-xs leading-relaxed text-mist-500">
              {t.sourcesHint(data.counts.sourcesHealthy, data.counts.sourcesEnabled)}
            </p>

            <ul className="space-y-1.5">
              {data.sources.map((source) => (
                <li key={source.slug} className="flex items-center gap-2.5 text-[13px]">
                  <span
                    className={cn('size-1.5 shrink-0 rounded-full', HEALTH_TONE[source.health])}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1 truncate text-mist-300">{source.name}</span>
                  <span className="font-mono text-[11px] tabular-nums text-mist-500">
                    {elapsed(source.lastSuccessAt, data.serverTime, t)}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href={localePath(locale, '/sources')}
              className="mt-3 inline-block text-xs text-accent-500 hover:underline"
            >
              {t.allSources} →
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-mist-400">{label}</dt>
      <dd className="font-mono tabular-nums text-mist-100">{value}</dd>
    </div>
  );
}

function StatusStrip({
  data,
  status,
  since,
  onCollect,
  locale,
}: {
  data: LivePayload;
  status: 'live' | 'collecting' | 'offline';
  since: number;
  onCollect: () => void;
  locale: Locale;
}) {
  const t = getDictionary(locale).live;
  const collecting = status === 'collecting' || data.collection.running;
  const offline = status === 'offline';

  const dot = offline
    ? 'bg-critical-500'
    : collecting
      ? 'bg-accent-500'
      : data.collection.stale
        ? 'bg-warning-500'
        : 'bg-success-500';

  const label = offline
    ? t.stateOffline
    : collecting
      ? t.stateCollecting
      : data.collection.outdated
        ? t.stateStale
        : t.stateLive;

  return (
    <div className="rounded-xl border border-white/10 bg-ink-850 p-4 sm:px-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <span className="flex items-center gap-2.5">
          <span
            className={cn('size-2 rounded-full', dot, collecting && 'animate-pulse')}
            aria-hidden
          />
          <span className="text-sm font-medium text-mist-100">{label}</span>
        </span>

        <span className="text-sm text-mist-400">
          {t.lastCollection}{' '}
          <span className="font-mono tabular-nums text-mist-200">
            {elapsed(data.collection.lastRunAt, data.serverTime, t)}
          </span>
        </span>

        <span className="text-sm text-mist-400">
          {t.sourcesAnswering}{' '}
          <span className="font-mono tabular-nums text-mist-200">
            {data.counts.sourcesHealthy}/{data.counts.sourcesEnabled}
          </span>
        </span>

        <span className="text-sm text-mist-500">
          {t.refreshedAgo}{' '}
          <span className="font-mono tabular-nums">{Math.round(since / 1000)}s</span>
        </span>

        <button
          type="button"
          onClick={onCollect}
          disabled={collecting}
          className={cn(
            'ml-auto inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-200',
            collecting
              ? 'cursor-not-allowed border-white/10 text-mist-500'
              : 'border-accent-500/40 text-accent-500 hover:bg-accent-500/10',
          )}
        >
          <RefreshCw className={cn('size-3.5', collecting && 'animate-spin')} aria-hidden />
          {collecting ? t.collecting : t.collectNow}
        </button>
      </div>
    </div>
  );
}

function ArrivalRow({
  arrival,
  fresh,
  nowIso,
  locale,
}: {
  arrival: LiveArrival;
  fresh: boolean;
  nowIso: string;
  locale: Locale;
}) {
  const t = getDictionary(locale).live;

  return (
    <li
      className={cn(
        'border-b border-white/[0.06] px-4 py-3 last:border-b-0 transition-colors duration-700',
        fresh ? 'bg-accent-500/[0.07]' : 'bg-transparent',
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[15px] leading-snug text-mist-100">{arrival.title}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mist-500">
            <span className={TRUST_TONE[arrival.trustLevel ?? 'MEDIUM'] ?? 'text-mist-500'}>
              {arrival.sourceName ?? t.unknownSource}
            </span>
            <span className="font-mono tabular-nums">
              {elapsed(arrival.discoveredAt, nowIso, t)}
            </span>
            <span className="font-mono tabular-nums" title={t.scoreTitle}>
              BE {arrival.belgiumScore}
            </span>
            {arrival.promoted ? (
              <span className="text-success-500">{t.promoted}</span>
            ) : (
              <span className="text-mist-500">{t.awaitingReview}</span>
            )}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {fresh ? (
            <span className="rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent-500">
              {t.new}
            </span>
          ) : null}
          {arrival.url ? (
            <a
              href={arrival.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-mist-500 transition-colors duration-200 hover:text-accent-500"
              aria-label={t.openSource}
            >
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          ) : null}
        </div>
      </div>
    </li>
  );
}
