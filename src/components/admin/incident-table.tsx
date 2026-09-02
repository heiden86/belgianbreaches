import Link from 'next/link';

import { IncidentStatus, SeverityBadge } from '@/components/incidents/status-badges';
import { Badge } from '@/components/ui/badge';
import { formatDateShort } from '@/lib/utils/dates';
import { INCIDENT_TYPE_LABELS, type IncidentWithRelations } from '@/types';

/** IncidentTable (spec §53): the admin listing. Horizontally scrollable. */
export function IncidentTable({ incidents }: { incidents: IncidentWithRelations[] }) {
  return (
    <div className="surface overflow-x-auto">
      <table className="w-full min-w-[880px] text-sm">
        <caption className="sr-only">Incidents, newest first</caption>
        <thead>
          <tr className="border-b border-white/[0.08] text-left">
            <Th>Date</Th>
            <Th>Title</Th>
            <Th>Organisation</Th>
            <Th>Type</Th>
            <Th>Verification</Th>
            <Th>Severity</Th>
            <Th>State</Th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr
              key={incident.id}
              className="border-b border-white/[0.05] transition-colors last:border-0 hover:bg-white/[0.03]"
            >
              <Td>
                <span className="numeric text-xs text-mist-500">
                  {formatDateShort(incident.attackDate ?? incident.publishedAt ?? incident.createdAt)}
                </span>
              </Td>
              <Td>
                <Link
                  href={`/admin/incidents/${incident.id}`}
                  className="text-mist-100 hover:text-accent-500"
                >
                  {incident.title}
                </Link>
                {incident.isFixture ? (
                  <Badge tone="intel" className="ml-2">
                    Demo
                  </Badge>
                ) : null}
              </Td>
              <Td>
                <span className="text-mist-400">{incident.organization?.name ?? '—'}</span>
              </Td>
              <Td>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent-500">
                  {INCIDENT_TYPE_LABELS[incident.incidentType]}
                </span>
              </Td>
              <Td>
                <IncidentStatus status={incident.verificationStatus} showFrench={false} />
              </Td>
              <Td>
                <SeverityBadge severity={incident.severity} />
              </Td>
              <Td>
                <Badge tone={incident.status === 'PUBLISHED' ? 'success' : 'neutral'}>
                  {incident.status}
                </Badge>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th scope="col" className="label-xs px-3 py-2.5 font-normal">
      {children}
    </th>
  );
}

function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-3 py-2.5 align-middle">{children}</td>;
}
