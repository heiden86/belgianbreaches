/**
 * DEMONSTRATION FIXTURES — fictional organisations.
 * See data/fixtures/README.md. None of these entities exist.
 */

export interface OrganizationFixture {
  slug: string;
  name: string;
  legalName: string | null;
  website: string | null;
  domain: string | null;
  sector: string;
  city: string;
  province: string;
  latitude: number;
  longitude: number;
  description: string;
}

export const ORGANIZATION_FIXTURES: OrganizationFixture[] = [
  {
    slug: 'meridiaan-logistics',
    name: 'Meridiaan Logistics NV',
    legalName: 'Meridiaan Logistics NV',
    website: null,
    domain: 'meridiaan-logistics.example.be',
    sector: 'Transport & Logistics',
    city: 'Antwerp',
    province: 'Antwerp',
    latitude: 51.2194,
    longitude: 4.4025,
    description:
      'Fictional freight forwarder operating around the Antwerp port area. Demonstration fixture.',
  },
  {
    slug: 'clinique-saint-remy',
    name: 'Clinique Saint-Rémy',
    legalName: 'ASBL Clinique Saint-Rémy',
    website: null,
    domain: 'saint-remy.example.be',
    sector: 'Healthcare',
    city: 'Liège',
    province: 'Liège',
    latitude: 50.6326,
    longitude: 5.5797,
    description: 'Fictional regional hospital used to demonstrate healthcare incidents.',
  },
  {
    slug: 'gemeente-varenbeek',
    name: 'Gemeente Varenbeek',
    legalName: 'Gemeentebestuur Varenbeek',
    website: null,
    domain: 'varenbeek.example.be',
    sector: 'Public administration',
    city: 'Mechelen',
    province: 'Antwerp',
    latitude: 51.0259,
    longitude: 4.4776,
    description: 'Fictional Flemish municipality. Demonstration fixture.',
  },
  {
    slug: 'hogeschool-de-schelde',
    name: 'Hogeschool De Schelde',
    legalName: 'Hogeschool De Schelde vzw',
    website: null,
    domain: 'deschelde.example.be',
    sector: 'Education',
    city: 'Ghent',
    province: 'East Flanders',
    latitude: 51.0543,
    longitude: 3.7174,
    description: 'Fictional university college used for education-sector examples.',
  },
  {
    slug: 'banque-ardenne',
    name: 'Banque Ardenne SA',
    legalName: 'Banque Ardenne SA',
    website: null,
    domain: 'banque-ardenne.example.be',
    sector: 'Finance',
    city: 'Namur',
    province: 'Namur',
    latitude: 50.4674,
    longitude: 4.872,
    description: 'Fictional regional bank. Demonstration fixture.',
  },
  {
    slug: 'novatek-industries',
    name: 'Novatek Industries',
    legalName: 'Novatek Industries BV',
    website: null,
    domain: 'novatek.example.be',
    sector: 'Manufacturing',
    city: 'Kortrijk',
    province: 'West Flanders',
    latitude: 50.8279,
    longitude: 3.2649,
    description: 'Fictional industrial components manufacturer. Demonstration fixture.',
  },
  {
    slug: 'brussels-data-collective',
    name: 'Brussels Data Collective',
    legalName: 'Brussels Data Collective ASBL',
    website: null,
    domain: 'bdc.example.brussels',
    sector: 'Technology',
    city: 'Brussels',
    province: 'Brussels-Capital',
    latitude: 50.8503,
    longitude: 4.3517,
    description: 'Fictional civic technology non-profit. Demonstration fixture.',
  },
  {
    slug: 'energieweb-limburg',
    name: 'Energieweb Limburg',
    legalName: 'Energieweb Limburg CV',
    website: null,
    domain: 'energieweb.example.be',
    sector: 'Energy & Utilities',
    city: 'Hasselt',
    province: 'Limburg',
    latitude: 50.9307,
    longitude: 5.3378,
    description: 'Fictional regional grid operator. Demonstration fixture.',
  },
  {
    slug: 'cpas-de-thuin-nord',
    name: 'CPAS de Thuin-Nord',
    legalName: 'Centre Public d’Action Sociale de Thuin-Nord',
    website: null,
    domain: 'cpas-thuinnord.example.be',
    sector: 'Public administration',
    city: 'Charleroi',
    province: 'Hainaut',
    latitude: 50.4108,
    longitude: 4.4446,
    description: 'Fictional public social welfare centre. Demonstration fixture.',
  },
  {
    slug: 'zeebries-retail',
    name: 'Zeebries Retail Group',
    legalName: 'Zeebries Retail Group NV',
    website: null,
    domain: 'zeebries.example.be',
    sector: 'Retail',
    city: 'Bruges',
    province: 'West Flanders',
    latitude: 51.2093,
    longitude: 3.2247,
    description: 'Fictional retail chain operating along the coast. Demonstration fixture.',
  },
];
