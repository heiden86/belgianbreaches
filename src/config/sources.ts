import type { SourceType, TrustLevel } from '@/types';

/**
 * Source catalogue (spec §9 + §34).
 *
 * These entries seed the `sources` table. After the first seed the database is
 * authoritative: the admin can add, edit and disable sources at runtime without
 * touching this file. No business logic ever reads a URL from here directly —
 * it always goes through the stored Source row.
 */
export interface SourceDefinition {
  slug: string;
  name: string;
  type: SourceType;
  connector: string;
  feedUrl: string | null;
  baseUrl: string | null;
  language: string | null;
  country: string | null;
  trustLevel: TrustLevel;
  /** Minutes. */
  pollInterval: number;
  enabled: boolean;
  description: string;
  config?: Record<string, unknown>;
}

const env = (key: string, fallback: string): string => {
  const value = process.env[key];
  return value && value.trim().length > 0 ? value.trim() : fallback;
};

export const DEFAULT_SOURCES: SourceDefinition[] = [
  {
    slug: 'ccb-news',
    name: 'CCB News',
    type: 'rss',
    connector: 'rss',
    feedUrl: env('CCB_NEWS_RSS_URL', 'https://ccb.belgium.be/news.xml'),
    baseUrl: 'https://ccb.belgium.be',
    language: 'en',
    country: 'BE',
    trustLevel: 'OFFICIAL',
    pollInterval: 30,
    enabled: true,
    description:
      'Official news feed of the Centre for Cybersecurity Belgium: national announcements, reports and significant events.',
    config: { bypassBelgiumFilter: true },
  },
  {
    slug: 'ccb-advisories',
    name: 'CCB Advisories',
    type: 'rss',
    connector: 'rss',
    feedUrl: env('CCB_ADVISORIES_RSS_URL', 'https://ccb.belgium.be/advisories.xml'),
    baseUrl: 'https://ccb.belgium.be',
    language: 'en',
    country: 'BE',
    trustLevel: 'OFFICIAL',
    pollInterval: 30,
    enabled: true,
    description:
      'Technical advisories and vulnerability warnings published by the CCB / CERT.be. Advisories are alerts, not Belgian incidents — they feed the /alerts stream.',
    // Advisories are national alerts about products, not incidents affecting a
    // Belgian organisation. They bypass the Belgium relevance gate and are
    // routed to the alerts stream instead of the incident inbox (spec §9-B).
    config: { stream: 'alerts', bypassBelgiumFilter: true },
  },
  {
    slug: 'safeonweb',
    name: 'Safeonweb',
    type: 'rss',
    connector: 'rss',
    // The public documentation links /en/rss, but that endpoint currently
    // rejects non-interactive clients with 403. The XML endpoint is the
    // verified machine-readable feed and remains configurable through env.
    feedUrl: env('SAFEONWEB_RSS_URL', 'https://safeonweb.be/en/rss.xml'),
    baseUrl: 'https://safeonweb.be',
    language: 'en',
    country: 'BE',
    trustLevel: 'OFFICIAL',
    pollInterval: 60,
    enabled: true,
    description:
      'Public awareness feed of Safeonweb: phishing waves, fraud campaigns and data-leak warnings aimed at the Belgian population.',
    config: { stream: 'alerts', bypassBelgiumFilter: true },
  },
  {
    slug: 'apd-decisions',
    name: 'APD / GBA decisions',
    type: 'json',
    connector: 'apd',
    feedUrl: null,
    baseUrl: 'https://www.autoriteprotectiondonnees.be',
    language: 'fr',
    country: 'BE',
    trustLevel: 'OFFICIAL',
    // The authority publishes in bursts, not continuously, and their robots.txt
    // asks for a five-second crawl delay. Six hours is polite and loses nothing.
    pollInterval: 360,
    enabled: true,
    description:
      'Decisions of the Belgian Data Protection Authority. Regulatory outcomes, often years after the fact and frequently about something that was never a breach — they feed the /regulator stream, never the incident inbox.',
    /**
     * `regulator`, not `alerts`: an APD decision is neither a national warning
     * nor a Belgian incident, and mixing it into either would misrepresent both.
     * The Belgium gate is bypassed because the authority is Belgian by
     * definition and its titles rarely say so.
     */
    config: { stream: 'regulator', bypassBelgiumFilter: true, limit: 25 },
  },
  {
    slug: 'ransomware-live',
    name: 'ransomware.live',
    type: 'api',
    connector: 'ransomware-live',
    feedUrl: env('RANSOMWARE_API_URL', 'https://api.ransomware.live/v2'),
    baseUrl: 'https://www.ransomware.live',
    language: 'en',
    country: null,
    trustLevel: 'CRIMINAL_CLAIM',
    pollInterval: 30,
    enabled: true,
    description:
      'Aggregated ransomware leak-site claims. Only victims explicitly tagged BE are collected. Every item is stored as CLAIMED and never as CONFIRMED.',
    config: { countryCode: 'BE' },
  },
  {
    slug: 'ransomfeed',
    name: 'Ransomfeed',
    type: 'api',
    connector: 'ransomfeed',
    feedUrl: env('RANSOMFEED_API_URL', 'https://api.ransomfeed.it'),
    baseUrl: 'https://ransomfeed.it',
    language: 'en',
    country: 'BE',
    trustLevel: 'CRIMINAL_CLAIM',
    pollInterval: 60,
    enabled: true,
    description:
      'Ransomware leak-site claims collected by Ransomfeed. Server-side country filtering keeps Belgium only, from 2025 onward. Claims are never treated as confirmed incidents.',
    config: { since: '2025-01-01', limit: 1000 },
  },
  {
    slug: 'hibp-breaches',
    name: 'Have I Been Pwned',
    type: 'api',
    connector: 'hibp',
    feedUrl: env('HIBP_API_URL', 'https://haveibeenpwned.com/api/v3/breaches'),
    baseUrl: 'https://haveibeenpwned.com',
    language: 'en',
    country: null,
    trustLevel: 'HIGH',
    pollInterval: 360,
    enabled: true,
    description:
      'Public HIBP breach catalogue, attributed to Have I Been Pwned under CC BY 4.0. Only breaches dated since 2025 with explicit Belgian evidence are retained.',
    config: { since: '2025-01-01' },
  },
  {
    slug: 'databreaches',
    name: 'DataBreaches.net',
    type: 'rss',
    connector: 'databreaches',
    feedUrl: env('DATABREACHES_RSS_URL', 'https://databreaches.net/feed/'),
    baseUrl: 'https://databreaches.net',
    language: 'en',
    country: null,
    trustLevel: 'HIGH',
    pollInterval: 60,
    enabled: true,
    description:
      'Specialist data-breach reporting. Only feed items dated since 2025 that explicitly mention Belgium, a Belgian location, organisation or target domain are retained.',
    config: { since: '2025-01-01' },
  },
  {
    slug: 'leakix-belgium',
    name: 'LeakIX Belgium',
    type: 'api',
    connector: 'leakix',
    feedUrl: env('LEAKIX_API_URL', 'https://leakix.net/search'),
    baseUrl: 'https://leakix.net',
    language: 'en',
    country: 'BE',
    trustLevel: 'MEDIUM',
    pollInterval: 60,
    enabled: false,
    description:
      'Belgian exposure signals from LeakIX. Disabled until LEAKIX_API_KEY is configured. Signals feed alerts and are not counted as attacks or confirmed incidents.',
    config: { since: '2025-01-01', stream: 'alerts' },
  },
  {
    slug: 'vysion-belgium',
    name: 'Vysion Belgium',
    type: 'api',
    connector: 'vysion',
    feedUrl: env('VYSION_API_URL', 'https://api.vysion.ai/api/v2/victim/search'),
    baseUrl: 'https://vysion.ai',
    language: 'en',
    country: 'BE',
    trustLevel: 'CRIMINAL_CLAIM',
    pollInterval: 60,
    enabled: false,
    description:
      'Belgian ransomware-victim listings detected by Vysion. Disabled until VYSION_API_KEY is configured. Listings remain unverified criminal claims.',
    config: { since: '2025-01-01', limit: 1000 },
  },
  {
    slug: 'circl-misp',
    name: 'CIRCL MISP OSINT',
    type: 'json',
    connector: 'circl-misp',
    feedUrl: env('CIRCL_MISP_FEED_URL', 'https://www.circl.lu/doc/misp/feed-osint/manifest.json'),
    baseUrl: 'https://www.circl.lu',
    language: 'en',
    country: null,
    trustLevel: 'HIGH',
    pollInterval: 360,
    enabled: true,
    description:
      'Public CIRCL MISP OSINT event manifest. Only events since 2025 with explicit Belgian evidence are retained as technical alerts, never as incident statistics.',
    config: { since: '2025-01-01', stream: 'alerts' },
  },
  {
    slug: 'bleepingcomputer',
    name: 'BleepingComputer',
    type: 'rss',
    connector: 'rss',
    feedUrl: 'https://www.bleepingcomputer.com/feed/',
    baseUrl: 'https://www.bleepingcomputer.com',
    language: 'en',
    country: null,
    trustLevel: 'HIGH',
    pollInterval: 60,
    enabled: true,
    description:
      'Specialised security media. Filtered down to Belgium-relevant articles by the deterministic scoring engine.',
  },
  {
    slug: 'datanews',
    name: 'Data News',
    type: 'rss',
    connector: 'rss',
    feedUrl: 'https://datanews.knack.be/feed/',
    baseUrl: 'https://datanews.knack.be',
    language: 'nl',
    country: 'BE',
    trustLevel: 'HIGH',
    pollInterval: 60,
    enabled: false,
    description: 'Belgian Dutch-language IT press. Disabled by default — enable once the feed URL is validated.',
  },
  {
    slug: 'rtbf-info',
    name: 'RTBF Info',
    type: 'rss',
    connector: 'rss',
    feedUrl: 'https://rss.rtbf.be/article/rss/highlight_rtbfinfo_info.xml',
    baseUrl: 'https://www.rtbf.be',
    language: 'fr',
    country: 'BE',
    trustLevel: 'HIGH',
    pollInterval: 60,
    enabled: false,
    description:
      'Belgian French-language public broadcaster. Disabled by default — a general news feed produces a lot of noise until the keyword rules are tuned.',
  },
  {
    slug: 'manual',
    name: 'Manual entry',
    type: 'manual',
    connector: 'manual',
    feedUrl: null,
    baseUrl: null,
    language: null,
    country: 'BE',
    trustLevel: 'MEDIUM',
    pollInterval: 0,
    enabled: true,
    description: 'Incidents and sources entered by hand by an editor.',
  },
];

export const SOURCE_BY_SLUG = new Map(DEFAULT_SOURCES.map((s) => [s.slug, s]));
