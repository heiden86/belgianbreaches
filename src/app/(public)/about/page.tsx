import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/ui/primitives';
import { PageHeader, Prose } from '@/components/ui/prose';

export const metadata: Metadata = {
  title: 'About',
  description: 'What BelgianBreaches is, who it is for, and what it deliberately is not.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <Container className="py-10">
      <PageHeader
        eyebrow="About"
        title="An independent Belgian cyber incident monitor"
        lede="One place to see what is actually happening to Belgian organisations, with the sources and the level of confidence attached to every record."
      />

      <Prose>
        <h2>Why</h2>
        <p>
          Information about cyberattacks in Belgium is scattered: an official advisory here, a press
          article there, a leak-site listing somewhere else. Each fragment carries a very different
          level of confidence, and that difference usually disappears the moment the story is
          retold. BelgianBreaches keeps the fragments together and keeps the difference visible.
        </p>

        <h2>Who it is for</h2>
        <ul>
          <li>security teams and CISOs tracking what is happening in their own country;</li>
          <li>journalists who need the trail back to the original source;</li>
          <li>public bodies and researchers following sector-level trends;</li>
          <li>anyone trying to tell a confirmed incident from a criminal claim.</li>
        </ul>

        <h2>What it is not</h2>
        <ul>
          <li>It is not a leak index and never republishes stolen data.</li>
          <li>It is not an official source. Authorities publish through the CCB and Safeonweb.</li>
          <li>It is not an automated aggregator: nothing is published without human review.</li>
        </ul>

        <h2>Status</h2>
        <p>
          This is a V1 prototype. The collection pipeline, the editorial workflow, the public site
          and the statistics are functional end to end; the dataset shipped with it is a mix of live
          collected items and clearly labelled demonstration fixtures. See the{' '}
          <Link href="/methodology">methodology</Link> for the limits.
        </p>
      </Prose>
    </Container>
  );
}
