import { INCIDENT_TYPE_COLORS } from '@/components/charts/chart-theme';
import { RankingBars } from '@/components/charts/ranking-bars';
import { Card, SectionHeading } from '@/components/ui/primitives';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';
import { INCIDENT_TYPE_LABELS_BY_LOCALE } from '@/i18n/vocabulary';
import type { CountBucket } from '@/lib/db/queries/stats';
import type { IncidentType } from '@/types';

/** ThreatPulse (spec §20): incident mix over a rolling window. */
export function ThreatPulse({
  data,
  days = 30,
  locale = DEFAULT_LOCALE,
}: {
  data: CountBucket[];
  days?: number;
  locale?: Locale;
}) {
  const t = getDictionary(locale);
  const total = data.reduce((sum, bucket) => sum + bucket.value, 0);

  return (
    <Card className="p-5">
      <SectionHeading
        eyebrow={t.pulse.eyebrow(days)}
        title={t.pulse.title}
        action={
          <span className="numeric text-right text-sm text-mist-500">
            {total} <span className="label-xs">{t.pulse.total}</span>
          </span>
        }
      />
      <RankingBars
        data={data.map((bucket) => ({
          key: bucket.key,
          label: INCIDENT_TYPE_LABELS_BY_LOCALE[locale][bucket.key as IncidentType] ?? bucket.label,
          value: bucket.value,
          color: INCIDENT_TYPE_COLORS[bucket.key as IncidentType],
        }))}
        emptyLabel={t.pulse.empty(days)}
      />
    </Card>
  );
}
