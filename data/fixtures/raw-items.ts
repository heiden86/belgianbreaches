/**
 * DEMONSTRATION FIXTURES — raw inbox items.
 *
 * These populate /admin/inbox so the triage workflow, the score breakdown and
 * the duplicate warnings are demonstrable before the first real ingestion run.
 * Scores are recomputed by the seed script with the real scoring engine, so the
 * numbers shown in the admin are genuine outputs, not invented values.
 */

export interface RawItemFixture {
  sourceSlug: string;
  externalId: string;
  title: string;
  description: string;
  url: string;
  domain: string;
  countryCode: string | null;
  language: string;
  daysAgo: number;
  status: 'NEW' | 'IGNORED' | 'IRRELEVANT';
  rawPayload?: Record<string, unknown>;
}

const demo = (path: string): string => `https://example.org/belgianbreaches-demo/${path}`;

export const RAW_ITEM_FIXTURES: RawItemFixture[] = [
  {
    sourceSlug: 'ransomware-live',
    externalId: 'qilin:Meridiaan Logistics NV:demo-1',
    title: 'Meridiaan Logistics NV listed by qilin',
    description:
      'qilin claims to have compromised Meridiaan Logistics NV. Claim not independently verified.',
    url: demo('inbox/claim-meridiaan'),
    domain: 'example.org',
    countryCode: 'BE',
    language: 'en',
    daysAgo: 1,
    status: 'NEW',
    rawPayload: { group_name: 'qilin', victim: 'Meridiaan Logistics NV', country: 'BE', activity: 'Transportation' },
  },
  {
    sourceSlug: 'ransomware-live',
    externalId: 'akira:Novatek Industries:demo-2',
    title: 'Novatek Industries listed by akira',
    description: 'akira claims to have compromised Novatek Industries. Claim not independently verified.',
    url: demo('inbox/claim-novatek'),
    domain: 'example.org',
    countryCode: 'BE',
    language: 'en',
    daysAgo: 2,
    status: 'NEW',
    rawPayload: { group_name: 'akira', victim: 'Novatek Industries', country: 'BE', activity: 'Manufacturing' },
  },
  {
    sourceSlug: 'ccb-news',
    externalId: 'demo-ccb-nis2',
    title: 'New communication for Belgian NIS2 essential entities',
    description:
      'The Centre for Cybersecurity Belgium has issued a communication to Belgian essential entities regarding their conformity assessment obligations.',
    url: demo('inbox/ccb-nis2'),
    domain: 'ccb.belgium.be',
    countryCode: 'BE',
    language: 'en',
    daysAgo: 3,
    status: 'NEW',
  },
  {
    sourceSlug: 'ccb-advisories',
    externalId: 'demo-advisory-vpn',
    title: 'Warning: critical vulnerability in a widely deployed VPN appliance, patch immediately',
    description:
      'A critical authentication bypass is being exploited in the wild. Organisations in Belgium are advised to patch without delay.',
    url: demo('inbox/advisory-vpn'),
    domain: 'ccb.belgium.be',
    countryCode: 'BE',
    language: 'en',
    daysAgo: 3,
    status: 'NEW',
  },
  {
    sourceSlug: 'ccb-advisories',
    externalId: 'demo-advisory-mail',
    title: 'Warning: high severity vulnerabilities in a mail transfer agent',
    description: 'Multiple vulnerabilities allow remote code execution. Patches are available.',
    url: demo('inbox/advisory-mail'),
    domain: 'ccb.belgium.be',
    countryCode: 'BE',
    language: 'en',
    daysAgo: 5,
    status: 'NEW',
  },
  {
    sourceSlug: 'safeonweb',
    externalId: 'demo-safeonweb-phishing',
    title: 'Beware of fake bank messages circulating in Belgium this week',
    description:
      'A wave of SMS messages impersonating Belgian banks asks recipients to reactivate their card. Do not click the links.',
    url: demo('inbox/safeonweb-phishing'),
    domain: 'safeonweb.be',
    countryCode: 'BE',
    language: 'en',
    daysAgo: 4,
    status: 'NEW',
  },
  {
    sourceSlug: 'safeonweb',
    externalId: 'demo-safeonweb-parcel',
    title: 'Fake parcel delivery messages target Belgian consumers',
    description: 'Fraudulent delivery notifications ask for a small payment to release a parcel.',
    url: demo('inbox/safeonweb-parcel'),
    domain: 'safeonweb.be',
    countryCode: 'BE',
    language: 'en',
    daysAgo: 6,
    status: 'NEW',
  },
  {
    sourceSlug: 'bleepingcomputer',
    externalId: 'demo-press-hospital',
    title: 'Hospital in Liège switches to paper records after cyber incident',
    description:
      'A hospital in Liège, Belgium moved to paper processes for two days following a cyber incident affecting its patient record system.',
    url: demo('inbox/press-hospital'),
    domain: 'example.org',
    countryCode: null,
    language: 'en',
    daysAgo: 8,
    status: 'NEW',
  },
  {
    sourceSlug: 'bleepingcomputer',
    externalId: 'demo-press-hospital-dup',
    title: 'Liège hospital reverts to paper records following cyber incident',
    description:
      'Following a cyber incident, a Belgian hospital in Liège reverted to paper record keeping for two days.',
    url: demo('inbox/press-hospital-2'),
    domain: 'example.org',
    countryCode: null,
    language: 'en',
    daysAgo: 8,
    status: 'NEW',
  },
  {
    sourceSlug: 'bleepingcomputer',
    externalId: 'demo-press-municipality',
    title: 'Belgian municipality restores services after ransomware attack',
    description:
      'A municipality in the province of Antwerp restored counter services from backups one week after a ransomware attack.',
    url: demo('inbox/press-municipality'),
    domain: 'example.org',
    countryCode: null,
    language: 'en',
    daysAgo: 20,
    status: 'NEW',
  },
  {
    sourceSlug: 'bleepingcomputer',
    externalId: 'demo-press-brussels-ddos',
    title: 'Hacktivist campaign briefly knocks Brussels civic sites offline',
    description: 'Several websites in Brussels were unreachable for about 90 minutes.',
    url: demo('inbox/press-brussels-ddos'),
    domain: 'example.org',
    countryCode: null,
    language: 'en',
    daysAgo: 57,
    status: 'NEW',
  },
  {
    sourceSlug: 'bleepingcomputer',
    externalId: 'demo-press-university',
    title: 'Researcher reports exposed student records at a Ghent institution',
    description:
      'A misconfigured application at a Ghent university college exposed enrolment records for several weeks.',
    url: demo('inbox/press-university'),
    domain: 'example.org',
    countryCode: null,
    language: 'en',
    daysAgo: 33,
    status: 'NEW',
  },
  {
    sourceSlug: 'bleepingcomputer',
    externalId: 'demo-press-energy',
    title: 'Grid operator in Limburg detects corporate network intrusion',
    description:
      'A Belgian distribution grid operator said its operational technology environment was unaffected.',
    url: demo('inbox/press-energy'),
    domain: 'example.org',
    countryCode: null,
    language: 'en',
    daysAgo: 75,
    status: 'NEW',
  },
  {
    sourceSlug: 'bleepingcomputer',
    externalId: 'demo-press-retail-denial',
    title: 'Bruges retail group denies ransomware claim',
    description:
      'The company says the data published on a leak site originates from a former supplier, not from its own systems.',
    url: demo('inbox/press-retail-denial'),
    domain: 'example.org',
    countryCode: null,
    language: 'en',
    daysAgo: 111,
    status: 'NEW',
  },
  {
    sourceSlug: 'bleepingcomputer',
    externalId: 'demo-press-mft',
    title: 'Mass exploitation of a file transfer product hits European institutions',
    description:
      'Victims across Europe, including a university college in Ghent, appeared on an extortion portal.',
    url: demo('inbox/press-mft'),
    domain: 'example.org',
    countryCode: null,
    language: 'en',
    daysAgo: 247,
    status: 'NEW',
  },
  {
    sourceSlug: 'bleepingcomputer',
    externalId: 'demo-press-us-only',
    title: 'United States healthcare provider discloses ransomware attack',
    description:
      'A provider in the United States disclosed an attack affecting three hospitals. No European operations are involved.',
    url: demo('inbox/press-us'),
    domain: 'example.org',
    countryCode: null,
    language: 'en',
    daysAgo: 5,
    status: 'IRRELEVANT',
  },
  {
    sourceSlug: 'bleepingcomputer',
    externalId: 'demo-press-generic-patch',
    title: 'Vendor releases monthly patch bundle',
    description: 'The vendor addressed 63 vulnerabilities in its monthly release.',
    url: demo('inbox/press-patch'),
    domain: 'example.org',
    countryCode: null,
    language: 'en',
    daysAgo: 7,
    status: 'IGNORED',
  },
  {
    sourceSlug: 'ransomware-live',
    externalId: 'lockbit:Zeebries Retail Group:demo-3',
    title: 'Zeebries Retail Group listed by lockbit',
    description: 'lockbit claims to have compromised Zeebries Retail Group. Claim not independently verified.',
    url: demo('inbox/claim-zeebries'),
    domain: 'example.org',
    countryCode: 'BE',
    language: 'en',
    daysAgo: 110,
    status: 'NEW',
    rawPayload: { group_name: 'lockbit', victim: 'Zeebries Retail Group', country: 'BE', activity: 'Retail' },
  },
  {
    sourceSlug: 'ransomware-live',
    externalId: 'black-basta:Gemeente Varenbeek:demo-4',
    title: 'Gemeente Varenbeek listed by black basta',
    description:
      'black basta claims to have compromised Gemeente Varenbeek. Claim not independently verified.',
    url: demo('inbox/claim-varenbeek'),
    domain: 'example.org',
    countryCode: 'BE',
    language: 'en',
    daysAgo: 22,
    status: 'NEW',
    rawPayload: { group_name: 'black basta', victim: 'Gemeente Varenbeek', country: 'BE', activity: 'Public Sector' },
  },
  {
    sourceSlug: 'ccb-news',
    externalId: 'demo-ccb-report',
    title: 'Annual cybersecurity report published for Belgium',
    description:
      'The annual report describes the threat landscape observed in Belgium over the past year.',
    url: demo('inbox/ccb-report'),
    domain: 'ccb.belgium.be',
    countryCode: 'BE',
    language: 'en',
    daysAgo: 30,
    status: 'NEW',
  },
];
