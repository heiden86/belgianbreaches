import type { Metadata } from 'next';
import Link from 'next/link';

import { OrganizationLogo } from '@/components/ui/media';
import { Card, Container } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import { listOrganizations } from '@/lib/db/queries/entities';
import { formatDateShort } from '@/lib/utils/dates';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.organisations.metaTitle,
    description: t.organisations.metaDescription,
    alternates: alternatesFor(locale, '/organisations'),
  };
}

export default async function OrganisationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const organisations = (await listOrganizations()).filter((org) => org.incidentCount > 0);

  return (
    <Container className="py-10">
      <header className="mb-6">
        <p className="label-xs mb-2">{t.organisations.eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-mist-100">
          {t.organisations.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">{t.organisations.lede}</p>
      </header>

      {organisations.length === 0 ? (
        <EmptyState title={t.organisations.emptyTitle} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {organisations.map((org) => (
            <Card key={org.id} className="relative p-4 transition-colors hover:border-white/[0.16]">
              <div className="flex items-start gap-3">
                <OrganizationLogo name={org.name} logoUrl={org.logoUrl} size={40} />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[15px] font-medium text-mist-100">
                    <Link
                      href={localePath(locale, `/organisations/${org.slug}`)}
                      className="after:absolute after:inset-0"
                    >
                      {org.name}
                    </Link>
                  </h2>
                  <p className="mt-1 truncate text-xs text-mist-500">
                    {[org.sector, org.city].filter(Boolean).join(' — ') || t.common.belgium}
                  </p>
                </div>
              </div>
              <dl className="mt-4 flex items-end justify-between">
                <div>
                  <dt className="label-xs">{t.organisations.incidents}</dt>
                  <dd className="numeric text-xl text-mist-100">{org.incidentCount}</dd>
                </div>
                <div className="text-right">
                  <dt className="label-xs">{t.organisations.lastRecord}</dt>
                  <dd className="numeric text-xs text-mist-400">
                    {formatDateShort(org.lastIncidentAt, locale)}
                  </dd>
                </div>
              </dl>
            </Card>
          ))}
        </div>
      )}
    </Container>
  );
}
