import { INCIDENT_TYPE_COLORS } from '@/components/charts/chart-theme';
import { RankingBars } from '@/components/charts/ranking-bars';
import { Card, SectionHeading } from '@/components/ui/primitives';
import type { CountBucket } from '@/lib/db/queries/stats';
import { INCIDENT_TYPE_LABELS, type IncidentType } from '@/types';

/** ThreatPulse (spec §20): incident mix over a rolling window. */
export function ThreatPulse({ data, days = 30 }: { data: CountBucket[]; days?: number }) {
  const total = data.reduce((sum, bucket) => sum + bucket.value, 0);

  return (
    <Card className="p-5">
      <SectionHeading
        eyebrow={`Threat pulse — last ${days} days`}
        title="Incident mix"
        action={
          <span className="numeric text-right text-sm text-mist-500">
            {total} <span className="label-xs">total</span>
          </span>
        }
      />
      <RankingBars
        data={data.map((bucket) => ({
          key: bucket.key,
          label: INCIDENT_TYPE_LABELS[bucket.key as IncidentType] ?? bucket.label,
          value: bucket.value,
          color: INCIDENT_TYPE_COLORS[bucket.key as IncidentType],
        }))}
        emptyLabel={`No published incident in the last ${days} days.`}
      />
    </Card>
  );
}
