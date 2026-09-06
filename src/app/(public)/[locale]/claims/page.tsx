import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, ArrowUpRight, EyeOff } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Pagination } from '@/components/ui/pagination';
import { Card, Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { getDictionary, localePath, resolveLocale, type Locale } from '@/i18n';
import { alternatesFor, NOT_INDEXED } from '@/i18n/metadata';
import {
  countUnreviewedClaims,
  listReviewedClaims,
  listUnreviewedClaims,
  type PublicClaim,
} from '@/lib/db/queries/claims';
import { formatDateShort } from '@/lib/utils/dates';
import type { RawSearchParams } from '@/lib/utils/search-params';

/**
 * The raw claims stream.
 *
 * Everything on this page is a criminal group's own assertion about a named
 * organisation. Three things follow from that and are load-bearing rather than
 * decorative:
 *
 *  - the warning comes *before* the list, not as a footnote under it;
 *  - the page is not indexed (see NOT_INDEXED), because an organisation should
 *    not become findable through a claim nobody has checked;
 *  - no entry carries an outbound link, and no leak-site address exists in the
 *    database to leak in the first place.
 */

// Claims arrive on the collection schedule and the whole point of the page is
// that it shows the queue as it stands, so it is never served from a snapshot.
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.claims.metaTitle,
    description: t.claims.metaDescription,
    alternates: alternatesFor(locale, '/claims'),
    robots: NOT_INDEXED,
  };
}

export default async function ClaimsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const query = await searchParams;
  const rawPage = Array.isArray(query.page) ? query.page[0] : query.page;
  const requestedPage = Math.max(1, Number(rawPage) || 1);
  const perPage = 50;

  const [total, reviewed] = await Promise.all([countUnreviewedClaims(), listReviewedClaims(6)]);
  const pageCount = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(requestedPage, pageCount);
  const claims = await listUnreviewedClaims(perPage, (page - 1) * perPage);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.claims.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{t.claims.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist-400">{t.claims.lede}</p>
      </header>

      <div
        className="mb-6 flex gap-3 rounded border border-warning-500/35 bg-warning-500/[0.07] p-4"
        role="note"
      >
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning-500" aria-hidden />
        <div>
          <p className="mb-1.5 text-sm font-medium text-mist-100">{t.claims.warningTitle}</p>
          <p className="max-w-3xl text-sm leading-relaxed text-mist-300">{t.claims.warningBody}</p>
        </div>
      </div>

      <div className="mb-6 grid gap-3 lg:grid-cols-2">
        <Card className="p-4">
          <p className="label-xs mb-2">{t.claims.whyPublished}</p>
          <p className="text-sm leading-relaxed text-mist-400">{t.claims.whyPublishedBody}</p>
        </Card>
        <Card className="p-4">
          <p className="label-xs mb-2 flex items-center gap-1.5">
            <EyeOff className="size-3 text-mist-500" aria-hidden />
            {t.claims.reviewState}
          </p>
          <p className="text-sm leading-relaxed text-mist-400">{t.claims.notIndexed}</p>
          <p className="mt-2 text-sm leading-relaxed text-mist-500">{t.claims.noLeakLinks}</p>
        </Card>
      </div>

      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
        <p className="numeric text-sm text-mist-400">{t.claims.totalOnRecord(total)}</p>
        <Link
          href={localePath(locale, '/methodology#claim-confidence')}
          className="text-xs text-accent-500 hover:underline"
        >
          {t.confidence.howScored} →
        </Link>
      </div>

      {claims.length === 0 ? (
        <EmptyState title={t.claims.emptyTitle} description={t.claims.emptyDescription} />
      ) : (
        <ul className="space-y-2">
          {claims.map((claim) => (
            <li key={claim.id}>
              <ClaimRow claim={claim} locale={locale} />
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={page}
        pageCount={pageCount}
        total={total}
        params={query}
        basePath={localePath(locale, '/claims')}
        locale={locale}
      />

      <p className="mt-4 text-xs leading-relaxed text-mist-500">{t.claims.scoreExplainer}</p>

      {reviewed.length > 0 ? (
        <section className="mt-10">
          <p className="label-xs mb-3">{t.claims.promoted}</p>
          <ul className="space-y-2">
            {reviewed.map((claim) => (
              <li key={claim.id}>
                <Card className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-mist-200">
                      {claim.victim ?? claim.title}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-mist-500">
                      {claim.group ? (
                        <span>
                          {t.claims.claimedBy} {claim.group}
                        </span>
                      ) : null}
                      <span className="numeric">
                        {formatDateShort(claim.publishedAt ?? claim.discoveredAt, locale)}
                      </span>
                    </p>
                  </div>
                  {claim.incidentSlug ? (
                    <Link
                      href={localePath(locale, `/incidents/${claim.incidentSlug}`)}
                      className="flex shrink-0 items-center gap-1 text-xs text-accent-500 hover:underline"
                    >
                      {t.claims.openIncident}
                      <ArrowUpRight className="size-3" aria-hidden />
                    </Link>
                  ) : null}
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Container>
  );
}

function ClaimRow({ claim, locale }: { claim: PublicClaim; locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <p className="text-[15px] leading-snug text-mist-100">{claim.victim ?? claim.title}</p>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mist-500">
          <span className="numeric">
            {t.claims.collectedOn}{' '}
            {formatDateShort(claim.publishedAt ?? claim.discoveredAt, locale)}
          </span>
          {claim.sector ? <span>{claim.sector}</span> : null}
          <span>
            {t.claims.sourceLabel} {claim.sourceName ?? t.common.unknownSource}
          </span>
          <span className="numeric">
            {t.claims.belgiumScore} {claim.belgiumScore}
          </span>
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {claim.group ? (
          <Badge tone="critical">
            {t.claims.claimedBy} {claim.group}
          </Badge>
        ) : null}
        <Badge tone="neutral">
          {claim.status === 'REVIEWING' ? t.claims.underReview : t.claims.awaitingReview}
        </Badge>
      </div>
    </Card>
  );
}
