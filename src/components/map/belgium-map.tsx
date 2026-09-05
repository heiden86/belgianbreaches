'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

import {
  BELGIUM_PATH,
  MAP_VIEWBOX,
  PROVINCE_ANCHORS,
  project,
} from '@/components/map/belgium-geometry';
import { INCIDENT_TYPE_COLORS } from '@/components/charts/chart-theme';
import { IncidentStatus } from '@/components/incidents/status-badges';
import { Card } from '@/components/ui/primitives';
import { cn } from '@/lib/utils/cn';
import { formatDateShort } from '@/lib/utils/dates';
import type { MapPoint } from '@/lib/db/queries/stats';
import { INCIDENT_TYPES, type IncidentType, type Severity } from '@/types';
import { DEFAULT_LOCALE, localePath, type Locale } from '@/i18n/config';
import { INCIDENT_TYPE_LABELS_BY_LOCALE } from '@/i18n/vocabulary';

/** BelgiumMap (spec §23): points, clustering, filters and a detail panel. */

const PERIODS = [
  { key: 'all', label: 'All time', days: 0 },
  { key: '365d', label: '12 months', days: 365 },
  { key: '90d', label: '90 days', days: 90 },
  { key: '30d', label: '30 days', days: 30 },
] as const;

const SEVERITY_RADIUS: Record<Severity, number> = {
  CRITICAL: 16,
  HIGH: 13,
  MEDIUM: 10.5,
  LOW: 8.5,
  INFO: 7,
  UNKNOWN: 8,
};

interface Cluster {
  key: string;
  x: number;
  y: number;
  label: string;
  points: MapPoint[];
}

