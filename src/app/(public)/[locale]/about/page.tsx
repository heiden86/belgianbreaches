import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/ui/primitives';
import { PageHeader, Prose } from '@/components/ui/prose';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.about.metaTitle,
    description: t.about.metaDescription,
    alternates: alternatesFor(locale, '/about'),
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const a = getDictionary(locale).about;

  return (
    <Container className="py-10">
      <PageHeader eyebrow={a.eyebrow} title={a.title} lede={a.lede} />

      <Prose>
        <h2>{a.whyHeading}</h2>
        <p>{a.whyBody}</p>

        <h2>{a.audienceHeading}</h2>
        <ul>
          <li>{a.audience1}</li>
          <li>{a.audience2}</li>
          <li>{a.audience3}</li>
          <li>{a.audience4}</li>
        </ul>

        <h2>{a.notHeading}</h2>
        <ul>
          <li>{a.not1}</li>
          <li>{a.not2}</li>
          <li>{a.not3}</li>
        </ul>

        <h2>{a.languagesHeading}</h2>
        <p>{a.languagesBody}</p>

        <h2>{a.statusHeading}</h2>
        <p>
          {a.statusBody} <Link href={localePath(locale, '/methodology')}>{a.statusLink}</Link>{' '}
          {a.statusAfter}
        </p>
      </Prose>
    </Container>
  );
}
