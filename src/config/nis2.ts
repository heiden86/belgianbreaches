import { SECTOR_DEFINITIONS, type SectorDefinition } from '@/config/sectors';
import type { Locale } from '@/i18n/config';

/**
 * NIS2 scope, read at the level it can honestly be read at.
 *
 * Directive (EU) 2022/2555 lists sectors in two annexes — Annex I "sectors of
 * high criticality", Annex II "other critical sectors" — and Belgium
 * transposed it in the law of 26 April 2024, in force since 18 October 2024,
 * with the CCB as national authority.
 *
 * What this file does NOT do is say that an organisation is a regulated entity.
 * It cannot: scope is decided per entity, by the size-cap rule (Article 2 §1
 * with Recommendation 2003/361/EC — broadly 50 staff or €10M turnover for an
 * important entity, 250 or €50M for an essential one) plus a list of exceptions
 * that catch small entities anyway, and Belgium's register of registered
 * entities is not public. We know the sector we recorded. We do not know an
 * organisation's headcount, its turnover, or whether the CCB has it on a list.
 *
 * So the tag is deliberately about the sector: "this sector appears in Annex I".
 * Every label follows that wording, and the caveat is rendered next to the tag
 * rather than buried on a methodology page — a reader who reads "NIS2" as
 * "regulated" would be wrong in both directions, and it is the organisation
 * being named who pays for that.
 *
 * `coverage` carries the second honesty problem. Annex II "Manufacturing" is
 * not all manufacturing; it is a handful of named divisions. Annex II
 * "Research" is research organisations and, by Recital 36, explicitly not
 * education as such. PARTIAL says the annex names sub-activities narrower than
 * the sector we store.
 */

export const NIS2_ANNEXES = ['I', 'II'] as const;
export type Nis2Annex = (typeof NIS2_ANNEXES)[number];

/**
 * MAPPED   — the annex heading covers what this sector means here.
 * PARTIAL  — the annex names sub-activities narrower than our sector.
 */
export type Nis2Coverage = 'MAPPED' | 'PARTIAL';

export interface Nis2Mapping {
  sectorSlug: string;
  annex: Nis2Annex;
  coverage: Nis2Coverage;
  /** The annex heading, in the directive's own three languages. */
  headingEn: string;
  headingFr: string;
  headingNl: string;
  /** What part of the sector the annex actually names. */
  scopeEn: string;
  scopeFr: string;
  scopeNl: string;
}

/**
 * Sectors deliberately left out, with the reason.
 *
 * Kept as data rather than as an absence, so the invariant test can insist that
 * every sector was decided about. A sector missing from both lists is a sector
 * nobody looked at, and this file would rather fail a test than quietly answer
 * "not covered" to a question it never considered.
 */
