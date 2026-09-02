import type { Metadata } from 'next';

import { Card, Container } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/prose';

import { ReportForm } from './report-form';

export const metadata: Metadata = {
  title: 'Report an error',
  description: 'Report a factual error, contest a claim or request a removal.',
  alternates: { canonical: '/report-error' },
};

export default async function ReportErrorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = params.incident;
  const incidentSlug = (Array.isArray(raw) ? raw[0] : raw) ?? '';

  return (
    <Container className="py-10">
      <PageHeader
        eyebrow="Corrections"
        title="Report an error"
        lede="Every report is read by a human editor. Records can be corrected, marked as disputed or removed."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,560px)_320px]">
        <Card className="p-5">
          <ReportForm incidentSlug={incidentSlug.slice(0, 200)} />
        </Card>

        <aside className="space-y-4">
          <Card className="p-4">
            <p className="label-xs mb-2">What happens next</p>
            <ol className="space-y-2 text-sm text-mist-400">
              <li>1. The report is logged with the record it concerns.</li>
              <li>2. An editor checks it against the original sources.</li>
              <li>
                3. The record is corrected, marked as <span className="text-intel-500">disputed</span>{' '}
                or removed.
              </li>
              <li>4. The change is written to the internal audit log.</li>
            </ol>
          </Card>

          <Card className="p-4">
            <p className="text-xs leading-relaxed text-mist-500">
              If you represent an organisation named in a claim, say so in the message. A
              contestation from the organisation itself is recorded on the incident and shown
              publicly.
            </p>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
