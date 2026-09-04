import type { ImpactBasis, IncidentType, Severity, VerificationStatus } from '@/types/enums';

/**
 * DEMONSTRATION FIXTURES — fictional incidents.
 * See data/fixtures/README.md. Every row is seeded with `isFixture = true`.
 *
 * `daysAgo` is relative so the demo dataset stays plausible whenever it is
 * seeded, and spreads across the last ~14 months to exercise the period filters.
 */

export interface IncidentSourceFixture {
  sourceSlug: string;
  url: string;
  title: string;
  isPrimary: boolean;
}

export interface IncidentFixture {
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  incidentType: IncidentType;
  verificationStatus: VerificationStatus;
  severity: Severity;
  organisationSlug: string | null;
  threatActorSlug: string | null;
  city: string;
  province: string;
  latitude: number;
  longitude: number;
  daysAgo: number;
  discoveredOffsetDays: number;
  featured: boolean;
  dataClaimed: boolean;
  dataVolume: string | null;
  servicesImpacted: string | null;
  /** People whose data is affected; null when no figure was published. */
  peopleImpacted: number | null;
  peopleImpactedBasis: ImpactBasis | null;
  /** Slugs from src/config/data-types.ts. */
  dataTypes: string[];
  /**
   * Slugs from src/config/claim-signals.ts. Empty means *not assessed* —
   * the confidence level is derived from these, never stored in the fixture.
   */
  claimSignals: string[];
  tags: string[];
  sources: IncidentSourceFixture[];
}

const ex = (path: string): string => `https://example.org/belgianbreaches-demo/${path}`;

