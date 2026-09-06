import type { Locale } from './config';
import type {
  ClaimConfidence,
  EntityScope,
  ImpactBasis,
  IncidentType,
  RedactionReason,
  Severity,
  VerificationStatus,
} from '@/types/enums';

/**
 * The domain vocabulary, in the three languages.
 *
 * Kept apart from the page dictionaries because these words are the platform's
 * spine rather than interface copy: "revendiqué" and "geclaimd" have to mean
 * exactly what "claimed" means, on the chip, in the prose, in the statistics and
 * in the methodology. A translator improving a page heading is free; changing
 * one of these changes what the platform asserts about a named organisation.
 */

type ByLocale<T extends string> = Record<Locale, Record<T, string>>;

export const VERIFICATION_LABELS: ByLocale<VerificationStatus> = {
  en: {
    CLAIMED: 'Claimed',
    REPORTED: 'Reported',
    CONFIRMED: 'Confirmed',
    DISPUTED: 'Disputed',
    RESOLVED: 'Resolved',
  },
  fr: {
    CLAIMED: 'Revendiqué',
    REPORTED: 'Rapporté',
    CONFIRMED: 'Confirmé',
    DISPUTED: 'Contesté',
    RESOLVED: 'Résolu',
  },
  nl: {
    CLAIMED: 'Geclaimd',
    REPORTED: 'Gerapporteerd',
    CONFIRMED: 'Bevestigd',
    DISPUTED: 'Betwist',
    RESOLVED: 'Afgesloten',
  },
};

export const VERIFICATION_DESCRIPTIONS: ByLocale<VerificationStatus> = {
  en: {
    CLAIMED:
      'A criminal group publicly claims to have compromised this organisation. The claim is not independently verified.',
    REPORTED:
      'The incident is reported by media, researchers or a security vendor, without confirmation from the organisation itself.',
    CONFIRMED:
      'The affected organisation, an authority or another official source has confirmed the incident.',
    DISPUTED: 'The organisation or a credible source disputes the claim.',
    RESOLVED: 'The incident is no longer active, or editorial follow-up has been closed.',
  },
  fr: {
    CLAIMED:
      "Un groupe criminel affirme publiquement avoir compromis cette organisation. La revendication n'est pas vérifiée de façon indépendante.",
    REPORTED:
      "L'incident est rapporté par des médias, des chercheurs ou un éditeur de sécurité, sans confirmation de l'organisation elle-même.",
    CONFIRMED:
      "L'organisation touchée, une autorité ou une autre source officielle a confirmé l'incident.",
    DISPUTED: "L'organisation ou une source crédible conteste la revendication.",
    RESOLVED: "L'incident n'est plus actif, ou le suivi éditorial a été clôturé.",
  },
  nl: {
    CLAIMED:
      'Een criminele groep beweert publiek deze organisatie te hebben gecompromitteerd. De claim is niet onafhankelijk geverifieerd.',
    REPORTED:
      'Het incident wordt gemeld door media, onderzoekers of een securityleverancier, zonder bevestiging door de organisatie zelf.',
    CONFIRMED:
      'De getroffen organisatie, een autoriteit of een andere officiële bron heeft het incident bevestigd.',
    DISPUTED: 'De organisatie of een geloofwaardige bron betwist de claim.',
    RESOLVED: 'Het incident is niet langer actief, of de redactionele opvolging is afgesloten.',
  },
};

export const IMPACT_BASIS_LABELS_BY_LOCALE: ByLocale<ImpactBasis> = {
  en: {
    CLAIMED: 'Claimed by the attacker',
    CONFIRMED: 'Confirmed by the organisation',
    ESTIMATED: 'Estimated editorially',
  },
  fr: {
    CLAIMED: "Revendiqué par l'attaquant",
    CONFIRMED: "Confirmé par l'organisation",
    ESTIMATED: 'Estimé par la rédaction',
  },
  nl: {
    CLAIMED: 'Geclaimd door de aanvaller',
    CONFIRMED: 'Bevestigd door de organisatie',
    ESTIMATED: 'Redactionele schatting',
  },
};

export const CONFIDENCE_LABELS: ByLocale<ClaimConfidence> = {
  en: { LOW: 'Low confidence', MEDIUM: 'Medium confidence', HIGH: 'High confidence' },
  fr: { LOW: 'Confiance faible', MEDIUM: 'Confiance moyenne', HIGH: 'Confiance élevée' },
  nl: { LOW: 'Laag vertrouwen', MEDIUM: 'Gemiddeld vertrouwen', HIGH: 'Hoog vertrouwen' },
};

