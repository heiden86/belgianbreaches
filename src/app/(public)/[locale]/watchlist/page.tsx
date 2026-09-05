import type { Metadata } from 'next';

import { Card, Container } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/prose';
import { getDictionary, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { createMailer } from '@/lib/mail/mailer';

import { SubscribeForm } from './subscribe-form';

/**
 * Subscriptions are consent, and consent has to be given knowingly. The privacy
 * panel therefore sits beside the form rather than behind a link: what happens
 * to the address should be readable before it is typed, not after.
 */
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.watchlist.metaTitle,
    description: t.watchlist.metaDescription,
    alternates: alternatesFor(locale, '/watchlist'),
  };
}

export default async function WatchlistPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale).watchlist;
  const mailer = createMailer(process.env as Record<string, string | undefined>);

  return (
    <Container className="py-10">
      <PageHeader eyebrow={t.eyebrow} title={t.title} lede={t.lede} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,640px)_320px]">
        <Card className="p-5">
          <SubscribeForm locale={locale} mailerConfigured={mailer.configured} />
        </Card>

        <aside>
          <Card className="p-4">
            <p className="label-xs mb-2">{t.privacyHeading}</p>
            <p className="text-sm leading-relaxed text-mist-400">{t.privacyBody}</p>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
