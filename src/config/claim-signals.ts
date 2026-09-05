import { type ClaimConfidence } from '@/types/enums';

/**
 * The claim-confidence grid.
 *
 * Aggregators routinely label a ransomware claim "credible" without ever saying
 * what made it credible, which asks the reader to trust an editor's instinct.
 * This module does the opposite: an editor ticks the facts they actually
 * observed, each fact carries a fixed published weight, and the confidence
 * level falls out of the arithmetic. The reader sees the same grid the editor
 * used, so a rating can be argued with — including by the organisation named.
 *
 * Three rules hold this together:
 *
 *  1. Confidence is *derived*, never typed in. `confidenceFor()` is the only
 *     way a level is produced, in the admin form and in the seed alike.
 *  2. An incident with no signals recorded has **no** confidence — null, "not
 *     assessed". That is a different statement from LOW, and collapsing the two
 *     would turn "we have not looked" into "we looked and doubt it".
 *  3. HIGH confidence is still not confirmation. Only the organisation, an
 *     authority or another official source moves a record to CONFIRMED; this
 *     axis measures how well a claim holds up, not whether it is true.
 */

export type ClaimSignalDirection = 'SUPPORTS' | 'UNDERMINES';

export interface ClaimSignalDefinition {
  slug: string;
  direction: ClaimSignalDirection;
  /** Always positive — `direction` carries the sign. */
  weight: number;
  labelEn: string;
  labelFr: string;
  labelNl: string;
  /**
   * What an editor must have observed first-hand before ticking this. Carried
   * in all three languages because it is published on /methodology: a criterion
   * a reader cannot read is not a published criterion.
   */
  criterionEn: string;
  criterionFr: string;
  criterionNl: string;
}

/**
 * Weights are deliberately coarse (1–3). A finer scale would suggest a
 * precision this kind of judgement does not have.
 */
