import { Minus, Plus } from 'lucide-react';
import Link from 'next/link';

import { Badge, type BadgeTone } from '@/components/ui/badge';
import { CLAIM_SIGNALS, knownSignals, scoreClaimSignals } from '@/config/claim-signals';
import { cn } from '@/lib/utils/cn';
import {
  CLAIM_CONFIDENCE_DESCRIPTIONS,
  CLAIM_CONFIDENCE_LABELS,
  type ClaimConfidence,
} from '@/types';

/**
 * The confidence rating and, more importantly, the reasons behind it.
 *
 * A badge on its own would be exactly the thing this platform criticises other
 * aggregators for: a verdict with no working shown. `ClaimConfidenceBreakdown`
 * is therefore the primary component, and the badge is only a pointer to it.
 */

const CONFIDENCE_TONES: Record<ClaimConfidence, BadgeTone> = {
  HIGH: 'info',
  MEDIUM: 'neutral',
  LOW: 'neutral',
};

export function ClaimConfidenceBadge({
  confidence,
  className,
}: {
  confidence: ClaimConfidence | null;
  className?: string;
}) {
  if (!confidence) return null;
  return (
    <Badge
      tone={CONFIDENCE_TONES[confidence]}
      className={className}
      title={CLAIM_CONFIDENCE_DESCRIPTIONS[confidence]}
    >
      {CLAIM_CONFIDENCE_LABELS[confidence]}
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
  className,
}: {
  confidence: ClaimConfidence | null;
  signals: string[];
  className?: string;
}) {
  const recorded = knownSignals(signals);

  if (recorded.length === 0) {
    return (
      <div className={className}>
        <p className="label-xs mb-2">Claim confidence</p>
        <p className="text-sm leading-relaxed text-mist-400">
          Not assessed. No editor has yet worked through the signal grid for this claim — which is
          a different statement from judging it weak.
        </p>
        <MethodologyLink />
      </div>
    );
  }

  const score = scoreClaimSignals(signals);
  const supports = recorded.filter((signal) => signal.direction === 'SUPPORTS');
  const undermines = recorded.filter((signal) => signal.direction === 'UNDERMINES');

  return (
    <div className={className}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="label-xs">Claim confidence</p>
        <ClaimConfidenceBadge confidence={confidence} />
      </div>

      {confidence ? (
        <p className="mb-3 text-sm leading-relaxed text-mist-400">
          {CLAIM_CONFIDENCE_DESCRIPTIONS[confidence]}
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
            <span className="text-mist-300">{signal.labelEn}</span>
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
        Net score <span className="numeric text-mist-300">{score > 0 ? `+${score}` : score}</span>{' '}
        over {recorded.length} recorded {recorded.length === 1 ? 'signal' : 'signals'}. The weights
        are fixed and published, so this rating can be checked — and argued with.
      </p>
      <MethodologyLink />
    </div>
  );
}

function MethodologyLink() {
  return (
    <Link
      href="/methodology#claim-confidence"
      className="mt-3 inline-block text-xs text-accent-500 hover:underline"
    >
      How this is scored →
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
export function ClaimSignalGrid() {
  return (
    <div className="space-y-6">
      {(['SUPPORTS', 'UNDERMINES'] as const).map((direction) => (
        <div key={direction}>
          <p className="label-xs mb-3">
            {direction === 'SUPPORTS' ? 'Signals that support a claim' : 'Signals that undermine it'}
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
                  <span>
                    {signal.labelEn} <span className="text-mist-500">/ {signal.labelFr}</span>
                  </span>
                </dt>
                <dd className="mt-1 text-[13px] leading-relaxed text-mist-500">
                  {signal.criterionEn}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
