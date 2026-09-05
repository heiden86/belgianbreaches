import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/prose';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { NOT_INDEXED } from '@/i18n/metadata';
import { unsubscribe } from '@/lib/db/queries/subscriptions';

/**
 * One click, no login, no confirmation step.
 *
 * Making someone sign in to stop receiving mail they never has to prove they
 * asked for is a dark pattern, and RFC 8058 one-click unsubscribe requires the
 * link in the header to work on its own. The token is an HMAC, so acting on GET
 * is safe here in the way it would not be for a destructive action: the worst a
 * prefetcher can do is stop a mail the reader was about to stop anyway.
 */
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  return { title: getDictionary(locale).watchlist.unsubscribeTitle, robots: NOT_INDEXED };
}

export default async function UnsubscribePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale).watchlist;
  const query = await searchParams;
  const raw = query.t;
  const token = (Array.isArray(raw) ? raw[0] : raw) ?? '';

  const result = token ? await unsubscribe(token) : { ok: false };

  return (
    <Container className="py-10">
      <PageHeader
        eyebrow={t.eyebrow}
        title={result.ok ? t.unsubscribeTitle : t.unsubscribeInvalidTitle}
        lede={result.ok ? t.unsubscribeBody : t.unsubscribeInvalidBody}
      />
      <Link href={localePath(locale, '/watchlist')} className="text-sm text-accent-500 hover:underline">
        {t.backToSubscribe} →
      </Link>
    </Container>
  );
}
