import Link from 'next/link';

import { ThreatActorForm } from '@/components/admin/entity-forms';
import { Card, SectionHeading } from '@/components/ui/primitives';
import { requireAdmin } from '@/lib/auth/guard';
import { getThreatActorBySlug, listThreatActors } from '@/lib/db/queries/entities';
import { formatDateShort } from '@/lib/utils/dates';

export const dynamic = 'force-dynamic';

export default async function AdminGroupsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin('/admin/groups');
  const params = await searchParams;
  const raw = params.edit;
  const editSlug = Array.isArray(raw) ? raw[0] : raw;

  const [actors, editing] = await Promise.all([
    listThreatActors(),
    editSlug ? getThreatActorBySlug(editSlug) : Promise.resolve(null),
  ]);

  return (
    <>
      <header className="mb-5">
        <p className="label-xs mb-2">Reference data</p>
        <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Threat actors</h1>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-sm">
            <caption className="sr-only">Threat actors</caption>
            <thead>
              <tr className="border-b border-white/[0.08] text-left">
                <th scope="col" className="label-xs px-3 py-2.5 font-normal">Name</th>
                <th scope="col" className="label-xs px-3 py-2.5 font-normal">Aliases</th>
                <th scope="col" className="label-xs px-3 py-2.5 font-normal">Belgian records</th>
                <th scope="col" className="label-xs px-3 py-2.5 font-normal">Last activity</th>
                <th scope="col" className="label-xs px-3 py-2.5 font-normal" />
              </tr>
            </thead>
            <tbody>
              {actors.map((actor) => (
                <tr key={actor.id} className="border-b border-white/[0.05] last:border-0">
                  <td className="px-3 py-2.5 text-mist-100">{actor.name}</td>
                  <td className="px-3 py-2.5 text-xs text-mist-500">
                    {actor.aliases.join(', ') || '—'}
                  </td>
                  <td className="numeric px-3 py-2.5 text-mist-200">{actor.incidentCount}</td>
                  <td className="numeric px-3 py-2.5 text-xs text-mist-500">
                    {formatDateShort(actor.lastActivityAt)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Link
                      href={`/admin/groups?edit=${actor.slug}`}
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
            title={editing ? editing.name : 'New threat actor'}
            action={
              editing ? (
                <Link href="/admin/groups" className="text-xs text-mist-400 hover:text-mist-100">
                  Cancel
                </Link>
              ) : undefined
            }
          />
          <ThreatActorForm key={editing?.id ?? 'new'} actor={editing ?? undefined} />
        </Card>
      </div>
    </>
  );
}