export const CLAIM_SIGNALS: ClaimSignalDefinition[] = [
  /* --- Signals that support the claim ------------------------------------ */
  {
    slug: 'organisation-acknowledged',
    direction: 'SUPPORTS',
    weight: 3,
    labelEn: 'The organisation acknowledged an incident',
    labelFr: "L'organisation a reconnu un incident",
    labelNl: "De organisatie heeft een incident erkend",
    criterionEn:
      'A public statement, customer notice or press reply from the organisation admits an incident occurred — even if it disputes the scope.',
    criterionFr:
      "Une déclaration publique, un avis aux clients ou une réponse à la presse émanant de l'organisation admet qu'un incident a eu lieu — même si elle en conteste l'ampleur.",
    criterionNl:
      "Een publieke verklaring, een bericht aan klanten of een persreactie van de organisatie erkent dat er een incident heeft plaatsgevonden — ook als ze de omvang betwist.",
  },
  {
    slug: 'authority-referenced',
    direction: 'SUPPORTS',
    weight: 3,
    labelEn: 'An authority referred to the incident',
    labelFr: 'Une autorité a évoqué cet incident',
    labelNl: "Een autoriteit heeft naar het incident verwezen",
    criterionEn:
      'The CCB, the APD/GBA, a CERT, a supervisory authority or a court document refers to this specific incident.',
    criterionFr:
      "Le CCB, l'APD/GBA, un CERT, une autorité de contrôle ou un document judiciaire fait référence à cet incident précis.",
    criterionNl:
      "Het CCB, de GBA/APD, een CERT, een toezichthouder of een gerechtelijk stuk verwijst naar dit specifieke incident.",
  },
  {
    slug: 'sample-published',
    direction: 'SUPPORTS',
    weight: 2,
    labelEn: 'A data sample was published',
    labelFr: "Un échantillon de données a été publié",
    labelNl: "Er is een gegevensstaal gepubliceerd",
    criterionEn:
      'The group published a sample, a file tree or screenshots. Their existence is recorded here; BelgianBreaches never opens, downloads or republishes them.',
    criterionFr:
      "Le groupe a publié un échantillon, une arborescence de fichiers ou des captures d'écran. Leur existence est consignée ici ; BelgianBreaches ne les ouvre, ne les télécharge et ne les republie jamais.",
    criterionNl:
      "De groep heeft een staal, een bestandsboom of schermafbeeldingen gepubliceerd. Het bestaan ervan wordt hier genoteerd; BelgianBreaches opent, downloadt of herpubliceert ze nooit.",
  },
  {
    slug: 'victim-service-disrupted',
    direction: 'SUPPORTS',
    weight: 2,
    labelEn: 'Services were observably disrupted',
    labelFr: 'Des services ont été visiblement perturbés',
    labelNl: "Diensten waren zichtbaar verstoord",
    criterionEn:
      'The organisation’s website, portal or phone lines were degraded or offline around the claimed date, and that was observed rather than reported by the attacker.',
    criterionFr:
      "Le site, le portail ou les lignes téléphoniques de l'organisation étaient dégradés ou hors ligne autour de la date revendiquée, et cela a été constaté plutôt que rapporté par l'attaquant.",
    criterionNl:
      "De website, het portaal of de telefoonlijnen van de organisatie waren rond de geclaimde datum verstoord of offline, en dat werd vastgesteld in plaats van door de aanvaller gemeld.",
  },
  {
    slug: 'independent-reporting',
    direction: 'SUPPORTS',
    weight: 2,
    labelEn: 'Independent reporting exists',
    labelFr: 'Un média a enquêté de façon indépendante',
    labelNl: "Er bestaat onafhankelijke berichtgeving",
    criterionEn:
      'At least one outlet or researcher added reporting of their own — a reaction, a detail, a source — rather than paraphrasing the leak-site post.',
    criterionFr:
      "Au moins un média ou chercheur a apporté ses propres éléments — une réaction, un détail, une source — plutôt que de paraphraser l'annonce du site de fuite.",
    criterionNl:
      "Minstens één medium of onderzoeker heeft eigen elementen toegevoegd — een reactie, een detail, een bron — in plaats van de vermelding op de lekwebsite te parafraseren.",
  },
  {
    slug: 'artefacts-consistent',
    direction: 'SUPPORTS',
    weight: 1,
    labelEn: 'Named systems match the organisation',
    labelFr: "Les systèmes cités correspondent à l'organisation",
    labelNl: "Genoemde systemen komen overeen met de organisatie",
    criterionEn:
      'Domains, hostnames, software or internal system names quoted in the claim are consistent with the organisation’s known infrastructure.',
    criterionFr:
      "Les domaines, noms d'hôtes, logiciels ou noms de systèmes internes cités dans la revendication correspondent à l'infrastructure connue de l'organisation.",
    criterionNl:
      "De domeinen, hostnamen, software of interne systeemnamen die in de claim worden genoemd, stemmen overeen met de bekende infrastructuur van de organisatie.",
  },
  {
    slug: 'actor-track-record',
    direction: 'SUPPORTS',
    weight: 1,
    labelEn: 'The group’s earlier claims held up',
    labelFr: 'Les revendications passées du groupe se sont vérifiées',
    labelNl: "Eerdere claims van de groep bleken te kloppen",
    criterionEn:
      'Previous claims by the same group against Belgian organisations were later confirmed, and none of its recent listings were shown to be fabricated.',
    criterionFr:
      "Des revendications antérieures du même groupe contre des organisations belges ont été confirmées par la suite, et aucune de ses annonces récentes ne s'est révélée fabriquée.",
    criterionNl:
      "Eerdere claims van dezelfde groep tegen Belgische organisaties werden nadien bevestigd, en geen van haar recente vermeldingen bleek verzonnen.",
  },

  /* --- Signals that undermine it ----------------------------------------- */
  {
    slug: 'organisation-denies',
    direction: 'UNDERMINES',
    weight: 3,
    labelEn: 'The organisation denies the claim',
    labelFr: "L'organisation dément la revendication",
    labelNl: "De organisatie ontkent de claim",
    criterionEn:
      'The organisation publicly states that no incident occurred, or that it is not the entity named. Such a record normally also moves to Disputed.',
    criterionFr:
      "L'organisation déclare publiquement qu'aucun incident n'a eu lieu, ou qu'elle n'est pas l'entité nommée. Une telle fiche passe normalement aussi en Contesté.",
    criterionNl:
      "De organisatie verklaart publiek dat er geen incident heeft plaatsgevonden, of dat zij niet de genoemde entiteit is. Zo'n fiche gaat normaal ook naar Betwist.",
  },
  {
    slug: 'recycled-data',
    direction: 'UNDERMINES',
    weight: 3,
    labelEn: 'The data appears recycled',
    labelFr: 'Les données semblent recyclées',
    labelNl: "De gegevens lijken gerecycleerd",
    criterionEn:
      'The advertised data matches an older, already-public breach — the same records re-listed under a new victim name.',
    criterionFr:
      "Les données annoncées correspondent à une fuite plus ancienne déjà publique — les mêmes enregistrements réinscrits sous un nouveau nom de victime.",
    criterionNl:
      "De aangekondigde gegevens komen overeen met een ouder, al openbaar lek — dezelfde records opnieuw vermeld onder een nieuwe slachtoffernaam.",
  },
  {
    slug: 'no-evidence-published',
    direction: 'UNDERMINES',
    weight: 2,
    labelEn: 'Nothing beyond a name on a leak site',
    labelFr: 'Rien de plus qu’un nom sur un site de fuite',
    labelNl: "Niets meer dan een naam op een lekwebsite",
    criterionEn:
      'The listing carries no sample, no file tree, no volume and no detail an outsider could check.',
    criterionFr:
      "L'annonce ne comporte aucun échantillon, aucune arborescence, aucun volume et aucun détail qu'un tiers pourrait vérifier.",
    criterionNl:
      "De vermelding bevat geen staal, geen bestandsboom, geen volume en geen enkel detail dat een buitenstaander kan nagaan.",
  },
  {
    slug: 'actor-inflates',
    direction: 'UNDERMINES',
    weight: 2,
    labelEn: 'The group is known to exaggerate',
    labelFr: 'Le groupe est connu pour exagérer',
    labelNl: "De groep staat bekend om overdrijven",
    criterionEn:
      'The same group has previously re-listed old victims, inflated volumes, or claimed organisations that credibly denied any breach.',
    criterionFr:
      "Le même groupe a déjà réinscrit d'anciennes victimes, gonflé des volumes, ou revendiqué des organisations qui ont démenti de façon crédible.",
    criterionNl:
      "Dezelfde groep heeft eerder oude slachtoffers opnieuw vermeld, volumes opgeblazen, of organisaties geclaimd die dat geloofwaardig hebben ontkend.",
  },
  {
    slug: 'entity-ambiguous',
    direction: 'UNDERMINES',
    weight: 2,
    labelEn: 'The named entity is ambiguous',
    labelFr: "L'entité nommée est ambiguë",
    labelNl: "De genoemde entiteit is dubbelzinnig",
    criterionEn:
      'The name could designate a namesake, a foreign branch, a franchisee or a supplier rather than the Belgian organisation attributed here.',
    criterionFr:
      "Le nom pourrait désigner un homonyme, une filiale étrangère, un franchisé ou un fournisseur plutôt que l'organisation belge attribuée ici.",
    criterionNl:
      "De naam kan slaan op een naamgenoot, een buitenlandse vestiging, een franchisenemer of een leverancier in plaats van de hier toegewezen Belgische organisatie.",
  },
];