export const CONFIDENCE_DESCRIPTIONS: ByLocale<ClaimConfidence> = {
  en: {
    LOW: 'The recorded signals mostly undermine this claim. It is kept on record because silence would be its own distortion, not because it is believed.',
    MEDIUM:
      'Some signals support the claim and nothing serious contradicts it. It has not been confirmed by the organisation or an authority.',
    HIGH: 'The recorded signals consistently support the claim. High confidence is still not confirmation: only an official source moves a record to Confirmed.',
  },
  fr: {
    LOW: "Les signaux enregistrés fragilisent majoritairement cette revendication. Elle reste consignée parce que le silence serait une distorsion à son tour, non parce qu'on y croit.",
    MEDIUM:
      "Certains signaux étayent la revendication et rien de sérieux ne la contredit. Elle n'a été confirmée ni par l'organisation ni par une autorité.",
    HIGH: "Les signaux enregistrés étayent la revendication de façon cohérente. Une confiance élevée n'est pas une confirmation : seule une source officielle fait passer une fiche à Confirmé.",
  },
  nl: {
    LOW: 'De geregistreerde signalen ondermijnen deze claim overwegend. Ze blijft geregistreerd omdat zwijgen op zijn beurt een vertekening zou zijn, niet omdat ze geloofd wordt.',
    MEDIUM:
      'Sommige signalen ondersteunen de claim en niets ernstigs spreekt ze tegen. Ze is niet bevestigd door de organisatie of een autoriteit.',
    HIGH: 'De geregistreerde signalen ondersteunen de claim consistent. Hoog vertrouwen is nog geen bevestiging: alleen een officiële bron brengt een fiche naar Bevestigd.',
  },
};

export const INCIDENT_TYPE_LABELS_BY_LOCALE: ByLocale<IncidentType> = {
  en: {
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
  },
  fr: {
    RANSOMWARE: 'Rançongiciel',
    DATA_BREACH: 'Fuite de données',
    INTRUSION: 'Intrusion',
    DDOS: 'DDoS',
    PHISHING: 'Hameçonnage',
    MALWARE: 'Logiciel malveillant',
    SUPPLY_CHAIN: 'Chaîne d’approvisionnement',
    ACCOUNT_COMPROMISE: 'Compromission de comptes',
    SERVICE_DISRUPTION: 'Interruption de service',
    VULNERABILITY_EXPLOITATION: 'Exploitation de vulnérabilité',
    OTHER: 'Autre',
  },
  nl: {
    RANSOMWARE: 'Gijzelsoftware',
    DATA_BREACH: 'Datalek',
    INTRUSION: 'Inbraak',
    DDOS: 'DDoS',
    PHISHING: 'Phishing',
    MALWARE: 'Malware',
    SUPPLY_CHAIN: 'Toeleveringsketen',
    ACCOUNT_COMPROMISE: 'Accountcompromittering',
    SERVICE_DISRUPTION: 'Dienstonderbreking',
    VULNERABILITY_EXPLOITATION: 'Misbruik van kwetsbaarheid',
    OTHER: 'Andere',
  },
};

export const SEVERITY_LABELS_BY_LOCALE: ByLocale<Severity> = {
  en: {
    INFO: 'Info',
    LOW: 'Low',
    MEDIUM: 'Medium',
    HIGH: 'High',
    CRITICAL: 'Critical',
    UNKNOWN: 'Unknown',
  },
  fr: {
    INFO: 'Info',
    LOW: 'Faible',
    MEDIUM: 'Moyenne',
    HIGH: 'Élevée',
    CRITICAL: 'Critique',
    UNKNOWN: 'Inconnue',
  },
  nl: {
    INFO: 'Info',
    LOW: 'Laag',
    MEDIUM: 'Gemiddeld',
    HIGH: 'Hoog',
    CRITICAL: 'Kritiek',
    UNKNOWN: 'Onbekend',
  },
};

/** Source trust level, shown on every source chip. */
export const TRUST_LABELS_BY_LOCALE = {
  en: {
    OFFICIAL: 'Official source',
    HIGH: 'High confidence',
    MEDIUM: 'Medium confidence',
    LOW: 'Low confidence',
    CRIMINAL_CLAIM: 'Criminal claim',
  },
  fr: {
    OFFICIAL: 'Source officielle',
    HIGH: 'Confiance élevée',
    MEDIUM: 'Confiance moyenne',
    LOW: 'Confiance faible',
    CRIMINAL_CLAIM: 'Revendication criminelle',
  },
  nl: {
    OFFICIAL: 'Officiële bron',
    HIGH: 'Hoog vertrouwen',
    MEDIUM: 'Gemiddeld vertrouwen',
    LOW: 'Laag vertrouwen',
    CRIMINAL_CLAIM: 'Criminele claim',
  },
} as const;

/**
 * Label for one compromised-data category.
 *
 * The vocabulary carries its three labels in the database rather than in a
 * dictionary, because it is curated content an editor can extend — see
 * src/config/data-types.ts.
 */
export function dataTypeLabel(
  type: { labelEn: string; labelFr: string; labelNl: string },
  locale: Locale,
): string {
  if (locale === 'fr') return type.labelFr;
  if (locale === 'nl') return type.labelNl;
  return type.labelEn;
}