export const INCIDENT_FIXTURES: IncidentFixture[] = [
  {
    slug: 'meridiaan-logistics-ransomware-claim',
    title: 'Meridiaan Logistics listed on a ransomware leak site',
    shortDescription:
      'A ransomware group added the Antwerp freight forwarder to its extortion portal, claiming access to transport and customs documents.',
    description:
      'The claim appeared on a leak site with a countdown and a sample directory listing. The company has not commented publicly and no independent confirmation is available. BelgianBreaches records the entry as a claim only.',
    incidentType: 'RANSOMWARE',
    verificationStatus: 'CLAIMED',
    severity: 'HIGH',
    organisationSlug: 'meridiaan-logistics',
    threatActorSlug: 'qilin',
    city: 'Antwerp',
    province: 'Antwerp',
    latitude: 51.2194,
    longitude: 4.4025,
    daysAgo: 3,
    discoveredOffsetDays: 1,
    featured: true,
    dataClaimed: true,
    dataVolume: '240 GB',
    servicesImpacted: null,
    peopleImpacted: null,
    peopleImpactedBasis: null,
    dataTypes: ['internal-document', 'contract', 'employer', 'invoice-data'],
    claimSignals: ['sample-published'],
    tags: ['port', 'logistics', 'double extortion'],
    sources: [
      { sourceSlug: 'ransomware-live', url: ex('claim-meridiaan'), title: 'Leak-site listing recorded', isPrimary: true },
      { sourceSlug: 'bleepingcomputer', url: ex('press-meridiaan'), title: 'Security press pickup', isPrimary: false },
    ],
  },
  {
    slug: 'clinique-saint-remy-service-disruption',
    title: 'Clinique Saint-Rémy reverts to paper records after IT outage',
    shortDescription:
      'The Liège hospital moved consultations to paper for two days following an incident affecting its patient record system.',
    description:
      'The hospital confirmed the disruption in a public statement and said emergency admissions continued. The cause was described as a cyber incident under investigation with external support.',
    incidentType: 'SERVICE_DISRUPTION',
    verificationStatus: 'CONFIRMED',
    severity: 'HIGH',
    organisationSlug: 'clinique-saint-remy',
    threatActorSlug: null,
    city: 'Liège',
    province: 'Liège',
    latitude: 50.6326,
    longitude: 5.5797,
    daysAgo: 9,
    discoveredOffsetDays: 0,
    featured: true,
    dataClaimed: false,
    dataVolume: null,
    servicesImpacted: 'Electronic patient records, appointment scheduling',
    peopleImpacted: null,
    peopleImpactedBasis: null,
    dataTypes: [],
    claimSignals: [],
    tags: ['healthcare', 'continuity'],
    sources: [
      { sourceSlug: 'manual', url: ex('statement-saint-remy'), title: 'Hospital press statement', isPrimary: true },
    ],
  },
  {
    slug: 'gemeente-varenbeek-ransomware',
    title: 'Gemeente Varenbeek confirms ransomware attack on municipal network',
    shortDescription:
      'Counter services were unavailable for a week after ransomware encrypted part of the municipal administration network.',
    description:
      'The municipality confirmed the attack, notified the supervisory authority and restored services from backups. No ransom was paid according to the published statement.',
    incidentType: 'RANSOMWARE',
    verificationStatus: 'CONFIRMED',
    severity: 'CRITICAL',
    organisationSlug: 'gemeente-varenbeek',
    threatActorSlug: 'black-basta',
    city: 'Mechelen',
    province: 'Antwerp',
    latitude: 51.0259,
    longitude: 4.4776,
    daysAgo: 21,
    discoveredOffsetDays: 2,
    featured: true,
    dataClaimed: true,
    dataVolume: '80 GB',
    servicesImpacted: 'Civil registry, permits, payroll',
    peopleImpacted: 12400,
    peopleImpactedBasis: 'CONFIRMED',
    dataTypes: ['full-name', 'postal-address', 'national-register-number', 'salary-data', 'internal-org-data'],
    claimSignals: [],
    tags: ['local government', 'backup recovery'],
    sources: [
      { sourceSlug: 'manual', url: ex('varenbeek-statement'), title: 'Municipal statement', isPrimary: true },
      { sourceSlug: 'ccb-news', url: ex('varenbeek-ccb'), title: 'National guidance for local authorities', isPrimary: false },
      { sourceSlug: 'datanews', url: ex('varenbeek-press'), title: 'Regional press coverage', isPrimary: false },
    ],
  },
  {
    slug: 'hogeschool-de-schelde-data-breach',
    title: 'Student data exposed at Hogeschool De Schelde',
    shortDescription:
      'A misconfigured application exposed enrolment records of an estimated 14 000 students for several weeks.',
    description:
      'The exposure was reported by a researcher and closed within 24 hours. The institution notified affected students and the data protection authority.',
    incidentType: 'DATA_BREACH',
    verificationStatus: 'CONFIRMED',
    severity: 'MEDIUM',
    organisationSlug: 'hogeschool-de-schelde',
    threatActorSlug: null,
    city: 'Ghent',
    province: 'East Flanders',
    latitude: 51.0543,
    longitude: 3.7174,
    daysAgo: 34,
    discoveredOffsetDays: 5,
    featured: false,
    dataClaimed: false,
    dataVolume: null,
    servicesImpacted: null,
    peopleImpacted: 14000,
    peopleImpactedBasis: 'CONFIRMED',
    dataTypes: ['full-name', 'email-address', 'date-of-birth', 'postal-address', 'username'],
    claimSignals: [],
    tags: ['education', 'misconfiguration', 'gdpr'],
    sources: [
      { sourceSlug: 'manual', url: ex('deschelde-notice'), title: 'Institution notice', isPrimary: true },
    ],
  },
  {
    slug: 'banque-ardenne-phishing-wave',
    title: 'Phishing wave impersonating Banque Ardenne',
    shortDescription:
      'A large SMS and email campaign impersonated the bank’s card-verification process to harvest credentials.',
    description:
      'The bank published a warning and blocked the reported domains. The campaign used lookalike domains registered days before the wave started.',
    incidentType: 'PHISHING',
    verificationStatus: 'REPORTED',
    severity: 'MEDIUM',
    organisationSlug: 'banque-ardenne',
    threatActorSlug: null,
    city: 'Namur',
    province: 'Namur',
    latitude: 50.4674,
    longitude: 4.872,
    daysAgo: 12,
    discoveredOffsetDays: 0,
    featured: false,
    dataClaimed: false,
    dataVolume: null,
    servicesImpacted: null,
    peopleImpacted: null,
    peopleImpactedBasis: null,
    dataTypes: ['username', 'password-plaintext', 'payment-card'],
    claimSignals: ['authority-referenced', 'independent-reporting'],
    tags: ['phishing', 'finance', 'smishing'],
    sources: [
      { sourceSlug: 'safeonweb', url: ex('ardenne-warning'), title: 'Public awareness warning', isPrimary: true },
    ],
  },
  {
    slug: 'novatek-industries-akira-claim',
    title: 'Novatek Industries claimed by Akira',
    shortDescription:
      'The ransomware group listed the Kortrijk manufacturer, claiming exfiltration of engineering documents.',
    description:
      'No confirmation has been published by the company. The listing is recorded as a claim pending verification.',
    incidentType: 'RANSOMWARE',
    verificationStatus: 'CLAIMED',
    severity: 'MEDIUM',
    organisationSlug: 'novatek-industries',
    threatActorSlug: 'akira',
    city: 'Kortrijk',
    province: 'West Flanders',
    latitude: 50.8279,
    longitude: 3.2649,
    daysAgo: 47,
    discoveredOffsetDays: 1,
    featured: false,
    dataClaimed: true,
    dataVolume: '35 GB',
    servicesImpacted: null,
    peopleImpacted: null,
    peopleImpactedBasis: null,
    dataTypes: ['source-code', 'internal-document', 'contract'],
    claimSignals: [],
    tags: ['manufacturing', 'ip theft'],
    sources: [
      { sourceSlug: 'ransomware-live', url: ex('claim-novatek'), title: 'Leak-site listing recorded', isPrimary: true },
    ],
  },
  {
    slug: 'brussels-data-collective-ddos',
    title: 'DDoS campaign against Brussels civic platforms',
    shortDescription:
      'A hacktivist-branded campaign briefly took several Brussels civic websites offline, including Brussels Data Collective.',
    description:
      'Traffic peaked for roughly 90 minutes before mitigation. No intrusion was reported and no data was affected.',
    incidentType: 'DDOS',
    verificationStatus: 'REPORTED',
    severity: 'LOW',
    organisationSlug: 'brussels-data-collective',
    threatActorSlug: null,
    city: 'Brussels',
    province: 'Brussels-Capital',
    latitude: 50.8503,
    longitude: 4.3517,
    daysAgo: 58,
    discoveredOffsetDays: 0,
    featured: false,
    dataClaimed: false,
    dataVolume: null,
    servicesImpacted: 'Public website',
    peopleImpacted: null,
    peopleImpactedBasis: null,
    dataTypes: [],
    claimSignals: ['independent-reporting', 'victim-service-disrupted'],
    tags: ['ddos', 'hacktivism'],
    sources: [
      { sourceSlug: 'ccb-news', url: ex('ddos-advisory'), title: 'National situational update', isPrimary: true },
      { sourceSlug: 'manual', url: ex('ddos-press'), title: 'Press coverage', isPrimary: false },
    ],
  },
  {
    slug: 'energieweb-limburg-intrusion',
    title: 'Intrusion detected on Energieweb Limburg corporate network',
    shortDescription:
      'The grid operator detected unauthorised access to its corporate IT environment, separated from operational technology.',
    description:
      'The operator stated that the industrial control environment was not affected and that the corporate intrusion was contained within hours.',
    incidentType: 'INTRUSION',
    verificationStatus: 'CONFIRMED',
    severity: 'HIGH',
    organisationSlug: 'energieweb-limburg',
    threatActorSlug: null,
    city: 'Hasselt',
    province: 'Limburg',
    latitude: 50.9307,
    longitude: 5.3378,
    daysAgo: 76,
    discoveredOffsetDays: 3,
    featured: false,
    dataClaimed: false,
    dataVolume: null,
    servicesImpacted: null,
    peopleImpacted: null,
    peopleImpactedBasis: null,
    dataTypes: ['internal-org-data', 'infrastructure-data'],
    claimSignals: [],
    tags: ['energy', 'critical infrastructure', 'nis2'],
    sources: [
      { sourceSlug: 'manual', url: ex('energieweb-statement'), title: 'Operator statement', isPrimary: true },
    ],
  },
  {
    slug: 'cpas-thuin-nord-data-breach',
    title: 'Social welfare files exposed at CPAS de Thuin-Nord',
    shortDescription:
      'An email misconfiguration exposed social assistance files of several hundred residents.',
    description:
      'The centre disclosed the incident, notified the data protection authority and offered support to affected residents.',
    incidentType: 'DATA_BREACH',
    verificationStatus: 'CONFIRMED',
    severity: 'MEDIUM',
    organisationSlug: 'cpas-de-thuin-nord',
    threatActorSlug: null,
    city: 'Charleroi',
    province: 'Hainaut',
    latitude: 50.4108,
    longitude: 4.4446,
    daysAgo: 95,
    discoveredOffsetDays: 4,
    featured: false,
    dataClaimed: false,
    dataVolume: null,
    servicesImpacted: null,
    peopleImpacted: 640,
    peopleImpactedBasis: 'CONFIRMED',
    dataTypes: ['full-name', 'postal-address', 'national-register-number', 'social-security', 'hr-file'],
    claimSignals: [],
    tags: ['public sector', 'gdpr'],
    sources: [
      { sourceSlug: 'manual', url: ex('cpas-notice'), title: 'Public notice', isPrimary: true },
    ],
  },
  {
    slug: 'zeebries-retail-lockbit-claim-disputed',
    title: 'Zeebries Retail disputes LockBit listing',
    shortDescription:
      'The retail group publicly rejected a ransomware listing, saying the published samples come from a former supplier.',
    description:
      'The group stated that its own systems were not compromised and that the data shown on the leak site originates from a third party. The entry is recorded as disputed.',
    incidentType: 'RANSOMWARE',
    verificationStatus: 'DISPUTED',
    severity: 'MEDIUM',
    organisationSlug: 'zeebries-retail',
    threatActorSlug: 'lockbit',
    city: 'Bruges',
    province: 'West Flanders',
    latitude: 51.2093,
    longitude: 3.2247,
    daysAgo: 112,
    discoveredOffsetDays: 2,
    featured: false,
    dataClaimed: true,
    dataVolume: '12 GB',
    servicesImpacted: null,
    peopleImpacted: 31000,
    peopleImpactedBasis: 'CLAIMED',
    dataTypes: ['full-name', 'email-address', 'purchase-history'],
    claimSignals: ['organisation-denies', 'recycled-data', 'no-evidence-published'],
    tags: ['retail', 'disputed claim'],
    sources: [
      { sourceSlug: 'ransomware-live', url: ex('claim-zeebries'), title: 'Leak-site listing recorded', isPrimary: true },
      { sourceSlug: 'manual', url: ex('zeebries-denial'), title: 'Company denial', isPrimary: false },
    ],
  },
  {
    slug: 'meridiaan-logistics-supply-chain-2025',
    title: 'Supply-chain compromise affects Meridiaan Logistics customs software',
    shortDescription:
      'A compromised update of a customs declaration tool affected several Belgian forwarders.',
    description:
      'The vendor published a fixed release. Investigations indicated limited data access and no ransomware deployment.',
    incidentType: 'SUPPLY_CHAIN',
    verificationStatus: 'RESOLVED',
    severity: 'MEDIUM',
    organisationSlug: 'meridiaan-logistics',
    threatActorSlug: null,
    city: 'Antwerp',
    province: 'Antwerp',
    latitude: 51.2194,
    longitude: 4.4025,
    daysAgo: 168,
    discoveredOffsetDays: 6,
    featured: false,
    dataClaimed: false,
    dataVolume: null,
    servicesImpacted: 'Customs declaration workflow',
    peopleImpacted: null,
    peopleImpactedBasis: null,
    dataTypes: ['invoice-data', 'company-number'],
    claimSignals: [],
    tags: ['supply chain', 'logistics'],
    sources: [
      { sourceSlug: 'ccb-advisories', url: ex('supplychain-advisory'), title: 'National advisory', isPrimary: true },
    ],
  },
  {
    slug: 'banque-ardenne-account-compromise',
    title: 'Employee account compromise at Banque Ardenne',
    shortDescription:
      'A successful phishing attempt gave attackers access to an internal mailbox for about 36 hours.',
    description:
      'The bank reset credentials, enforced hardware tokens on the affected group and reported no customer data loss.',
    incidentType: 'ACCOUNT_COMPROMISE',
    verificationStatus: 'CONFIRMED',
    severity: 'LOW',
    organisationSlug: 'banque-ardenne',
    threatActorSlug: null,
    city: 'Namur',
    province: 'Namur',
    latitude: 50.4674,
    longitude: 4.872,
    daysAgo: 205,
    discoveredOffsetDays: 1,
    featured: false,
    dataClaimed: false,
    dataVolume: null,
    servicesImpacted: null,
    peopleImpacted: null,
    peopleImpactedBasis: null,
    dataTypes: ['professional-email', 'communications'],
    claimSignals: [],
    tags: ['finance', 'mfa'],
    sources: [
      { sourceSlug: 'manual', url: ex('ardenne-account'), title: 'Internal disclosure relayed by press', isPrimary: true },
    ],
  },
  {
    slug: 'hogeschool-de-schelde-cl0p-mft',
    title: 'Hogeschool De Schelde caught in managed file transfer campaign',
    shortDescription:
      'The institution appeared on an extortion portal after mass exploitation of a file-transfer product.',
    description:
      'The institution confirmed use of the affected product and stated that the exposed archive contained administrative documents.',
    incidentType: 'VULNERABILITY_EXPLOITATION',
    verificationStatus: 'CONFIRMED',
    severity: 'HIGH',
    organisationSlug: 'hogeschool-de-schelde',
    threatActorSlug: 'cl0p',
    city: 'Ghent',
    province: 'East Flanders',
    latitude: 51.0543,
    longitude: 3.7174,
    daysAgo: 248,
    discoveredOffsetDays: 8,
    featured: false,
    dataClaimed: true,
    dataVolume: '4 GB',
    servicesImpacted: null,
    peopleImpacted: 3800,
    peopleImpactedBasis: 'ESTIMATED',
    dataTypes: ['full-name', 'professional-email', 'internal-document', 'contract'],
    claimSignals: [],
    tags: ['education', 'mft', 'mass exploitation'],
    sources: [
      { sourceSlug: 'ccb-advisories', url: ex('mft-advisory'), title: 'National advisory on the vulnerability', isPrimary: true },
      { sourceSlug: 'bleepingcomputer', url: ex('mft-press'), title: 'Security press coverage', isPrimary: false },
    ],
  },
  {
    slug: 'novatek-industries-infostealer',
    title: 'Infostealer infections expose Novatek supplier portal credentials',
    shortDescription:
      'Credentials for a supplier portal surfaced in infostealer logs traded on criminal markets.',
    description:
      'The company invalidated the affected credentials. No intrusion was confirmed as a result of the exposure.',
    incidentType: 'MALWARE',
    verificationStatus: 'REPORTED',
    severity: 'LOW',
    organisationSlug: 'novatek-industries',
    threatActorSlug: null,
    city: 'Kortrijk',
    province: 'West Flanders',
    latitude: 50.8279,
    longitude: 3.2649,
    daysAgo: 301,
    discoveredOffsetDays: 12,
    featured: false,
    dataClaimed: false,
    dataVolume: null,
    servicesImpacted: null,
    peopleImpacted: null,
    peopleImpactedBasis: null,
    dataTypes: ['username', 'password-plaintext', 'session-token'],
    claimSignals: ['independent-reporting'],
    tags: ['infostealer', 'credentials'],
    sources: [
      { sourceSlug: 'bleepingcomputer', url: ex('infostealer-report'), title: 'Vendor research report', isPrimary: true },
    ],
  },
  {
    slug: 'gemeente-varenbeek-ddos-2025',
    title: 'Municipal websites in Antwerp province hit by short DDoS burst',
    shortDescription:
      'Several municipal sites, including Varenbeek, were unreachable for about 40 minutes.',
    description:
      'Mitigation was applied by the hosting provider. No data was affected and services returned the same afternoon.',
    incidentType: 'DDOS',
    verificationStatus: 'RESOLVED',
    severity: 'INFO',
    organisationSlug: 'gemeente-varenbeek',
    threatActorSlug: null,
    city: 'Mechelen',
    province: 'Antwerp',
    latitude: 51.0259,
    longitude: 4.4776,
    daysAgo: 358,
    discoveredOffsetDays: 0,
    featured: false,
    dataClaimed: false,
    dataVolume: null,
    servicesImpacted: 'Public websites',
    peopleImpacted: null,
    peopleImpactedBasis: null,
    dataTypes: [],
    claimSignals: [],
    tags: ['ddos', 'local government'],
    sources: [
      { sourceSlug: 'manual', url: ex('ddos-municipal'), title: 'Provincial press coverage', isPrimary: true },
    ],
  },
];
