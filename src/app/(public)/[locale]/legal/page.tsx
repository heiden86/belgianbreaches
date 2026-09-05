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
    title: t.legal.metaTitle,
    description: t.legal.metaDescription,
    alternates: alternatesFor(locale, '/legal'),
  };
}

export default async function LegalPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const l = getDictionary(locale).legal;

  return (
    <Container className="py-10">
      <PageHeader eyebrow={l.eyebrow} title={l.title} lede={l.lede} />

      <Prose>
        <h2>{l.publisherHeading}</h2>
        <p>{l.publisherBody}</p>

        <h2>{l.policyHeading}</h2>
        <p>{l.policyIntro}</p>
        <ul>
          <li>{l.policy1}</li>
          <li>{l.policy2}</li>
          <li>{l.policy3}</li>
          <li>{l.policy4}</li>
        </ul>

        <h2>{l.claimsHeading}</h2>
        <p>{l.claimsBody}</p>

        <h2>{l.personalDataHeading}</h2>
        <p>{l.personalDataBody}</p>

        <h2>{l.liabilityHeading}</h2>
        <p>{l.liabilityBody}</p>

        <h2>{l.takedownHeading}</h2>
        <p>
          {l.takedownBefore}{' '}
          <Link href={localePath(locale, '/report-error')}>{l.takedownLink}</Link>{' '}
          {l.takedownAfter}
        </p>

        <h2>{l.thirdPartyHeading}</h2>
        <p>{l.thirdPartyBody}</p>
      </Prose>
    </Container>
  );
}