export function BelgiumMap({
  points,
  sectors,
  locale = DEFAULT_LOCALE,
}: {
  points: MapPoint[];
  sectors: string[];
  locale?: Locale;
}) {
  const typeLabels = INCIDENT_TYPE_LABELS_BY_LOCALE[locale];
  const [period, setPeriod] = useState<(typeof PERIODS)[number]['key']>('all');
  const [type, setType] = useState<IncidentType | 'ALL'>('ALL');
  const [sector, setSector] = useState<string>('ALL');
  const [selected, setSelected] = useState<Cluster | null>(null);

  const filtered = useMemo(() => {
    const days = PERIODS.find((p) => p.key === period)?.days ?? 0;
    const cutoff = days > 0 ? Date.now() - days * 86_400_000 : null;
    return points.filter((point) => {
      if (type !== 'ALL' && point.incidentType !== type) return false;
      if (sector !== 'ALL' && point.sector !== sector) return false;
      if (cutoff && point.date && new Date(point.date).getTime() < cutoff) return false;
      return true;
    });
  }, [points, period, type, sector]);

  // Clustering: incidents at the same location collapse into one marker whose
  // size reflects how many records sit underneath it.
  const clusters = useMemo<Cluster[]>(() => {
    const map = new Map<string, Cluster>();
    for (const point of filtered) {
      const key = `${point.latitude.toFixed(2)},${point.longitude.toFixed(2)}`;
      const existing = map.get(key);
      if (existing) {
        existing.points.push(point);
        continue;
      }
      const { x, y } = project(point.longitude, point.latitude);
      map.set(key, { key, x, y, label: point.city ?? point.province ?? 'Belgium', points: [point] });
    }
    return [...map.values()].sort((a, b) => b.points.length - a.points.length);
  }, [filtered]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="overflow-hidden p-4">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <FilterGroup label="Period">
            {PERIODS.map((option) => (
              <Chip
                key={option.key}
                active={period === option.key}
                onClick={() => setPeriod(option.key)}
              >
                {option.label}
              </Chip>
            ))}
          </FilterGroup>

          <label className="ml-auto flex items-center gap-2 text-xs text-mist-500">
            <span className="label-xs">Type</span>
            <select
              value={type}
              onChange={(event) => setType(event.target.value as IncidentType | 'ALL')}
              className="rounded border border-white/10 bg-ink-850 px-2 py-1.5 text-xs text-mist-200"
            >
              <option value="ALL">All types</option>
              {INCIDENT_TYPES.map((value) => (
                <option key={value} value={value}>
                  {typeLabels[value]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs text-mist-500">
            <span className="label-xs">Sector</span>
            <select
              value={sector}
              onChange={(event) => setSector(event.target.value)}
              className="rounded border border-white/10 bg-ink-850 px-2 py-1.5 text-xs text-mist-200"
            >
              <option value="ALL">All sectors</option>
              {sectors.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>

        <svg
          viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Schematic map of Belgium showing ${filtered.length} geolocated incidents`}
        >
          <defs>
            <radialGradient id="bb-map-glow" cx="50%" cy="35%">
              <stop offset="0%" stopColor="rgba(245,197,24,0.10)" />
              <stop offset="100%" stopColor="rgba(245,197,24,0)" />
            </radialGradient>
          </defs>

          <rect width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} fill="url(#bb-map-glow)" />

          <path
            d={BELGIUM_PATH}
            fill="rgba(255,255,255,0.028)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />

          {PROVINCE_ANCHORS.map((anchor) => {
            const { x, y } = project(anchor.lon, anchor.lat);
            return (
              <text
                key={anchor.name}
                x={x}
                y={y}
                textAnchor="middle"
                className="fill-mist-500 font-mono"
                style={{ fontSize: 13, letterSpacing: '0.08em', opacity: 0.45 }}
              >
                {anchor.name.toUpperCase()}
              </text>
            );
          })}

          {clusters.map((cluster) => {
            const top = cluster.points[0];
            if (!top) return null;
            const color = INCIDENT_TYPE_COLORS[top.incidentType];
            const radius =
              SEVERITY_RADIUS[top.severity] + Math.min(10, (cluster.points.length - 1) * 3);
            const isSelected = selected?.key === cluster.key;
            return (
              <g key={cluster.key}>
                <circle cx={cluster.x} cy={cluster.y} r={radius * 1.9} fill={color} opacity={0.1} />
                <circle
                  cx={cluster.x}
                  cy={cluster.y}
                  r={radius}
                  fill={color}
                  fillOpacity={isSelected ? 0.95 : 0.7}
                  stroke={isSelected ? '#fff' : color}
                  strokeWidth={isSelected ? 2.5 : 1}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelected(cluster)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${cluster.label}: ${cluster.points.length} incidents`}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') setSelected(cluster);
                  }}
                />
                {cluster.points.length > 1 ? (
                  <text
                    x={cluster.x}
                    y={cluster.y + 5}
                    textAnchor="middle"
                    className="pointer-events-none fill-ink-950 font-mono font-bold"
                    style={{ fontSize: 14 }}
                  >
                    {cluster.points.length}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>

        <p className="mt-3 text-xs text-mist-500">
          Schematic projection — marker colour indicates incident type, size indicates severity and
          the number of records at that location.
        </p>
      </Card>

      <div className="space-y-4">
        <Card className="p-4">
          <p className="label-xs mb-3">Legend</p>
          <ul className="grid grid-cols-1 gap-1.5 text-xs text-mist-400 sm:grid-cols-2 lg:grid-cols-1">
            {INCIDENT_TYPES.filter((t) => filtered.some((p) => p.incidentType === t)).map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span
                  className="inline-block size-2.5 rounded-full"
                  style={{ background: INCIDENT_TYPE_COLORS[t] }}
                  aria-hidden
                />
                {typeLabels[t]}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-4">
          {selected ? (
            <>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="label-xs">Location</p>
                  <p className="text-sm font-medium text-mist-100">{selected.label}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded p-1 text-mist-500 hover:text-mist-100"
                  aria-label="Close details"
                >
                  <X className="size-4" />
                </button>
              </div>
              <ul className="space-y-3">
                {selected.points.map((point) => (
                  <li key={point.id} className="border-t border-white/[0.06] pt-3 first:border-0 first:pt-0">
                    <Link
                      href={localePath(locale, `/incidents/${point.slug}`)}
                      className="text-sm text-mist-100 hover:text-accent-500"
                    >
                      {point.organisationName ?? point.title}
                    </Link>
                    <p className="mt-1 text-xs text-mist-500">
                      {typeLabels[point.incidentType]} · {formatDateShort(point.date, locale)}
                    </p>
                    <div className="mt-2">
                      <IncidentStatus status={point.verificationStatus} locale={locale} />
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="py-6 text-center text-sm text-mist-500">
              Select a marker to inspect the incidents recorded at that location.
            </p>
          )}
        </Card>

        <Card className="p-4">
          <p className="label-xs mb-2">Coverage</p>
          <p className="numeric text-2xl font-semibold text-mist-100">{filtered.length}</p>
          <p className="text-xs text-mist-500">
            geolocated incidents shown out of {points.length} published records with coordinates.
          </p>
        </Card>
      </div>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="label-xs">{label}</span>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'rounded border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors',
        active
          ? 'border-accent-500/50 bg-accent-500/10 text-accent-400'
          : 'border-white/10 text-mist-500 hover:text-mist-200',
      )}
    >
      {children}
    </button>
  );
}
