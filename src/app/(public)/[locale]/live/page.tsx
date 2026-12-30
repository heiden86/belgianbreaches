import type { Metadata } from 'next';

import { LiveConsole } from '@/components/dashboard/live-console';
import { Container } from '@/components/ui/primitives';
import { buildLivePayload } from '@/lib/live/payload';
import { getDictionary, resolveLocale } from '@/i18n';
import { alternatesFor, NOT_INDEXED } from '@/i18n/metadata';

/**
 * The collection console, on its own page.
 *
 * It was the homepage for a while, for a good reason: the site claimed to be
 * live while nothing had been collected for three and a half months, and
 * putting the pipeline's own state in front of every visitor made that
 * impossible to hide again.
 *
 * It is no longer the homepage for an equally good reason. What this page shows
 * is a queue of raw, unreviewed items in arrival order, which is an operator's
 * view: on a slow news day the top of it is whichever awareness feed posted
 * last, and a reader looking for Belgian breaches met six articles about
 * recycling an old laptop. The console still matters — it is how anyone checks
 * the collectors are alive — so it keeps a page and a link in the header, and
 * the homepage carries a strip pointing here.
 *
 * Rendered per request from the same payload that serves `/api/live`, so what
 * the server paints and what the first poll replaces it with agree.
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
    title: t.live.title,
    description: t.live.lede,
    alternates: alternatesFor(locale, '/live'),
    // Raw collection, most of it unreviewed criminal claims. Indexing it would
    // put unverified listings into search results under this site's name, which
    // is the opposite of what the record pages are for. The shared constant
    // rather than an inline literal: two spellings of one rule is how the
    // robots.txt check came to miss this page.
    robots: NOT_INDEXED,
    /**
     * Share previews describe the page, never what is on it.
     *
     * Paste this address into a chat and the unfurler fetches the HTML and
     * renders a card from these tags. Nothing currently puts an item into
     * them -- they fall back to the page's own title and lede -- which is the
     * reason to pin them rather than to leave them inherited: a card is the one
     * place an accusation would appear stripped of every caveat the page
     * carries, and the next person to touch this metadata should have to
     * decide that on purpose.
     *
     * `summary` rather than the site-wide `summary_large_image`: no image is
     * set here, and a large empty card invites filling it with the listing.
     */
    openGraph: {
      type: 'website',
      siteName: 'BelgianBreaches',
      title: t.live.title,
      description: t.live.lede,
      images: [],
    },
    twitter: { card: 'summary', title: t.live.title, description: t.live.lede },
  };
}

export default async function LivePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const live = await buildLivePayload();

  return (
    <Container className="space-y-8 py-8 sm:py-10">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100 sm:text-4xl">
          {t.live.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-mist-400">{t.live.lede}</p>
      </header>

      <LiveConsole initial={live} locale={locale} />
    </Container>
  );
}
