import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';

import { Card, Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { countAdvisories, listAdvisories } from '@/lib/db/queries/advisories';
import { formatDateShort } from '@/lib/utils/dates';
import { getDictionary, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';

/**
 * Advice and official notices, out of the incident register and into their own
 * room.
 *
 * The homepage used to open with these. CCB News, CCB Advisories and Safeonweb
 * are official and reliable and publish almost nothing this site records, so a
 * feed in arrival order put an awareness campaign above a ransomware listing.
 * That is the whole reason this page exists.
 *
 * It is not a dumping ground. A patch warning for an actively exploited
 * Fortinet flaw is more use to a Belgian administrator than most individual
 * records here, so the items keep their summaries and link out to the source
 * that issued them. What they do not get is a record page: these are other
 * people's notices, not our findings, and rehosting them would blur a line
 * this site is built on.
 *
 * Dynamic, like /claims and /incidents and for their reason rather than for
 * traffic. The rows are gated on editorial state, and a cached page serves
 * whatever was true when it was built: an item an editor pulled would stay up
 * for the rest of the window. An hour is not long unless it is the hour after
 * someone asked to stop being named.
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
    title: t.advisories.title,
    description: t.advisories.lede,
    alternates: alternatesFor(locale, '/advisories'),
  };
}

export default async function AdvisoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const [items, total] = await Promise.all([listAdvisories(60), countAdvisories()]);

  return (
    <Container className="space-y-8 py-8 sm:py-10">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100 sm:text-4xl">
          {t.advisories.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-mist-400">{t.advisories.lede}</p>
        {total > 0 ? (
          <p className="mt-2 text-sm text-mist-500">{t.advisories.count(total)}</p>
        ) : null}
      </header>

      {items.length === 0 ? (
        <EmptyState title={t.advisories.empty} description={t.advisories.emptyBody} />
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              {/*
                Links out, and says so. These notices belong to the CCB and
                Safeonweb; this site indexes them, it does not republish them.
              */}
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg border border-white/10 p-4 transition-colors duration-200 hover:border-accent-500/40"
              >
                <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mist-500">
                  <span className="font-medium text-mist-300">{item.sourceName}</span>
                  <span aria-hidden>·</span>
                  <time dateTime={(item.publishedAt ?? item.discoveredAt).toISOString()}>
                    {formatDateShort(item.publishedAt ?? item.discoveredAt, locale)}
                  </time>
                </div>
                <p className="text-sm font-medium leading-snug text-mist-100">{item.title}</p>
                {item.summary ? (
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-mist-400">
                    {item.summary}
                  </p>
                ) : null}
                <span className="mt-2 inline-flex items-center gap-1 text-xs text-mist-500">
                  {t.advisories.readAtSource} <ArrowUpRight className="size-3" aria-hidden />
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <Card className="p-6">
        <p className="mb-2 text-sm font-semibold text-mist-100">{t.advisories.whySeparate}</p>
        <p className="max-w-3xl text-sm leading-relaxed text-mist-400">
          {t.advisories.whySeparateBody}
        </p>
      </Card>
    </Container>
  );
}