export const NIS2_OUT_OF_SCOPE: Record<string, { en: string; fr: string; nl: string }> = {
  retail: {
    en: 'Retail is not an annex sector. An online marketplace is, as an Annex II digital provider, but the shop itself is not.',
    fr: "Le commerce de détail ne figure pas aux annexes. Une place de marché en ligne y figure, comme fournisseur numérique de l'annexe II, mais pas le commerce lui-même.",
    nl: 'Detailhandel staat niet in de bijlagen. Een onlinemarktplaats wel, als digitale aanbieder in bijlage II, maar de winkel zelf niet.',
  },
  'legal-professional': {
    en: 'Legal and professional services are not an annex sector, however sensitive the files they hold.',
    fr: "Les services juridiques et professionnels ne figurent pas aux annexes, quelle que soit la sensibilité des dossiers qu'ils détiennent.",
    nl: 'Juridische en professionele diensten staan niet in de bijlagen, hoe gevoelig hun dossiers ook zijn.',
  },
  media: {
    en: 'Media are not an annex sector. NIS2 covers the networks they run on, not the publishing.',
    fr: "Les médias ne figurent pas aux annexes. NIS2 couvre les réseaux qu'ils utilisent, pas l'activité éditoriale.",
    nl: 'Media staan niet in de bijlagen. NIS2 dekt de netwerken waarop zij draaien, niet het publiceren zelf.',
  },
  'non-profit': {
    en: 'A non-profit is in scope through what it does, never through its legal form — a non-profit hospital is health, a non-profit club is nothing.',
    fr: "Une ASBL relève des annexes par son activité, jamais par sa forme juridique : un hôpital sans but lucratif relève de la santé, un club n'en relève pas.",
    nl: 'Een vzw valt onder de bijlagen door wat zij doet, nooit door haar rechtsvorm: een vzw-ziekenhuis is gezondheidszorg, een vzw-club is niets.',
  },
  hospitality: {
    en: 'Hospitality is not an annex sector.',
    fr: "L'horeca ne figure pas aux annexes.",
    nl: 'Horeca staat niet in de bijlagen.',
  },
  construction: {
    en: 'Construction is not an annex sector.',
    fr: 'La construction ne figure pas aux annexes.',
    nl: 'De bouwsector staat niet in de bijlagen.',
  },
  other: {
    en: 'The sector was not recorded precisely enough to place it in an annex.',
    fr: "Le secteur n'a pas été enregistré assez précisément pour être rattaché à une annexe.",
    nl: 'De sector is niet nauwkeurig genoeg vastgelegd om hem in een bijlage te plaatsen.',
  },
};

