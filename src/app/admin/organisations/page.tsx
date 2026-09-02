import Link from 'next/link';

import { OrganisationForm } from '@/components/admin/entity-forms';
import { Card, SectionHeading } from '@/components/ui/primitives';
import { requireAdmin } from '@/lib/auth/guard';
import { getOrganizationById, listOrganizations } from '@/lib/db/queries/entities';
import { formatDateShort } from '@/lib/utils/dates';

export const dynamic = 'force-dynamic';

export default async function AdminOrganisationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin('/admin/organisations');
  const params = await searchParams;
  const raw = params.edit;
  const editId = Array.isArray(raw) ? raw[0] : raw;

  const [organisations, editing] = await Promise.all([
    listOrganizations(),
    editId ? getOrganizationById(editId) : Promise.resolve(null),
  ]);

  return (
    <>
      <header className="mb-5">
        <p className="label-xs mb-2">Reference data</p>
        <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Organisations</h1>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-sm">
            <caption className="sr-only">Organisations</caption>
            <thead>
              <tr className="border-b border-white/[0.08] text-left">
                <th scope="col" className="label-xs px-3 py-2.5 font-normal">Name</th>
                <th scope="col" className="label-xs px-3 py-2.5 font-normal">Sector</th>
                <th scope="col" className="label-xs px-3 py-2.5 font-normal">Location</th>
                <th scope="col" className="label-xs px-3 py-2.5 font-normal">Incidents</th>
                <th scope="col" className="label-xs px-3 py-2.5 font-normal">Last</th>
                <th scope="col" className="label-xs px-3 py-2.5 font-normal" />
              </tr>
            </thead>
            <tbody>
              {organisations.map((org) => (
                <tr key={org.id} className="border-b border-white/[0.05] last:border-0">
                  <td className="px-3 py-2.5 text-mist-100">{org.name}</td>
                  <td className="px-3 py-2.5 text-mist-400">{org.sector ?? '—'}</td>
                  <td className="px-3 py-2.5 text-mist-400">{org.city ?? '—'}</td>
                  <td className="numeric px-3 py-2.5 text-mist-200">{org.incidentCount}</td>
                  <td className="numeric px-3 py-2.5 text-xs text-mist-500">
                    {formatDateShort(org.lastIncidentAt)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Link
                      href={`/admin/organisations?edit=${org.id}`}
                      className="text-xs text-accent-500 hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card className="h-fit p-5">
          <SectionHeading
            eyebrow={editing ? 'Edit' : 'Create'}
            title={editing ? editing.name : 'New organisation'}
            action={
              editing ? (
                <Link href="/admin/organisations" className="text-xs text-mist-400 hover:text-mist-100">
                  Cancel
                </Link>
              ) : undefined
            }
          />
          <OrganisationForm
            key={editing?.id ?? 'new'}
            organisation={editing ?? undefined}
          />
        </Card>
      </div>
    </>
  );
}
