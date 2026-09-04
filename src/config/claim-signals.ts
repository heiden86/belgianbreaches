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
  /** What an editor must have observed first-hand before ticking this. */
  criterionEn: string;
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
    criterionEn:
      'A public statement, customer notice or press reply from the organisation admits an incident occurred — even if it disputes the scope.',
  },
  {
    slug: 'authority-referenced',
    direction: 'SUPPORTS',
    weight: 3,
    labelEn: 'An authority referred to the incident',
    labelFr: 'Une autorité a évoqué cet incident',
    criterionEn:
      'The CCB, the APD/GBA, a CERT, a supervisory authority or a court document refers to this specific incident.',
  },
  {
    slug: 'sample-published',
    direction: 'SUPPORTS',
    weight: 2,
    labelEn: 'A data sample was published',
    labelFr: "Un échantillon de données a été publié",
    criterionEn:
      'The group published a sample, a file tree or screenshots. Their existence is recorded here; BelgianBreaches never opens, downloads or republishes them.',
  },
  {
    slug: 'victim-service-disrupted',
    direction: 'SUPPORTS',
    weight: 2,
    labelEn: 'Services were observably disrupted',
    labelFr: 'Des services ont été visiblement perturbés',
    criterionEn:
      'The organisation’s website, portal or phone lines were degraded or offline around the claimed date, and that was observed rather than reported by the attacker.',
  },
  {
    slug: 'independent-reporting',
    direction: 'SUPPORTS',
    weight: 2,
    labelEn: 'Independent reporting exists',
    labelFr: 'Un média a enquêté de façon indépendante',
    criterionEn:
      'At least one outlet or researcher added reporting of their own — a reaction, a detail, a source — rather than paraphrasing the leak-site post.',
  },
  {
    slug: 'artefacts-consistent',
    direction: 'SUPPORTS',
    weight: 1,
    labelEn: 'Named systems match the organisation',
    labelFr: "Les systèmes cités correspondent à l'organisation",
    criterionEn:
      'Domains, hostnames, software or internal system names quoted in the claim are consistent with the organisation’s known infrastructure.',
  },
  {
    slug: 'actor-track-record',
    direction: 'SUPPORTS',
    weight: 1,
    labelEn: 'The group’s earlier claims held up',
    labelFr: 'Les revendications passées du groupe se sont vérifiées',
    criterionEn:
      'Previous claims by the same group against Belgian organisations were later confirmed, and none of its recent listings were shown to be fabricated.',
  },

  /* --- Signals that undermine it ----------------------------------------- */
  {
    slug: 'organisation-denies',
    direction: 'UNDERMINES',
    weight: 3,
    labelEn: 'The organisation denies the claim',
    labelFr: "L'organisation dément la revendication",
    criterionEn:
      'The organisation publicly states that no incident occurred, or that it is not the entity named. Such a record normally also moves to Disputed.',
  },
  {
    slug: 'recycled-data',
    direction: 'UNDERMINES',
    weight: 3,
    labelEn: 'The data appears recycled',
    labelFr: 'Les données semblent recyclées',
    criterionEn:
      'The advertised data matches an older, already-public breach — the same records re-listed under a new victim name.',
  },
  {
    slug: 'no-evidence-published',
    direction: 'UNDERMINES',
    weight: 2,
    labelEn: 'Nothing beyond a name on a leak site',
    labelFr: 'Rien de plus qu’un nom sur un site de fuite',
    criterionEn:
      'The listing carries no sample, no file tree, no volume and no detail an outsider could check.',
  },
  {
    slug: 'actor-inflates',
    direction: 'UNDERMINES',
    weight: 2,
    labelEn: 'The group is known to exaggerate',
    labelFr: 'Le groupe est connu pour exagérer',
    criterionEn:
      'The same group has previously re-listed old victims, inflated volumes, or claimed organisations that credibly denied any breach.',
  },
  {
    slug: 'entity-ambiguous',
    direction: 'UNDERMINES',
    weight: 2,
    labelEn: 'The named entity is ambiguous',
    labelFr: "L'entité nommée est ambiguë",
    criterionEn:
      'The name could designate a namesake, a foreign branch, a franchisee or a supplier rather than the Belgian organisation attributed here.',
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