export const NIS2_MAPPINGS: Nis2Mapping[] = [
  {
    sectorSlug: 'public-administration',
    annex: 'I',
    coverage: 'PARTIAL',
    headingEn: 'Public administration',
    headingFr: 'Administration publique',
    headingNl: 'Overheidsdiensten',
    scopeEn:
      'Central government, and regional bodies where the Member State designated them. Local authorities are in only where Belgium chose to include them.',
    scopeFr:
      "L'administration centrale, et les entités régionales lorsque l'État membre les a désignées. Les pouvoirs locaux n'en relèvent que si la Belgique a choisi de les inclure.",
    scopeNl:
      'De centrale overheid, en regionale entiteiten voor zover de lidstaat ze heeft aangewezen. Lokale besturen vallen er enkel onder als België ervoor koos ze op te nemen.',
  },
  {
    sectorSlug: 'healthcare',
    annex: 'I',
    coverage: 'MAPPED',
    headingEn: 'Health',
    headingFr: 'Santé',
    headingNl: 'Gezondheidszorg',
    scopeEn:
      'Healthcare providers, EU reference laboratories, research into and manufacturing of pharmaceuticals and critical medical devices.',
    scopeFr:
      "Prestataires de soins, laboratoires de référence de l'UE, recherche et fabrication de produits pharmaceutiques et de dispositifs médicaux critiques.",
    scopeNl:
      'Zorgaanbieders, EU-referentielaboratoria, onderzoek naar en vervaardiging van geneesmiddelen en kritieke medische hulpmiddelen.',
  },
  {
    sectorSlug: 'finance',
    annex: 'I',
    coverage: 'PARTIAL',
    headingEn: 'Banking, financial market infrastructures',
    headingFr: 'Secteur bancaire, infrastructures des marchés financiers',
    headingNl: 'Bankwezen, infrastructuur voor de financiële markt',
    scopeEn:
      'Credit institutions, trading venues and central counterparties. Insurers and most other financial entities sit under DORA instead, which takes precedence as the sector-specific act.',
    scopeFr:
      "Établissements de crédit, plates-formes de négociation et contreparties centrales. Les assureurs et la plupart des autres entités financières relèvent plutôt de DORA, qui prime en tant qu'acte sectoriel.",
    scopeNl:
      'Kredietinstellingen, handelsplatformen en centrale tegenpartijen. Verzekeraars en de meeste andere financiële entiteiten vallen onder DORA, dat als sectorspecifieke handeling voorrang heeft.',
  },
  {
    sectorSlug: 'telecom',
    annex: 'I',
    coverage: 'MAPPED',
    headingEn: 'Digital infrastructure',
    headingFr: 'Infrastructure numérique',
    headingNl: 'Digitale infrastructuur',
    scopeEn:
      'Providers of public electronic communications networks and of publicly available electronic communications services.',
    scopeFr:
      'Fournisseurs de réseaux de communications électroniques publics et de services de communications électroniques accessibles au public.',
    scopeNl:
      'Aanbieders van openbare elektronischecommunicatienetwerken en van openbaar beschikbare elektronischecommunicatiediensten.',
  },
  {
    sectorSlug: 'technology',
    annex: 'I',
    coverage: 'PARTIAL',
    headingEn: 'Digital infrastructure, ICT service management (B2B)',
    headingFr: 'Infrastructure numérique, gestion des services TIC (interentreprises)',
    headingNl: 'Digitale infrastructuur, beheer van ICT-diensten (business-to-business)',
    scopeEn:
      'Cloud providers, data centres, CDNs, DNS and TLD operators, trust service providers, managed service and managed security service providers. Software that is none of those is outside the annexes.',
    scopeFr:
      "Fournisseurs de cloud, centres de données, CDN, opérateurs DNS et de registres de noms de domaine, prestataires de services de confiance, fournisseurs de services gérés et de services de sécurité gérés. Un logiciel qui n'est rien de tout cela ne relève pas des annexes.",
    scopeNl:
      'Cloudaanbieders, datacenters, CDN-diensten, DNS- en TLD-beheerders, verleners van vertrouwensdiensten, aanbieders van beheerde diensten en van beheerde beveiligingsdiensten. Software die niets daarvan is, valt buiten de bijlagen.',
  },
  {
    sectorSlug: 'energy-utilities',
    annex: 'I',
    coverage: 'MAPPED',
    headingEn: 'Energy, drinking water, waste water',
    headingFr: 'Énergie, eau potable, eaux usées',
    headingNl: 'Energie, drinkwater, afvalwater',
    scopeEn:
      'Electricity, district heating and cooling, oil, gas and hydrogen, plus drinking water suppliers and waste water operators.',
    scopeFr:
      "Électricité, chaleur et froid urbains, pétrole, gaz et hydrogène, ainsi que les fournisseurs d'eau potable et les gestionnaires d'eaux usées.",
    scopeNl:
      'Elektriciteit, stadsverwarming en -koeling, olie, gas en waterstof, plus drinkwaterleveranciers en beheerders van afvalwater.',
  },
  {
    sectorSlug: 'transport-logistics',
    annex: 'I',
    coverage: 'PARTIAL',
    headingEn: 'Transport',
    headingFr: 'Transports',
    headingNl: 'Vervoer',
    scopeEn:
      'Air, rail, water and road transport as named in Annex I. Postal and courier services are Annex II instead.',
    scopeFr:
      "Transports aérien, ferroviaire, par voie d'eau et routier tels que nommés à l'annexe I. Les services postaux et d'expédition relèvent de l'annexe II.",
    scopeNl:
      'Lucht-, spoor-, water- en wegvervoer zoals genoemd in bijlage I. Post- en koeriersdiensten vallen onder bijlage II.',
  },
  {
    sectorSlug: 'manufacturing',
    annex: 'II',
    coverage: 'PARTIAL',
    headingEn: 'Manufacturing',
    headingFr: 'Fabrication',
    headingNl: 'Vervaardiging',
    scopeEn:
      'Only the divisions Annex II names: medical devices, computer, electronic and optical products, electrical equipment, machinery, motor vehicles and other transport equipment. Chemicals and food have their own headings.',
    scopeFr:
      "Uniquement les divisions nommées à l'annexe II : dispositifs médicaux, produits informatiques, électroniques et optiques, équipements électriques, machines, véhicules automobiles et autres matériels de transport. Les produits chimiques et les denrées alimentaires ont leurs propres rubriques.",
    scopeNl:
      'Enkel de afdelingen die bijlage II noemt: medische hulpmiddelen, computers, elektronische en optische producten, elektrische apparatuur, machines, motorvoertuigen en andere transportmiddelen. Chemie en voeding hebben eigen rubrieken.',
  },
  {
    sectorSlug: 'agriculture-food',
    annex: 'II',
    coverage: 'PARTIAL',
    headingEn: 'Production, processing and distribution of food',
    headingFr: 'Production, transformation et distribution de denrées alimentaires',
    headingNl: 'Productie, verwerking en distributie van levensmiddelen',
    scopeEn:
      'Food businesses engaged in wholesale distribution and in industrial production and processing. The broader agriculture label used by a source may include activities outside that scope.',
    scopeFr:
      "Entreprises alimentaires actives dans la distribution en gros ainsi que dans la production et la transformation industrielles. L'étiquette agricole plus large utilisée par une source peut inclure des activités hors de ce champ.",
    scopeNl:
      'Levensmiddelenbedrijven die actief zijn in groothandelsdistributie en in industriële productie en verwerking. Het ruimere landbouwlabel van een bron kan ook activiteiten buiten dit toepassingsgebied omvatten.',
  },
  {
    sectorSlug: 'education',
    annex: 'II',
    coverage: 'PARTIAL',
    headingEn: 'Research',
    headingFr: 'Recherche',
    headingNl: 'Onderzoek',
    scopeEn:
      'Research organisations. Recital 36 excludes educational institutions as such and draws in only those carrying out critical research activities — so a school is normally outside, a research institute normally inside.',
    scopeFr:
      "Les organismes de recherche. Le considérant 36 exclut les établissements d'enseignement en tant que tels et ne vise que ceux qui mènent des activités de recherche critiques — une école est donc normalement hors champ, un institut de recherche normalement dedans.",
    scopeNl:
      'Onderzoeksorganisaties. Overweging 36 sluit onderwijsinstellingen als zodanig uit en betrekt enkel die welke kritieke onderzoeksactiviteiten verrichten — een school valt dus normaal buiten, een onderzoeksinstituut normaal binnen.',
  },
];

