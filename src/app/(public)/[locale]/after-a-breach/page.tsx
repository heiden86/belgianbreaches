import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, ExternalLink, Phone } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, Container } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/prose';
import { RESPONSE_STEPS, VERIFIED_ON, translated } from '@/config/breach-response';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';

/**
 * The one page here that tells a reader to do something rather than describing
 * what happened. Two consequences shape it:
 *
 *  - the scope note comes first. Most records on this platform are claims, and
 *    someone arriving from an incident page has to be told plainly that a claim
 *    about an organisation is not evidence their own data moved. Sending
 *    people to block cards over an unverified listing would be its own harm.
 *  - the urgent steps are marked and ordered, because this is read by someone
 *    who is worried and skimming.
 */

export const revalidate = 86_400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.afterBreach.metaTitle,
    description: t.afterBreach.metaDescription,
    alternates: alternatesFor(locale, '/after-a-breach'),
  };
}

export default async function AfterBreachPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);

  return (
    <Container className="py-10">
      <PageHeader
        eyebrow={t.afterBreach.eyebrow}
        title={t.afterBreach.title}
        lede={t.afterBreach.lede}
      />

      <div
        className="mb-8 flex max-w-3xl gap-3 rounded border border-info-500/35 bg-info-500/[0.07] p-4"
        role="note"
      >
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-info-500" aria-hidden />
        <div>
          <p className="mb-1.5 text-sm font-medium text-mist-100">{t.afterBreach.scopeTitle}</p>
          <p className="text-sm leading-relaxed text-mist-300">{t.afterBreach.scopeBody}</p>
        </div>
      </div>

      <ol className="space-y-4">
        {RESPONSE_STEPS.map((step, index) => (
          <li key={step.id}>
            <Card className="p-5">
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <span className="numeric text-xs text-mist-600">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h2 className="text-[17px] font-medium text-mist-100">
                  {translated(step.title, locale)}
                </h2>
                {step.urgent ? (
                  <Badge tone="critical">{t.afterBreach.urgentLabel}</Badge>
                ) : null}
              </div>

              <p className="max-w-3xl text-sm leading-relaxed text-mist-400">
                {translated(step.body, locale)}
              </p>

              <ul className="mt-4 space-y-3 border-t border-white/[0.06] pt-4">
                {step.actions.map((action) => (
                  <li key={translated(action.label, 'en')}>
                    <ActionRow
                      href={action.href}
                      value={action.value}
                      label={translated(action.label, locale)}
                      note={action.note ? translated(action.note, locale) : null}
                    />
                  </li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ol>

      <Card className="mt-8 p-5">
        <p className="label-xs mb-2">{t.afterBreach.relatedTitle}</p>
        <p className="numeric text-xs text-mist-500">{t.afterBreach.verifiedOn(VERIFIED_ON)}</p>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-mist-500">
          {t.afterBreach.verifiedNote}
        </p>
        <Link
          href={localePath(locale, '/methodology')}
          className="mt-3 inline-block text-xs text-accent-500 hover:underline"
        >
          {t.afterBreach.readMethodology} →
        </Link>
      </Card>
    </Container>
  );
}

function ActionRow({
  href,
  value,
  label,
  note,
}: {
  href?: string;
  value?: string;
  label: string;
  note: string | null;
}) {
  const isPhone = href?.startsWith('tel:');

  const inner = (
    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="text-sm text-mist-200 group-hover:text-accent-500">{label}</span>
      {value ? (
        <span
          className={
            isPhone
              ? 'numeric text-base font-semibold tracking-wide text-accent-400'
              : 'numeric text-xs text-mist-400'
          }
        >
          {value}
        </span>
      ) : null}
      {isPhone ? (
        <Phone className="size-3 shrink-0 text-mist-500" aria-hidden />
      ) : href ? (
        <ExternalLink className="size-3 shrink-0 text-mist-500" aria-hidden />
      ) : null}
    </span>
  );

  return (
    <div>
      {href ? (
        <a
          href={href}
          // Phone links stay in place; everything else is an outbound link to
          // an authority and opens beside the page the reader is working from.
          {...(isPhone ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
          className="group block"
        >
          {inner}
        </a>
      ) : (
        inner
      )}
      {note ? <p className="mt-1 text-xs leading-relaxed text-mist-500">{note}</p> : null}
    </div>
  );
}
