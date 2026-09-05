import { notFound } from 'next/navigation';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { getDictionary, isLocale, LOCALES, LOCALE_TAGS } from '@/i18n';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // The middleware only ever routes here with a known prefix, so anything else
  // is a hand-typed URL and belongs in the 404 rather than silently rendered in
  // a language the visitor did not ask for.
  if (!isLocale(locale)) notFound();

  const t = getDictionary(locale);

  return (
    /**
     * `lang` sits here rather than on `<html>`: the root layout is above the
     * locale segment and cannot read it, and reaching for `headers()` there
     * would opt every page out of ISR. `lang` on a wrapper is valid HTML and
     * governs its whole subtree, so assistive technology and translation tools
     * read the page correctly. Search engines get the mapping from the hreflang
     * alternates each page declares. See README §17.
     */
    <div lang={LOCALE_TAGS[locale]}>
      <a href="#main" className="skip-link">
        {t.common.skipToContent}
      </a>
      <SiteHeader locale={locale} />
      <main id="main" className="relative z-10">
        {children}
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
