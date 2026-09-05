import type { Metadata } from 'next';
import Link from 'next/link';

import { ClaimSignalGrid } from '@/components/incidents/claim-confidence';
import { Card, Container } from '@/components/ui/primitives';
import { PageHeader, Prose } from '@/components/ui/prose';
import { SCORE_WEIGHTS } from '@/config/belgium-keywords';
import { CONFIDENCE_THRESHOLDS } from '@/config/claim-signals';
import { getDictionary, localePath, resolveLocale } from '@/i18n';
import { alternatesFor } from '@/i18n/metadata';
import {
  CONFIDENCE_DESCRIPTIONS,
  CONFIDENCE_LABELS,
  VERIFICATION_DESCRIPTIONS,
  VERIFICATION_LABELS,
} from '@/i18n/vocabulary';
import { CLAIM_CONFIDENCES, VERIFICATION_STATUSES } from '@/types';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  return {
    title: t.methodology.metaTitle,
    description: t.methodology.metaDescription,
    alternates: alternatesFor(locale, '/methodology'),
  };
}

export default async function MethodologyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const t = getDictionary(locale);
  const m = t.methodology;
  const href = (path: string) => localePath(locale, path);

  return (
    <Container className="py-10">
      <PageHeader eyebrow={m.eyebrow} title={m.title} lede={m.lede} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Prose>
          <h2>{m.whereFrom}</h2>
          <p>
            {m.whereFromP1} <Link href={href('/sources')}>{m.sourcesPage}</Link>.
          </p>
          <p>{m.whereFromP2}</p>

          <h2>{m.verificationHeading}</h2>
          <p>{m.verificationP1}</p>
          <ul>
            {VERIFICATION_STATUSES.map((status) => (
              <li key={status}>
                <strong>{VERIFICATION_LABELS[locale][status]}</strong> —{' '}
                {VERIFICATION_DESCRIPTIONS[locale][status]}
              </li>
            ))}
          </ul>
          <p>{m.verificationP2}</p>

          <h2 id="claim-confidence">{m.confidenceHeading}</h2>
          <p>{m.confidenceP1}</p>
          <p>{m.confidenceP2}</p>

          <ClaimSignalGrid locale={locale} />

          <p>{m.confidenceThresholds(CONFIDENCE_THRESHOLDS.HIGH, CONFIDENCE_THRESHOLDS.MEDIUM)}</p>
          <ul>
            {CLAIM_CONFIDENCES.map((level) => (
              <li key={level}>
                <strong>{CONFIDENCE_LABELS[locale][level]}</strong> —{' '}
                {CONFIDENCE_DESCRIPTIONS[locale][level]}
              </li>
            ))}
          </ul>
          <p>{m.confidenceP3}</p>

          <h2 id="raw-claims">{m.rawClaimsHeading}</h2>
          <p>
            {m.rawClaimsP1}{' '}
            <Link href={href('/claims')}>{t.claims.title}</Link>.
          </p>
          <p>{m.rawClaimsP2}</p>

          <h2>{m.scoringHeading}</h2>
          <p>{m.scoringP1}</p>
          <ul>
            <li>
              {m.scoreCountryCode}: +{SCORE_WEIGHTS.countryCode}
            </li>
            <li>
              {m.scoreBelgianDomain}: +{SCORE_WEIGHTS.belgianDomain}
            </li>
            <li>
              {m.scoreCityInTitle}: +{SCORE_WEIGHTS.cityInTitle}
            </li>
            <li>
              {m.scoreCountryInTitle}: +{SCORE_WEIGHTS.countryInTitle}
            </li>
            <li>
              {m.scoreKnownOrganisation}: +{SCORE_WEIGHTS.knownOrganisation}
            </li>
            <li>
              {m.scoreCountryInBody}: +{SCORE_WEIGHTS.countryInBody}
            </li>
            <li>
              {m.scoreForeignContext}: {SCORE_WEIGHTS.foreignContext}
            </li>
          </ul>
          <p>{m.scoringP2}</p>

          <h2>{m.dedupeHeading}</h2>
          <p>{m.dedupeP1}</p>

          <h2>{m.limitsHeading}</h2>
          <ul>
            <li>{m.limit1}</li>
            <li>{m.limit2}</li>
            <li>{m.limit3}</li>
            <li>{m.limit4}</li>
            <li>{m.limit5}</li>
          </ul>

          <h2>{m.notDoHeading}</h2>
          <ul>
            <li>{m.notDo1}</li>
            <li>{m.notDo2}</li>
            <li>{m.notDo3}</li>
            <li>{m.notDo4}</li>
          </ul>

          <h2>{m.correctionsHeading}</h2>
          <p>
            {m.correctionsP1} <Link href={href('/report-error')}>{m.reportErrorLink}</Link>
            {m.correctionsP2}
          </p>
        </Prose>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="label-xs mb-3">{m.pipeline}</p>
            <ol className="space-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-mist-400">
              {m.pipelineSteps.map((step, index) => (
                <li key={step} className="flex items-center gap-2">
                  <span className="numeric w-4 text-mist-600">{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-4">
            <p className="label-xs mb-2">{m.reportErrorAside}</p>
            <p className="text-sm text-mist-400">{m.reportErrorAsideBody}</p>
            <Link
              href={href('/report-error')}
              className="mt-3 inline-block text-xs text-accent-500 hover:underline"
            >
              {m.openTheForm} →
            </Link>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
