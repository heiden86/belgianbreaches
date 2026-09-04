import type { ImpactBasis, IncidentType, Severity, VerificationStatus } from './enums';

/**
 * Human labels. Kept in one place so a future i18n layer (spec §46) only has to
 * swap these maps rather than hunt through components.
 */

export const INCIDENT_TYPE_LABELS: Record<IncidentType, string> = {
  RANSOMWARE: 'Ransomware',
  DATA_BREACH: 'Data breach',
  INTRUSION: 'Intrusion',
  DDOS: 'DDoS',
  PHISHING: 'Phishing',
  MALWARE: 'Malware',
  SUPPLY_CHAIN: 'Supply chain',
  ACCOUNT_COMPROMISE: 'Account compromise',
  SERVICE_DISRUPTION: 'Service disruption',
  VULNERABILITY_EXPLOITATION: 'Vulnerability exploitation',
  OTHER: 'Other',
};

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  CLAIMED: 'Claimed',
  REPORTED: 'Reported',
  CONFIRMED: 'Confirmed',
  DISPUTED: 'Disputed',
  RESOLVED: 'Resolved',
};

/** French labels used on status chips, per the editorial vocabulary in spec §3. */
export const VERIFICATION_STATUS_LABELS_FR: Record<VerificationStatus, string> = {
  CLAIMED: 'Revendiqué',
  REPORTED: 'Rapporté',
  CONFIRMED: 'Confirmé',
  DISPUTED: 'Contesté',
  RESOLVED: 'Résolu',
};

export const VERIFICATION_STATUS_DESCRIPTIONS: Record<VerificationStatus, string> = {
  CLAIMED:
    'A criminal group publicly claims to have compromised this organisation. The claim is not independently verified.',
  REPORTED:
    'The incident is reported by media, researchers or a security vendor, without confirmation from the organisation itself.',
  CONFIRMED:
    'The affected organisation, an authority or another official source has confirmed the incident.',
  DISPUTED: 'The organisation or a credible source disputes the claim.',
  RESOLVED: 'The incident is no longer active, or editorial follow-up has been closed.',
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  INFO: 'Info',
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
  UNKNOWN: 'Unknown',
};

export const IMPACT_BASIS_LABELS: Record<ImpactBasis, string> = {
  CLAIMED: 'Claimed by the attacker',
  CONFIRMED: 'Confirmed by the organisation',
  ESTIMATED: 'Estimated editorially',
};

export const IMPACT_BASIS_LABELS_FR: Record<ImpactBasis, string> = {
  CLAIMED: "Revendiqué par l'attaquant",
  CONFIRMED: "Confirmé par l'organisation",
  ESTIMATED: 'Estimé par la rédaction',
};
