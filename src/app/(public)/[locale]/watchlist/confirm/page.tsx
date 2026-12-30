import type { Metadata } from 'next';
import Link from 'next/link';

import { Card, Container } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/prose';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { NOT_INDEXED } from '@/i18n/metadata';
import { confirmSubscription } from '@/lib/db/queries/subscriptions';
import { siteUrl } from '@/lib/site-url';

/**
 * Double opt-in lands here.
 *
 * Dynamic and never indexed: the URL carries a single-use capability, and a
 * crawler following it from a leaked mailbox would burn the token — and worse,
 * confirm a subscription nobody asked to confirm.
 */
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  return { title: getDictionary(locale).watchlist.confirmTitle, robots: NOT_INDEXED };
}

const SITE_URL = siteUrl();

export default async function ConfirmPage({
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

  const result = token ? await confirmSubscription(token) : { ok: false };

  if (!result.ok) {
    return (
      <Container className="py-10">
        <PageHeader
          eyebrow={t.eyebrow}
          title={t.confirmInvalidTitle}
          lede={t.confirmInvalidBody}
        />
        <Link href={localePath(locale, '/watchlist')} className="text-sm text-accent-500 hover:underline">
          {t.backToSubscribe} →
        </Link>
      </Container>
    );
  }

  const unsubscribeUrl = `${SITE_URL}${localePath(locale, '/watchlist/unsubscribe')}?t=${result.unsubscribeToken}`;

  return (
    <Container className="py-10">
      <PageHeader eyebrow={t.eyebrow} title={t.confirmTitle} lede={t.confirmBody} />
      <Card className="max-w-2xl p-4">
        <p className="label-xs mb-2">{t.keepThisLink}</p>
        <p className="break-all font-mono text-xs text-mist-400">{unsubscribeUrl}</p>
      </Card>
    </Container>
  );
}
