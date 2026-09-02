import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/states';
import { requireAdmin } from '@/lib/auth/guard';
import { listAuditLogs } from '@/lib/db/queries/audit';
import { formatDateTime } from '@/lib/utils/dates';
import { truncate } from '@/lib/utils/text';

export const dynamic = 'force-dynamic';

export default async function AuditPage() {
  await requireAdmin('/admin/audit');
  const logs = await listAuditLogs(200);

  return (
    <>
      <header className="mb-5">
        <p className="label-xs mb-2">Traceability</p>
        <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Audit log</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">
          Every editorial mutation and every public error report, newest first.
        </p>
      </header>

      {logs.length === 0 ? (
        <EmptyState title="No entry yet" />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <caption className="sr-only">Audit log</caption>
            <thead>
              <tr className="border-b border-white/[0.08] text-left">
                <Th>When</Th>
                <Th>User</Th>
                <Th>Action</Th>
                <Th>Entity</Th>
                <Th>Details</Th>
              </tr>
            </thead>
            <tbody>
              {logs.map((entry) => (
                <tr key={entry.id} className="border-b border-white/[0.05] align-top last:border-0">
                  <td className="numeric px-3 py-2.5 text-xs text-mist-500">
                    {formatDateTime(entry.createdAt)}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-mist-300">{entry.userId}</td>
                  <td className="px-3 py-2.5">
                    <Badge tone={entry.action.startsWith('delete') ? 'critical' : 'neutral'}>
                      {entry.action}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-mist-400">
                    {entry.entityType}
                    <span className="block font-mono text-[10px] text-mist-600">
                      {truncate(entry.entityId, 28)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] leading-relaxed text-mist-500">
                    {entry.before ? `before: ${truncate(JSON.stringify(entry.before), 90)}` : null}
                    {entry.before && entry.after ? <br /> : null}
                    {entry.after ? `after: ${truncate(JSON.stringify(entry.after), 90)}` : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th scope="col" className="label-xs px-3 py-2.5 font-normal">
      {children}
    </th>
  );
}
