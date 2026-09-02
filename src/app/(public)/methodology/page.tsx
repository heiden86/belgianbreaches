import type { Metadata } from 'next';
import Link from 'next/link';

import { Card, Container } from '@/components/ui/primitives';
import { PageHeader, Prose } from '@/components/ui/prose';
import { SCORE_WEIGHTS } from '@/config/belgium-keywords';
import { VERIFICATION_STATUSES, VERIFICATION_STATUS_DESCRIPTIONS, VERIFICATION_STATUS_LABELS, VERIFICATION_STATUS_LABELS_FR } from '@/types';

export const metadata: Metadata = {
  title: 'Methodology',
  description:
    'How BelgianBreaches collects, scores, deduplicates and verifies information, and how corrections are handled.',
  alternates: { canonical: '/methodology' },
};

export default function MethodologyPage() {
  return (
    <Container className="py-10">
      <PageHeader
        eyebrow="Transparency"
        title="Methodology"
        lede="How information reaches this platform, how it is qualified, and what the platform deliberately does not do."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Prose>
          <h2>Where the information comes from</h2>
          <p>
            BelgianBreaches collects from public feeds only. Four families of source are used in this
            version: the official news feed of the Centre for Cybersecurity Belgium, its technical
            advisories feed, the Safeonweb public awareness feed, and an aggregator of ransomware
            leak-site claims. Specialised and general press feeds can be added at any time from the
            administration. The full live list is on the{' '}
            <Link href="/sources">sources page</Link>.
          </p>
          <p>
            No artificial intelligence is involved. Collection, filtering, scoring and duplicate
            detection are deterministic rule engines: the same input always produces the same
            output, and every decision can be explained.
          </p>

          <h2>Verification status</h2>
          <p>
            The distinction between a claim and a confirmed incident is the backbone of this
            platform. A ransomware group publishing a victim name is a <strong>claim</strong>, not
            evidence. Every record carries one of five states:
          </p>
          <ul>
            {VERIFICATION_STATUSES.map((status) => (
              <li key={status}>
                <strong>
                  {VERIFICATION_STATUS_LABELS[status]} / {VERIFICATION_STATUS_LABELS_FR[status]}
                </strong>{' '}
                — {VERIFICATION_STATUS_DESCRIPTIONS[status]}
              </li>
            ))}
          </ul>
          <p>
            An entry originating from a criminal leak site is stored as <strong>Claimed</strong> and
            can never be promoted to <strong>Confirmed</strong> automatically. Only an editor, on the
            basis of a statement from the organisation, an authority or another official source, can
            change that state.
          </p>

          <h2>Belgium relevance scoring</h2>
          <p>
            Sources that do not state a country are graded by a transparent rules engine. Each rule
            that fires adds or removes points, and the breakdown is visible to editors on every item:
          </p>
          <ul>
            <li>country code explicitly BE: +{SCORE_WEIGHTS.countryCode}</li>
            <li>Belgian domain (.be, .brussels, .vlaanderen): +{SCORE_WEIGHTS.belgianDomain}</li>
            <li>Belgian city or region in the title: +{SCORE_WEIGHTS.cityInTitle}</li>
            <li>country name in the title: +{SCORE_WEIGHTS.countryInTitle}</li>
            <li>known Belgian organisation: +{SCORE_WEIGHTS.knownOrganisation}</li>
            <li>country name in the body: +{SCORE_WEIGHTS.countryInBody}</li>
            <li>clearly foreign context: {SCORE_WEIGHTS.foreignContext}</li>
          </ul>
          <p>
            A high score makes an item a <strong>candidate</strong>. It is not an incident until an
            editor reviews it, writes a summary and publishes it.
          </p>

          <h2>Duplicate handling</h2>
          <p>
            The same event is usually reported by several outlets. Five levels of deduplication are
            applied: identical source identifier, identical canonical URL, identical normalised-title
            hash, same subject within a three-day window, and headline similarity. The first three
            discard the copy automatically; the last two only raise a flag, and merging is always a
            human decision.
          </p>

          <h2>Limits</h2>
          <ul>
            <li>Coverage depends on what the configured sources publish. Absence is not evidence.</li>
            <li>A claim may be false, exaggerated, or refer to a supplier rather than the named organisation.</li>
            <li>Sector, city and province are editorial attributions and may be approximate.</li>
            <li>The map uses a schematic outline, not a survey-grade basemap.</li>
            <li>Dates come from the source and may reflect publication rather than the attack itself.</li>
          </ul>

          <h2>What this platform does not do</h2>
          <ul>
            <li>It does not host or mirror stolen data, dumps, credentials or exfiltrated files.</li>
            <li>It does not publish leak-site addresses or links facilitating access to stolen data.</li>
            <li>It does not display personal data taken from a breach.</li>
            <li>It does not automatically download files from criminal infrastructure.</li>
          </ul>

          <h2>Corrections</h2>
          <p>
            Corrections are welcome from anyone, and in particular from the organisations concerned.
            A reported error is reviewed by a human editor, and the record is updated, marked as
            disputed or removed as warranted. Every editorial change is written to an internal audit
            log. Use the <Link href="/report-error">report an error</Link> form.
          </p>
        </Prose>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="label-xs mb-3">Pipeline</p>
            <ol className="space-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-mist-400">
              {[
                'External sources',
                'Connectors',
                'Normalisation',
                'Deterministic filtering',
                'Duplicate detection',
                'Raw inbox',
                'Editor review',
                'Incident',
                'Publication',
              ].map((step, index) => (
                <li key={step} className="flex items-center gap-2">
                  <span className="numeric w-4 text-mist-600">{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-4">
            <p className="label-xs mb-2">Report an error</p>
            <p className="text-sm text-mist-400">
              Spotted an inaccuracy, or want to contest an entry about your organisation?
            </p>
            <Link
              href="/report-error"
              className="mt-3 inline-block text-xs text-accent-500 hover:underline"
            >
              Open the form →
            </Link>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
