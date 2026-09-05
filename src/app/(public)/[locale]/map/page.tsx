import type { Metadata } from 'next';

import { BelgiumMap } from '@/components/map/belgium-map';
import { Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { getDictionary, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { getMapPoints } from '@/lib/db/queries/stats';
import { getFacets } from '@/lib/db/queries/search';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.map.metaTitle,
    description: t.map.metaDescription,
    alternates: alternatesFor(locale, '/map'),
  };
}

export default async function MapPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const [points, facets] = await Promise.all([getMapPoints(), getFacets()]);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.map.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">{t.map.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">{t.map.lede}</p>
      </header>

      {points.length === 0 ? (
        <EmptyState title={t.map.emptyTitle} description={t.map.emptyDescription} />
      ) : (
        <BelgiumMap points={points} sectors={facets.sectors} locale={locale} />
      )}
    </Container>
  );
}
