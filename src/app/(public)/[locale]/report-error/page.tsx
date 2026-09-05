import type { Metadata } from 'next';

import { Card, Container } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/prose';
import { getDictionary, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';

import { ReportForm } from './report-form';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.reportError.metaTitle,
    description: t.reportError.metaDescription,
    alternates: alternatesFor(locale, '/report-error'),
  };
}

export default async function ReportErrorPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale).reportError;
  const query = await searchParams;
  const raw = query.incident;
  const incidentSlug = (Array.isArray(raw) ? raw[0] : raw) ?? '';

  return (
    <Container className="py-10">
      <PageHeader eyebrow={t.eyebrow} title={t.title} lede={t.lede} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,560px)_320px]">
        <Card className="p-5">
          <ReportForm incidentSlug={incidentSlug.slice(0, 200)} locale={locale} />
        </Card>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="label-xs mb-2">{t.whatNext}</p>
            <ol className="space-y-2 text-sm text-mist-400">
              <li>1. {t.step1}</li>
              <li>2. {t.step2}</li>
              <li>
                3. {t.step3before} <span className="text-intel-500">{t.step3disputed}</span>{' '}
                {t.step3after}
              </li>
              <li>4. {t.step4}</li>
            </ol>
          </Card>

          <Card className="p-4">
            <p className="text-xs leading-relaxed text-mist-500">{t.representingNote}</p>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