/**
 * Why a record was withdrawn.
 *
 * Here rather than in the page dictionaries for the same reason as the
 * verification states: these six phrases are assertions about a named
 * organisation and about us, not interface copy. "We got it wrong" and
 * "withdrawn following a legal request" say very different things about who was
 * at fault, and they must say the same thing in all three languages.
 */
export const REDACTION_REASON_LABELS: ByLocale<RedactionReason> = {
  en: {
    FACTUAL_ERROR: 'We got it wrong',
    UNSUBSTANTIATED_CLAIM: 'The claim was never substantiated',
    SOURCE_WITHDRAWN: 'The source withdrew its report',
    LEGAL_REQUEST: 'Withdrawn following a legal request',
    DISPROPORTIONATE_HARM: 'Naming caused harm out of proportion to the public interest',
    DUPLICATE: 'The record duplicated another one',
  },
  fr: {
    FACTUAL_ERROR: 'Nous nous sommes trompés',
    UNSUBSTANTIATED_CLAIM: "La revendication n'a jamais été étayée",
    SOURCE_WITHDRAWN: 'La source a retiré son signalement',
    LEGAL_REQUEST: "Retirée à la suite d'une demande juridique",
    DISPROPORTIONATE_HARM:
      "La mise en cause causait un préjudice disproportionné au regard de l'intérêt public",
    DUPLICATE: 'La fiche faisait doublon',
  },
  nl: {
    FACTUAL_ERROR: 'Wij hadden het mis',
    UNSUBSTANTIATED_CLAIM: 'De claim is nooit onderbouwd',
    SOURCE_WITHDRAWN: 'De bron heeft haar melding ingetrokken',
    LEGAL_REQUEST: 'Ingetrokken na een juridisch verzoek',
    DISPROPORTIONATE_HARM:
      'Het noemen veroorzaakte schade die niet in verhouding stond tot het publieke belang',
    DUPLICATE: 'Het record was een duplicaat',
  },
};

/**
 * Which entity a source named — the two answers and the absence of one.
 *
 * "Not decided" is a key here rather than a fallback string, because it is a
 * real editorial state and has to read as deliberately as the other two: a
 * reader who cannot tell an unassessed record from an assessed one has been
 * told less than nothing.
 */
type EntityScopeKey = EntityScope | 'UNASSESSED';

export const ENTITY_SCOPE_LABELS: ByLocale<EntityScopeKey> = {
  en: {
    BELGIAN_ENTITY: 'The Belgian entity',
    GROUP: 'The group',
    UNASSESSED: 'Not decided',
  },
  fr: {
    BELGIAN_ENTITY: "L'entité belge",
    GROUP: 'Le groupe',
    UNASSESSED: 'Non tranché',
  },
  nl: {
    BELGIAN_ENTITY: 'De Belgische entiteit',
    GROUP: 'De groep',
    UNASSESSED: 'Niet beslist',
  },
};

export const ENTITY_SCOPE_NOTES: ByLocale<EntityScopeKey> = {
  en: {
    BELGIAN_ENTITY:
      'The source named the Belgian entity itself. What that means for the rest of the group is unknown.',
    GROUP:
      'The source named the group, or an entity of it abroad. Whether the Belgian entity’s data was affected is inferred from the group, not stated by anyone.',
    UNASSESSED: 'Nobody has yet worked out which entity the source named.',
  },
  fr: {
    BELGIAN_ENTITY:
      "La source a nommé l'entité belge elle-même. Ce que cela implique pour le reste du groupe est inconnu.",
    GROUP:
      "La source a nommé le groupe, ou une entité de celui-ci à l'étranger. Que les données de l'entité belge soient touchées se déduit du groupe ; personne ne l'a affirmé.",
    UNASSESSED: "Personne n'a encore déterminé quelle entité la source a nommée.",
  },
  nl: {
    BELGIAN_ENTITY:
      'De bron noemde de Belgische entiteit zelf. Wat dat betekent voor de rest van de groep is onbekend.',
    GROUP:
      'De bron noemde de groep, of een entiteit ervan in het buitenland. Of de gegevens van de Belgische entiteit geraakt zijn, wordt uit de groep afgeleid en door niemand beweerd.',
    UNASSESSED: 'Niemand heeft nog uitgemaakt welke entiteit de bron noemde.',
  },
};

const scopeKey = (scope: EntityScope | null): EntityScopeKey => scope ?? 'UNASSESSED';

export function entityScopeLabel(scope: EntityScope | null, locale: Locale): string {
  return ENTITY_SCOPE_LABELS[locale][scopeKey(scope)];
}

export function entityScopeNote(scope: EntityScope | null, locale: Locale): string {
  return ENTITY_SCOPE_NOTES[locale][scopeKey(scope)];
}