export const CLAIM_SIGNAL_BY_SLUG = new Map(
  CLAIM_SIGNALS.map((signal) => [signal.slug, signal] as const),
);

/**
 * Net score at which each level starts. Published on /methodology, because a
 * threshold nobody can see is just an opinion with extra steps.
 */
export const CONFIDENCE_THRESHOLDS = { HIGH: 4, MEDIUM: 1 } as const;

/** Recognised signals, in grid order, ignoring anything not in the vocabulary. */
export function knownSignals(slugs: Iterable<string>): ClaimSignalDefinition[] {
  const wanted = new Set(slugs);
  return CLAIM_SIGNALS.filter((signal) => wanted.has(signal.slug));
}

/** Supporting weights minus undermining weights. */
export function scoreClaimSignals(slugs: Iterable<string>): number {
  return knownSignals(slugs).reduce(
    (total, signal) => total + (signal.direction === 'SUPPORTS' ? signal.weight : -signal.weight),
    0,
  );
}

/**
 * The level for a set of signals, or null when none were recorded.
 *
 * Null is the honest answer for an unreviewed claim: the platform ingests leak
 * -site listings automatically, and most of them have never been looked at by a
 * person. Rating those LOW would be a verdict nobody reached.
 */
export function confidenceFor(slugs: Iterable<string>): ClaimConfidence | null {
  const signals = knownSignals(slugs);
  if (signals.length === 0) return null;

  const score = scoreClaimSignals(signals.map((signal) => signal.slug));
  if (score >= CONFIDENCE_THRESHOLDS.HIGH) return 'HIGH';
  if (score >= CONFIDENCE_THRESHOLDS.MEDIUM) return 'MEDIUM';
  return 'LOW';
}
