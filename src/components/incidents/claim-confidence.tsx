import { Minus, Plus } from 'lucide-react';
import Link from 'next/link';

import { Badge, type BadgeTone } from '@/components/ui/badge';
import { CLAIM_SIGNALS, knownSignals, scoreClaimSignals } from '@/config/claim-signals';
import { cn } from '@/lib/utils/cn';
import { DEFAULT_LOCALE, getDictionary, localePath, type Locale } from '@/i18n';
import { CONFIDENCE_DESCRIPTIONS, CONFIDENCE_LABELS } from '@/i18n/vocabulary';
import type { ClaimConfidence } from '@/types';

/**
 * The confidence rating and, more importantly, the reasons behind it.
 *
 * A badge on its own would be exactly the thing this platform criticises other
 * aggregators for: a verdict with no working shown. `ClaimConfidenceBreakdown`
 * is therefore the primary component, and the badge is only a pointer to it.
 */

function signalLabel(
  signal: { labelEn: string; labelFr: string; labelNl: string },
  locale: Locale,
): string {
  if (locale === 'fr') return signal.labelFr;
  if (locale === 'nl') return signal.labelNl;
  return signal.labelEn;
}

function signalCriterion(
  signal: { criterionEn: string; criterionFr: string; criterionNl: string },
  locale: Locale,
): string {
  if (locale === 'fr') return signal.criterionFr;
  if (locale === 'nl') return signal.criterionNl;
  return signal.criterionEn;
}

const CONFIDENCE_TONES: Record<ClaimConfidence, BadgeTone> = {
  HIGH: 'info',
  MEDIUM: 'neutral',
  LOW: 'neutral',
};

export function ClaimConfidenceBadge({
  confidence,
  locale = DEFAULT_LOCALE,
  className,
}: {
  confidence: ClaimConfidence | null;
  locale?: Locale;
  className?: string;
}) {
  if (!confidence) return null;
  return (
    <Badge
      tone={CONFIDENCE_TONES[confidence]}
      className={className}
      title={CONFIDENCE_DESCRIPTIONS[locale][confidence]}
    >
      {CONFIDENCE_LABELS[locale][confidence]}
    </Badge>
  );
}

/**
 * The full grid as applied to one incident: every signal an editor recorded,
 * its direction, its published weight, and the net score they add up to.
 */
export function ClaimConfidenceBreakdown({
  confidence,
  signals,
  locale = DEFAULT_LOCALE,
  className,
}: {
  confidence: ClaimConfidence | null;
  signals: string[];
  locale?: Locale;
  className?: string;
}) {
  const recorded = knownSignals(signals);
  const t = getDictionary(locale);

  if (recorded.length === 0) {
    return (
      <div className={className}>
        <p className="label-xs mb-2">{t.confidence.heading}</p>
        <p className="text-sm leading-relaxed text-mist-400">{t.confidence.notAssessedBody}</p>
        <MethodologyLink locale={locale} />
      </div>
    );
  }

  const score = scoreClaimSignals(signals);
  const supports = recorded.filter((signal) => signal.direction === 'SUPPORTS');
  const undermines = recorded.filter((signal) => signal.direction === 'UNDERMINES');

  return (
    <div className={className}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="label-xs">{t.confidence.heading}</p>
        <ClaimConfidenceBadge confidence={confidence} locale={locale} />
      </div>

      {confidence ? (
        <p className="mb-3 text-sm leading-relaxed text-mist-400">
          {CONFIDENCE_DESCRIPTIONS[locale][confidence]}
        </p>
      ) : null}

      <ul className="space-y-1.5">
        {[...supports, ...undermines].map((signal) => (
          <li key={signal.slug} className="flex items-start gap-2 text-[13px] leading-snug">
            {signal.direction === 'SUPPORTS' ? (
              <Plus className="mt-[3px] size-3 shrink-0 text-success-500" aria-hidden />
            ) : (
              <Minus className="mt-[3px] size-3 shrink-0 text-critical-500" aria-hidden />
            )}
            <span className="text-mist-300">{signalLabel(signal, locale)}</span>
            <span
              className={cn(
                'numeric ml-auto shrink-0 text-xs',
                signal.direction === 'SUPPORTS' ? 'text-success-500' : 'text-critical-500',
              )}
            >
              {signal.direction === 'SUPPORTS' ? '+' : '−'}
              {signal.weight}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-3 border-t border-white/[0.06] pt-2.5 text-xs text-mist-500">
        {t.confidence.netScore(score > 0 ? `+${score}` : String(score), recorded.length)}{' '}
        {t.confidence.weightsPublished}
      </p>
      <MethodologyLink locale={locale} />
    </div>
  );
}

function MethodologyLink({ locale }: { locale: Locale }) {
  return (
    <Link
      href={localePath(locale, '/methodology#claim-confidence')}
      className="mt-3 inline-block text-xs text-accent-500 hover:underline"
    >
      {getDictionary(locale).confidence.howScored} →
    </Link>
  );
}

/**
 * The whole grid, unapplied — rendered on /methodology so a reader can see the
 * criteria before meeting a rating that used them.
 *
 * Built from `dl` rather than `ul` on purpose: each entry is a term and its
 * definition, and it keeps the block out of the list styling that /methodology
 * applies to its editorial prose.
 */
export function ClaimSignalGrid({ locale = DEFAULT_LOCALE }: { locale?: Locale }) {
  const t = getDictionary(locale);
  return (
    <div className="space-y-6">
      {(['SUPPORTS', 'UNDERMINES'] as const).map((direction) => (
        <div key={direction}>
          <p className="label-xs mb-3">
            {direction === 'SUPPORTS'
              ? t.confidence.supportsHeading
              : t.confidence.underminesHeading}
          </p>
          <dl className="space-y-3">
            {CLAIM_SIGNALS.filter((signal) => signal.direction === direction).map((signal) => (
              <div key={signal.slug} className="border-l border-white/[0.08] pl-4">
                <dt className="flex items-baseline gap-2 text-sm text-mist-200">
                  <span
                    className={cn(
                      'numeric shrink-0 text-xs',
                      direction === 'SUPPORTS' ? 'text-success-500' : 'text-critical-500',
                    )}
                  >
                    {direction === 'SUPPORTS' ? '+' : '−'}
                    {signal.weight}
                  </span>
                  <span>{signalLabel(signal, locale)}</span>
                </dt>
                <dd className="mt-1 text-[13px] leading-relaxed text-mist-500">
                  {signalCriterion(signal, locale)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
