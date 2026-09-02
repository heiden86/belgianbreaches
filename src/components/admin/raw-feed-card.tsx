import Link from 'next/link';
import { Copy, ExternalLink } from 'lucide-react';

import { setRawItemStatus } from '@/app/admin/actions';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';
import { formatRelative } from '@/lib/utils/dates';
import type { RawFeedItemWithSource } from '@/types';

/* RawFeedCard + DuplicateWarning + the score breakdown (spec §11, §12). */

export function ScoreBreakdown({ item }: { item: RawFeedItemWithSource }) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-2">
        <span
          className={cn(
            'numeric rounded border px-1.5 py-[3px] text-[11px]',
            item.belgiumScore >= 70
              ? 'border-success-500/40 bg-success-500/10 text-success-500'
              : item.belgiumScore >= 40
                ? 'border-warning-500/40 bg-warning-500/10 text-warning-500'
                : 'border-white/12 bg-white/[0.04] text-mist-400',
          )}
        >
          {item.belgiumScore}/100
        </span>
        <span className="label-xs group-open:text-mist-300">Belgium relevance</span>
      </summary>
      <ul className="mt-2 space-y-1 border-l border-white/[0.08] pl-3">
        {item.scoreReasons.length === 0 ? (
          <li className="text-xs text-mist-500">No rule fired.</li>
        ) : (
          item.scoreReasons.map((reason, index) => (
            <li key={`${reason.rule}-${index}`} className="flex gap-2 text-xs">
              <span
                className={cn(
                  'numeric w-8 shrink-0 text-right',
                  reason.points >= 0 ? 'text-success-500' : 'text-critical-500',
                )}
              >
                {reason.points > 0 ? '+' : ''}
                {reason.points}
              </span>
              <span className="text-mist-400">{reason.detail}</span>
            </li>
          ))
        )}
      </ul>
    </details>
  );
}

export function DuplicateWarning({ item }: { item: RawFeedItemWithSource }) {
  if (!item.possibleDuplicate) return null;
  return (
    <p className="flex items-start gap-2 rounded border border-warning-500/30 bg-warning-500/[0.06] p-2 text-xs text-warning-500">
      <Copy className="mt-[1px] size-3 shrink-0" aria-hidden />
      <span>
        Possible duplicate — {item.duplicateReason ?? 'similar item already collected'}.
        {item.duplicateOfId ? (
          <>
            {' '}
            <Link href={`/admin/inbox/${item.duplicateOfId}`} className="underline">
              Compare
            </Link>
          </>
        ) : null}
      </span>
    </p>
  );
}

export function RawFeedCard({ item }: { item: RawFeedItemWithSource }) {
  const excerpt = item.description ?? item.content;

  return (
    <article className="surface flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={item.source?.trustLevel === 'CRIMINAL_CLAIM' ? 'critical' : 'neutral'}>
          {item.source?.name ?? 'Unknown source'}
        </Badge>
        {item.countryCode ? <Badge tone="info">{item.countryCode}</Badge> : null}
        {item.status !== 'NEW' ? <Badge tone="accent">{item.status}</Badge> : null}
        <span className="numeric ml-auto text-xs text-mist-500">
          {formatRelative(item.discoveredAt)}
        </span>
      </div>

      {item.imageUrl ? (
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          className="aspect-[16/7] w-full rounded border border-white/10 object-cover"
        />
      ) : null}

      <div>
        <h3 className="text-[15px] leading-snug text-mist-100">
          <Link href={`/admin/inbox/${item.id}`} className="hover:text-accent-500">
            {item.title}
          </Link>
        </h3>
        {excerpt ? (
          <p className="mt-1.5 line-clamp-2 text-sm text-mist-400">{excerpt}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mist-500">
        <span className="font-mono">{item.domain ?? '—'}</span>
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="flex items-center gap-1 hover:text-accent-500"
        >
          Open source <ExternalLink className="size-3" aria-hidden />
        </a>
      </div>

      {item.matchedKeywords.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {item.matchedKeywords.slice(0, 6).map((keyword) => (
            <li key={keyword}>
              <Badge tone="accent">{keyword}</Badge>
            </li>
          ))}
        </ul>
      ) : null}

      <ScoreBreakdown item={item} />
      <DuplicateWarning item={item} />

      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
        <Link
          href={`/admin/inbox/${item.id}`}
          className="rounded bg-accent-500 px-2.5 py-1.5 text-xs font-semibold text-ink-950 hover:bg-accent-400"
        >
          Review
        </Link>
        <StatusButton id={item.id} status="IGNORED" label="Ignore" />
        <StatusButton id={item.id} status="IRRELEVANT" label="Not relevant" />
      </div>
    </article>
  );
}

function StatusButton({
  id,
  status,
  label,
}: {
  id: string;
  status: 'IGNORED' | 'IRRELEVANT';
  label: string;
}) {
  return (
    <form action={setRawItemStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button
        type="submit"
        className="rounded border border-white/10 px-2.5 py-1.5 text-xs text-mist-400 hover:border-white/25 hover:text-mist-100"
      >
        {label}
      </button>
    </form>
  );
}
