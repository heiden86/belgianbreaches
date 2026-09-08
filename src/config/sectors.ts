import type { Locale } from '@/i18n/config';

/**
 * Controlled vocabulary of sectors.
 *
 * `organizations.sector` has always been free text, and it has already drifted:
 * the database holds both "Legal services" and "Professional services" where
 * the vocabulary declares one "Legal & Professional services", and the
 * ransomware.live connector supplies its own wording again ("Retail &
 * E-Commerce", "Professional Services"). That was tolerable while a sector was
 * only a filter chip. It stops being tolerable the moment a sector becomes a
 * URL and a page that claims to show *every* incident in it — two spellings
 * would silently split one sector into two half-empty pages.
 *
 * So each sector gets a stable slug, its three labels, and the aliases seen in
 * real data. `sectorFromLabel()` folds a stored value onto a slug;
 * `labelsForSector()` expands a slug back to every spelling to match in SQL.
 * Nothing is rewritten in the database: an alias list is reversible and a
 * migration that guesses is not.
 */

export interface SectorDefinition {
  slug: string;
  labelEn: string;
  labelFr: string;
  labelNl: string;
  /**
   * Every stored spelling that means this sector, canonical label included.
   * Compared case-insensitively after trimming.
   */
  aliases: string[];
}

export const SECTOR_DEFINITIONS: SectorDefinition[] = [
  {
    slug: 'public-administration',
    labelEn: 'Public administration',
    labelFr: 'Administration publique',
    labelNl: 'Openbaar bestuur',
    aliases: [
      'Public administration',
      'Government',
      'Public sector',
      'Government & Public Sector',
      'Government and administrations',
      'Government & Defense',
    ],
  },
  {
    slug: 'healthcare',
    labelEn: 'Healthcare',
    labelFr: 'Santé',
    labelNl: 'Gezondheidszorg',
    aliases: ['Healthcare', 'Health', 'Hospitals & Healthcare', 'Health Care', 'Healthcare services'],
  },
  {
    slug: 'education',
    labelEn: 'Education',
    labelFr: 'Enseignement',
    labelNl: 'Onderwijs',
    aliases: ['Education', 'Education & Research', 'Higher education'],
  },
  {
    slug: 'finance',
    labelEn: 'Finance',
    labelFr: 'Finance',
    labelNl: 'Financiën',
    aliases: ['Finance', 'Financial Services', 'Banking', 'Insurance'],
  },
  {
    slug: 'technology',
    labelEn: 'Technology',
    labelFr: 'Technologie',
    labelNl: 'Technologie',
    aliases: [
      'Technology',
      'Technologies',
      'IT Services',
      'Information Technologies Consulting',
      'Software',
      'Telecommunications & Technology',
    ],
  },
  {
    slug: 'manufacturing',
    labelEn: 'Manufacturing',
    labelFr: 'Industrie',
    labelNl: 'Industrie',
    aliases: ['Manufacturing', 'Industrial', 'Industrials', 'Production'],
  },
  {
    slug: 'retail',
    labelEn: 'Retail',
    labelFr: 'Commerce de détail',
    labelNl: 'Detailhandel',
    aliases: ['Retail', 'Retail & E-Commerce', 'Retail (distribution)', 'E-Commerce', 'Wholesale'],
  },
  {
    slug: 'transport-logistics',
    labelEn: 'Transport & Logistics',
    labelFr: 'Transport et logistique',
    labelNl: 'Transport en logistiek',
    aliases: ['Transport & Logistics', 'Transportation', 'Transport', 'Logistics', 'Shipping'],
  },
  {
    slug: 'energy-utilities',
    labelEn: 'Energy & Utilities',
    labelFr: 'Énergie et services publics',
    labelNl: 'Energie en nutsvoorzieningen',
    aliases: ['Energy & Utilities', 'Energy', 'Utilities'],
  },
  {
    slug: 'telecom',
    labelEn: 'Telecom',
    labelFr: 'Télécommunications',
    labelNl: 'Telecom',
    aliases: ['Telecom', 'Telecommunications'],
  },
  {
    slug: 'legal-professional',
    labelEn: 'Legal & Professional services',
    labelFr: 'Services juridiques et professionnels',
    labelNl: 'Juridische en zakelijke dienstverlening',
    aliases: [
      'Legal & Professional services',
      'Legal services',
      'Legal',
      'Professional services',
      'Consulting',
      'Business Services',
    ],
  },
  {
    slug: 'media',
    labelEn: 'Media',
    labelFr: 'Médias',
    labelNl: 'Media',
    aliases: ['Media', 'Media & Entertainment', 'Publishing'],
  },
  {
    slug: 'non-profit',
    labelEn: 'Non-profit',
    labelFr: 'Associatif',
    labelNl: 'Non-profit',
    aliases: ['Non-profit', 'Nonprofit', 'NGO', 'Associations'],
  },
  {
    slug: 'hospitality',
    labelEn: 'Hospitality',
    labelFr: 'Horeca et tourisme',
    labelNl: 'Horeca en toerisme',
    aliases: ['Hospitality', 'Hotels', 'Tourism', 'Food & Beverage'],
  },
  {
    slug: 'construction',
    labelEn: 'Construction',
    labelFr: 'Construction',
    labelNl: 'Bouw',
    aliases: ['Construction', 'Real Estate', 'Engineering & Construction'],
  },
  {
    slug: 'agriculture-food',
    labelEn: 'Agriculture & Food Production',
    labelFr: 'Agriculture et production alimentaire',
    labelNl: 'Landbouw en voedselproductie',
    aliases: ['Agriculture & Food Production', 'Agriculture and Food Production', 'Food Production'],
  },
  {
    slug: 'other',
    labelEn: 'Other',
    labelFr: 'Autre',
    labelNl: 'Andere',
    aliases: ['Other', 'Unknown', 'Not Found', 'Miscellaneous'],
  },
];

const BY_SLUG = new Map(SECTOR_DEFINITIONS.map((sector) => [sector.slug, sector]));

/** Alias (lowercased) → slug. Built once; aliases are unique by construction. */
const BY_ALIAS = new Map<string, string>(
  SECTOR_DEFINITIONS.flatMap((sector) =>
    sector.aliases.map((alias) => [alias.trim().toLowerCase(), sector.slug] as const),
  ),
);

export function sectorBySlug(slug: string): SectorDefinition | null {
  return BY_SLUG.get(slug) ?? null;
}

/** Folds a stored sector string onto a slug, or null when nothing matches. */
export function sectorFromLabel(value: string | null | undefined): string | null {
  if (!value) return null;
  return BY_ALIAS.get(value.trim().toLowerCase()) ?? null;
}

/**
 * Every spelling a sector may be stored under.
 *
 * Used to build the SQL `in (…)` for a sector page, which is why the canonical
 * label has to appear in its own alias list — a sector whose page missed its
 * own canonical rows would be the worst possible bug here.
 */
export function labelsForSector(slug: string): string[] {
  return BY_SLUG.get(slug)?.aliases ?? [];
}

export function sectorLabel(sector: SectorDefinition, locale: Locale): string {
  if (locale === 'fr') return sector.labelFr;
  if (locale === 'nl') return sector.labelNl;
  return sector.labelEn;
}

/** Label for a raw stored value, falling back to the value itself. */
export function labelForStoredSector(value: string | null, locale: Locale): string | null {
  if (!value) return null;
  const slug = sectorFromLabel(value);
  const definition = slug ? BY_SLUG.get(slug) : null;
  return definition ? sectorLabel(definition, locale) : value;
}
