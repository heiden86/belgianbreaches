import Link from 'next/link';

import { IncidentTypeBadge } from '@/components/incidents/status-badges';
import { formatDateShort, formatTime, isSameUtcDay } from '@/lib/utils/dates';
import type { IncidentWithRelations } from '@/types';

/** IncidentTimeline (spec §22): chronological feed grouped by day. */

interface TimelineGroup {
  label: string;
  items: IncidentWithRelations[];
}

function groupByDay(incidents: IncidentWithRelations[], now = new Date()): TimelineGroup[] {
  const yesterday = new Date(now.getTime() - 86_400_000);
  const groups = new Map<string, TimelineGroup>();

  for (const incident of incidents) {
    const date = incident.publishedAt ?? incident.discoveredDate ?? incident.createdAt;
    const key = new Date(date).toISOString().slice(0, 10);
    const label = isSameUtcDay(new Date(date), now)
      ? 'Today'
      : isSameUtcDay(new Date(date), yesterday)
        ? 'Yesterday'
        : formatDateShort(date);
    const existing = groups.get(key);
    if (existing) existing.items.push(incident);
    else groups.set(key, { label, items: [incident] });
  }

  return [...groups.values()];
}

export function IncidentTimeline({ incidents }: { incidents: IncidentWithRelations[] }) {
  const groups = groupByDay(incidents);

  if (groups.length === 0) {
    return <p className="text-sm text-mist-500">No recent activity.</p>;
  }

  return (
    <ol className="space-y-6">
      {groups.map((group) => (
        <li key={group.label}>
          <p className="label-xs mb-3">{group.label}</p>
          <ul className="space-y-0">
            {group.items.map((incident) => {
              const date = incident.publishedAt ?? incident.discoveredDate ?? incident.createdAt;
              return (
                <li
                  key={incident.id}
                  className="group relative flex gap-4 border-l border-white/[0.08] py-3 pl-5"
                >
                  <span
                    className="absolute -left-[3px] top-[18px] size-[5px] rounded-full bg-mist-500 transition-colors group-hover:bg-accent-500"
                    aria-hidden
                  />
                  <time
                    className="numeric w-11 shrink-0 pt-[1px] text-xs text-mist-500"
                    dateTime={new Date(date).toISOString()}
                  >
                    {formatTime(date)}
                  </time>
                  <div className="min-w-0">
                    <Link
                      href={`/incidents/${incident.slug}`}
                      className="block truncate text-sm text-mist-200 transition-colors hover:text-accent-500"
                    >
                      {incident.organization?.name ?? incident.title}
                    </Link>
                    <div className="mt-1">
                      <IncidentTypeBadge type={incident.incidentType} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ol>
  );
}
