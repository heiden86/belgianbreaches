import type { ClaimConfidence, IncidentType, Severity, VerificationStatus } from '@/types';

/** Shared chart palette so every visualisation reads as one system. */

/** One measured category. Shared by every chart primitive. */
export interface ChartDatum {
  key: string;
  label: string;
  value: number;
  color?: string;
}

export const CHART_COLORS = {
  accent: '#f5c518',
  critical: '#ff4d4d',
  warning: '#ff9f1c',
  info: '#4c9dff',
  success: '#2fd07a',
  intel: '#a78bfa',
  neutral: '#6d7480',
  grid: 'rgba(255,255,255,0.06)',
  axis: '#6d7480',
} as const;

export const INCIDENT_TYPE_COLORS: Record<IncidentType, string> = {
  RANSOMWARE: CHART_COLORS.critical,
  DATA_BREACH: CHART_COLORS.accent,
  INTRUSION: CHART_COLORS.intel,
  DDOS: CHART_COLORS.info,
  PHISHING: CHART_COLORS.warning,
  MALWARE: '#ef6fa8',
  SUPPLY_CHAIN: '#4dd0c1',
  ACCOUNT_COMPROMISE: '#9aa3ad',
  SERVICE_DISRUPTION: '#7f9cf5',
  VULNERABILITY_EXPLOITATION: '#e08a3c',
  OTHER: CHART_COLORS.neutral,
};

export const VERIFICATION_COLORS: Record<VerificationStatus, string> = {
  CONFIRMED: CHART_COLORS.success,
  CLAIMED: CHART_COLORS.warning,
  REPORTED: CHART_COLORS.info,
  DISPUTED: CHART_COLORS.intel,
  RESOLVED: CHART_COLORS.neutral,
};

/**
 * Confidence is graded in blues rather than the red-to-green of severity: it
 * measures how well a claim stands up, not how bad the incident is, and the
 * two must not read as the same scale. "Not assessed" is the flattest of all.
 */
export const CONFIDENCE_COLORS: Record<ClaimConfidence | 'UNASSESSED', string> = {
  HIGH: CHART_COLORS.info,
  MEDIUM: '#7f9cf5',
  LOW: CHART_COLORS.neutral,
  UNASSESSED: '#4a505a',
};

export const SEVERITY_COLORS: Record<Severity, string> = {
  CRITICAL: CHART_COLORS.critical,
  HIGH: '#ff7a45',
  MEDIUM: CHART_COLORS.warning,
  LOW: CHART_COLORS.info,
  INFO: CHART_COLORS.neutral,
  UNKNOWN: '#4a505a',
};

export const tooltipStyle = {
  contentStyle: {
    background: '#0b0d10',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 6,
    fontSize: 12,
    padding: '8px 10px',
  },
  labelStyle: { color: '#adb3bc', fontSize: 11, marginBottom: 4 },
  itemStyle: { color: '#eceef1', fontSize: 12 },
} as const;
