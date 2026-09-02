/**
 * Threat-actor reference data.
 *
 * Unlike the incidents and organisations in this folder, these group names are
 * real, publicly documented ransomware brands — they are reference data, not
 * fictional demo rows. The *claims* attached to them in incidents.ts are the
 * fictional part. No leak-site address is stored (spec §27, §44).
 */

export interface ThreatActorFixture {
  slug: string;
  name: string;
  aliases: string[];
  description: string;
  externalReferences: string[];
  firstSeen: string;
}

export const THREAT_ACTOR_FIXTURES: ThreatActorFixture[] = [
  {
    slug: 'qilin',
    name: 'Qilin',
    aliases: ['Agenda'],
    description:
      'Ransomware-as-a-service operation active since 2022, known for double-extortion campaigns against healthcare, manufacturing and professional services across Europe.',
    externalReferences: ['https://attack.mitre.org/software/'],
    firstSeen: '2022-07-01',
  },
  {
    slug: 'lockbit',
    name: 'LockBit',
    aliases: ['LockBit 3.0', 'LockBit Black', 'LockBit5'],
    description:
      'Long-running affiliate ransomware brand. Repeatedly disrupted by law enforcement, repeatedly rebuilt under new version numbers.',
    externalReferences: ['https://www.cisa.gov/news-events/cybersecurity-advisories'],
    firstSeen: '2019-09-01',
  },
  {
    slug: 'akira',
    name: 'Akira',
    aliases: [],
    description:
      'Ransomware group that emerged in 2023, frequently entering networks through VPN appliances without multi-factor authentication.',
    externalReferences: ['https://www.cisa.gov/news-events/cybersecurity-advisories'],
    firstSeen: '2023-03-01',
  },
  {
    slug: 'cl0p',
    name: 'Cl0p',
    aliases: ['Clop', 'TA505'],
    description:
      'Extortion group best known for mass exploitation of managed file-transfer software rather than classic per-victim intrusions.',
    externalReferences: ['https://www.cisa.gov/news-events/cybersecurity-advisories'],
    firstSeen: '2019-02-01',
  },
  {
    slug: 'black-basta',
    name: 'Black Basta',
    aliases: [],
    description:
      'Double-extortion operation active since 2022, with a documented focus on European industrial and public-sector targets.',
    externalReferences: ['https://www.cisa.gov/news-events/cybersecurity-advisories'],
    firstSeen: '2022-04-01',
  },
];
