import Link from 'next/link';

import { IncidentForm } from '@/components/admin/incident-form';
import { Card } from '@/components/ui/primitives';
import { requireAdmin } from '@/lib/auth/guard';
import { listOrganizations, listThreatActors } from '@/lib/db/queries/entities';

export const dynamic = 'force-dynamic';

export default async function NewIncidentPage() {
  await requireAdmin('/admin/incidents/new');
  const [organisations, actors] = await Promise.all([listOrganizations(), listThreatActors()]);

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-mist-500">
        <Link href="/admin/incidents" className="hover:text-mist-200">
          Incidents
        </Link>
        <span className="mx-2">/</span>
        <span className="text-mist-400">new</span>
      </nav>

      <h1 className="mb-5 text-2xl font-semibold tracking-tight text-mist-100">New incident</h1>

      <Card className="max-w-3xl p-5">
        <IncidentForm organisations={organisations} actors={actors} />
      </Card>
    </>
  );
}
