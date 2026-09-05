'use client';

import {
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { CHART_COLORS, tooltipStyle, type ChartDatum } from '@/components/charts/chart-theme';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';

/**
 * Chart primitives. Each one also renders a text alternative (a visually hidden
 * table or list) so the data is reachable without seeing the graphic (spec §41).
 */

function DataTable({
  caption,
  columnLabel,
  valueLabel,
  data,
}: {
  caption: string;
  columnLabel: string;
  valueLabel: string;
  data: ChartDatum[];
}) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{columnLabel}</th>
          <th scope="col">{valueLabel}</th>
        </tr>
      </thead>
      <tbody>
        {data.map((d) => (
          <tr key={d.key}>
            <th scope="row">{d.label}</th>
            <td>{d.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function MonthlyBarChart({
  data,
  height = 260,
  locale = DEFAULT_LOCALE,
  caption,
}: {
  data: ChartDatum[];
  height?: number;
  locale?: Locale;
  caption?: string;
}) {
  const t = getDictionary(locale);
  const columnLabel = t.charts.category;
  const valueLabel = t.charts.count;
  return (
    <div>
      <div style={{ height }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
            <XAxis
              dataKey="label"
              tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: CHART_COLORS.grid }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: CHART_COLORS.axis, fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              width={38}
            />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} {...tooltipStyle} />
            <Bar dataKey="value" name={t.charts.incidents} radius={[2, 2, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.key} fill={entry.color ?? CHART_COLORS.accent} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        caption={caption ?? t.statistics.incidentsPerMonth}
        columnLabel={columnLabel}
        valueLabel={valueLabel}
        data={data}
      />
    </div>
  );
}

export function TypeDonutChart({
  data,
  height = 260,
  locale = DEFAULT_LOCALE,
  caption,
}: {
  data: ChartDatum[];
  height?: number;
  locale?: Locale;
  caption?: string;
}) {
  const t = getDictionary(locale);
  const columnLabel = t.charts.category;
  const valueLabel = t.charts.count;
  return (
    <div>
      <div style={{ height }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius="56%"
              outerRadius="88%"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.key} fill={entry.color ?? CHART_COLORS.accent} />
              ))}
            </Pie>
            <Tooltip {...tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        caption={caption ?? t.statistics.byType}
        columnLabel={columnLabel}
        valueLabel={valueLabel}
        data={data}
      />
    </div>
  );
}

/** Tiny trend line used inside KPI cards. */
export function Sparkline({ values, color = CHART_COLORS.accent }: { values: number[]; color?: string }) {
  if (values.length < 2) return null;
  const data = values.map((value, index) => ({ index, value }));
  return (
    <div className="h-8 w-full" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={1.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
