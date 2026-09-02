/**
 * Deterministic Belgium detection dictionaries (spec §10).
 *
 * Nothing here is machine-learned: every entry is a literal the rules engine
 * matches on word boundaries. Editing this file is the supported way to tune
 * recall — the scoring logic itself never hard-codes a keyword.
 */

/** Country designations in the four working languages. */
export const COUNTRY_KEYWORDS = [
  'Belgium',
  'Belgique',
  'België',
  'Belgien',
  'Belgian',
  'Belge',
  'Belgische',
  'Belgisch',
] as const;

/** Cities and municipalities, including FR/NL exonym pairs. */
export const CITY_KEYWORDS = [
  'Brussels',
  'Bruxelles',
  'Brussel',
  'Antwerp',
  'Antwerpen',
  'Anvers',
  'Ghent',
  'Gent',
  'Gand',
  'Charleroi',
  'Liège',
  'Luik',
  'Namur',
  'Namen',
  'Leuven',
  'Louvain',
  'Mons',
  'Bergen',
  'Hasselt',
  'Bruges',
  'Brugge',
  'Mechelen',
  'Malines',
  'Aalst',
  'Alost',
  'Kortrijk',
  'Courtrai',
  'Ostend',
  'Oostende',
  'Tournai',
  'Doornik',
  'Genk',
  'Seraing',
  'Roeselare',
  'Verviers',
  'Mouscron',
  'Beveren',
  'Dendermonde',
  'Sint-Niklaas',
  'Turnhout',
  'Vilvoorde',
  'Wavre',
  'Arlon',
  'Eupen',
  'Ieper',
  'Ypres',
  'Waterloo',
  'Zaventem',
  'Schaerbeek',
  'Anderlecht',
  'Molenbeek',
  'Ixelles',
  'Elsene',
  'Uccle',
  'Ukkel',
] as const;

/** Provinces and regions. */
export const REGION_KEYWORDS = [
  'Flanders',
  'Vlaanderen',
  'Flandre',
  'Wallonia',
  'Wallonie',
  'Wallonië',
  'Brussels-Capital',
  'Région bruxelloise',
  'Brussels Hoofdstedelijk',
  'West Flanders',
  'West-Vlaanderen',
  'Flandre-Occidentale',
  'East Flanders',
  'Oost-Vlaanderen',
  'Flandre-Orientale',
  'Flemish Brabant',
  'Vlaams-Brabant',
  'Brabant flamand',
  'Walloon Brabant',
  'Brabant wallon',
  'Waals-Brabant',
  'Hainaut',
  'Henegouwen',
  'Limburg',
  'Limbourg',
  'Luxembourg province',
] as const;

/**
 * Institution and public-body vocabulary. Weaker on its own than a country or
 * city hit, so the scorer gives it fewer points.
 */
export const INSTITUTION_KEYWORDS = [
  'CCB',
  'Centre for Cybersecurity Belgium',
  'Centre pour la Cybersécurité Belgique',
  'Centrum voor Cybersecurity België',
  'CERT.be',
  'Safeonweb',
  'Federal Public Service',
  'Service public fédéral',
  'Federale Overheidsdienst',
  'SPF Intérieur',
  'FOD Binnenlandse Zaken',
  'CPAS',
  'OCMW',
  'commune',
  'gemeente',
  'Vlaamse overheid',
  'Fédération Wallonie-Bruxelles',
  'Belgian government',
  'Gouvernement belge',
  'Belgische regering',
  'Belnet',
  'Proximus',
  'Bpost',
  'SNCB',
  'NMBS',
  'De Lijn',
  'STIB',
  'MIVB',
  'TEC',
  'Brussels Airport',
  'Port of Antwerp',
  'Haven van Antwerpen',
  'Febelfin',
  'Elia',
  'Engie Electrabel',
  'KU Leuven',
  'UGent',
  'ULB',
  'UCLouvain',
  'VUB',
  'UAntwerpen',
  'ULiège',
  'UZ Leuven',
  'UZ Gent',
  'CHU',
  'AZ Sint',
  'Colruyt',
  'Delhaize',
  'KBC',
  'Belfius',
  'BNP Paribas Fortis',
  'ING België',
  'Solvay',
  'UCB',
  'Umicore',
  'Barco',
  'Bekaert',
  'AB InBev',
] as const;

/**
 * Contexts that strongly suggest the article is about another country even when
 * a Belgian-looking token appears (e.g. "New Brussels, Wisconsin").
 */
export const FOREIGN_CONTEXT_KEYWORDS = [
  'Netherlands only',
  'France only',
  'United States',
  'U.S. state',
  'Wisconsin',
  'Ontario',
  'New Brussels',
  'Berlin, Germany',
  'Luxembourg City',
] as const;

/** TLDs that make an item Belgian on domain evidence alone. */
export const BELGIAN_DOMAIN_PATTERNS = ['.be', '.brussels', '.vlaanderen'] as const;

export const BELGIUM_COUNTRY_CODES = ['BE', 'BEL'] as const;

/** Rule weights (spec §12). Kept as data so the admin can explain a score. */
export const SCORE_WEIGHTS = {
  countryCode: 50,
  belgianDomain: 30,
  cityInTitle: 25,
  cityInBody: 12,
  countryInTitle: 20,
  countryInBody: 10,
  region: 12,
  knownOrganisation: 15,
  foreignContext: -25,
} as const;

export const SCORE_MAX = 100;
