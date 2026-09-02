import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/ui/primitives';
import { PageHeader, Prose } from '@/components/ui/prose';

export const metadata: Metadata = {
  title: 'Legal',
  description: 'Content policy, liability, personal data and takedown requests.',
  alternates: { canonical: '/legal' },
};

export default function LegalPage() {
  return (
    <Container className="py-10">
      <PageHeader
        eyebrow="Legal"
        title="Legal notice and content policy"
        lede="The rules this platform operates under. This page is a template for the prototype and is not legal advice."
      />

      <Prose>
        <h2>Publisher</h2>
        <p>
          BelgianBreaches is an independent project. Publisher identity, registered address and
          contact details must be completed before any public deployment.
        </p>

        <h2>Content policy</h2>
        <p>The platform publishes information about incidents. It does not:</p>
        <ul>
          <li>host dumps, archives or exfiltrated files;</li>
          <li>publish passwords, credentials or personal data taken from a breach;</li>
          <li>distribute ransomware samples or malicious files;</li>
          <li>re-host leak sites or publish addresses that facilitate access to stolen data.</li>
        </ul>

        <h2>Claims and presumption</h2>
        <p>
          A listing published by a criminal group is a claim. It is recorded as such and is never
          presented as an established fact. Organisations named in a claim are presumed not to have
          been compromised until an official confirmation exists. Any organisation may contest a
          record; a contested record is marked as disputed and the contestation is documented.
        </p>

        <h2>Personal data</h2>
        <p>
          The platform records organisations, not individuals. Names of natural persons are not
          published unless they are part of an official public communication and are necessary to
          understand the incident. Requests concerning personal data are handled through the
          correction form.
        </p>

        <h2>Liability</h2>
        <p>
          Information is provided as is, from public sources, without warranty of completeness or
          accuracy. It must not be used as the sole basis for a legal, commercial or security
          decision.
        </p>

        <h2>Takedown and correction</h2>
        <p>
          Requests for correction, contestation or removal are handled through the{' '}
          <Link href="/report-error">correction form</Link> and reviewed by a human editor.
        </p>

        <h2>Third-party content</h2>
        <p>
          Links point to their original publishers, who remain responsible for their own content.
          Images are referenced from their source and are not re-hosted.
        </p>
      </Prose>
    </Container>
  );
}