const BY_SLUG = new Map(NIS2_MAPPINGS.map((mapping) => [mapping.sectorSlug, mapping]));

/** The annex mapping for a sector slug, or null when the sector is not listed. */
export function nis2ForSector(slug: string | null | undefined): Nis2Mapping | null {
  if (!slug) return null;
  return BY_SLUG.get(slug) ?? null;
}

export function nis2Heading(mapping: Nis2Mapping, locale: Locale): string {
  if (locale === 'fr') return mapping.headingFr;
  if (locale === 'nl') return mapping.headingNl;
  return mapping.headingEn;
}

export function nis2Scope(mapping: Nis2Mapping, locale: Locale): string {
  if (locale === 'fr') return mapping.scopeFr;
  if (locale === 'nl') return mapping.scopeNl;
  return mapping.scopeEn;
}

export function nis2OutOfScopeReason(slug: string, locale: Locale): string | null {
  const entry = NIS2_OUT_OF_SCOPE[slug];
  if (!entry) return null;
  return locale === 'fr' ? entry.fr : locale === 'nl' ? entry.nl : entry.en;
}

/**
 * Every sector with its verdict, in the order the vocabulary declares them.
 *
 * The NIS2 page renders the sectors that are *not* listed too: a table showing
 * only the sectors that made it would read as if the rest had never been
 * considered, which is exactly the impression this file exists to prevent.
 */
export function nis2Verdicts(): { sector: SectorDefinition; mapping: Nis2Mapping | null }[] {
  return SECTOR_DEFINITIONS.map((sector) => ({
    sector,
    mapping: BY_SLUG.get(sector.slug) ?? null,
  }));
}
