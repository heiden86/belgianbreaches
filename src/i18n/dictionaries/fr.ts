import type { Dictionary } from './en';

/**
 * French dictionary.
 *
 * Belgian French, not French French: the supervisory authority is the APD, the
 * national CERT is the CCB, and "numéro de registre national" is the term
 * people actually see on their card. The editorial vocabulary (revendiqué /
 * rapporté / confirmé / contesté / résolu) is the one already used in the
 * verification-status labels — it is the platform's spine and must not drift
 * between the chip and the prose around it.
 */
export const fr: Dictionary = {
  meta: {
    siteName: 'BelgianBreaches',
    tagline: 'Observatoire des cybermenaces en Belgique',
    description:
      "Cyberincidents, revendications de rançongiciels et fuites de données touchant des organisations belges. Une plateforme de veille indépendante.",
    languageName: 'Français',
    switchLanguage: 'Langue',
  },

  common: {
    skipToContent: 'Aller au contenu',
    open: 'Ouvrir',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    search: 'Rechercher',
    readMore: 'Lire la suite',
    source: 'source',
    sources: 'sources',
    person: 'personne',
    people: 'personnes',
    incident: 'incident',
    incidents: 'incidents',
    unknownSource: 'Source inconnue',
    belgium: 'Belgique',
    none: '—',
    live: 'En direct',
    lastSync: 'Dernière synchro',
    activeSources: (count: number) => `${count} sources actives`,
    noPriorPeriod: 'pas de période antérieure',
    page: 'Page',
    of: 'sur',
    previous: 'Précédent',
    next: 'Suivant',
    results: (count: number) => `${count} résultats`,
  },

  filters: {
    search: 'Recherche',
    searchPlaceholder: 'Organisation, ville…',
    period: 'Période',
    allTime: 'Tout',
    days7: '7 jours',
    days30: '30 jours',
    days90: '90 jours',
    months12: '12 mois',
    type: 'Type',
    allTypes: 'Tous les types',
    status: 'Statut',
    allStatuses: 'Tous les statuts',
    severity: 'Gravité',
    allSeverities: 'Toutes les gravités',
    threatActor: 'Groupe',
    allActors: 'Tous les groupes',
    organisation: 'Organisation',
    allOrganisations: 'Toutes les organisations',
    sector: 'Secteur',
    allSectors: 'Tous les secteurs',
    province: 'Province',
    allProvinces: 'Toutes les provinces',
    source: 'Source',
    allSources: 'Toutes les sources',
    clearAll: 'Tout effacer',
  },

  pagination: {
    label: 'Pagination',
    record: 'fiche',
    records: 'fiches',
    summary: (page: number, count: number, total: number) =>
      `Page ${page} sur ${count} — ${total} fiches`,
    previous: 'Précédent',
    next: 'Suivant',
  },

  charts: {
    category: 'Catégorie',
    count: 'Nombre',
    incidents: 'Incidents',
  },

  pulse: {
    eyebrow: (days: number) => `Pouls des menaces — ${days} derniers jours`,
    title: 'Répartition des incidents',
    total: 'au total',
    empty: (days: number) => `Aucun incident publié ces ${days} derniers jours.`,
    noRecentActivity: 'Aucune activité récente.',
    today: "Aujourd'hui",
    yesterday: 'Hier',
  },

  search: {
    open: 'Ouvrir la recherche',
    buttonLabel: 'Rechercher',
    dialogLabel: 'Rechercher sur BelgianBreaches',
    placeholder: 'Rechercher incidents, organisations, groupes, villes…',
    queryLabel: 'Requête de recherche',
    searching: 'Recherche…',
    typeTwoChars: 'Saisissez au moins deux caractères.',
    noResult: 'Aucun résultat.',
  },

  nav: {
    watchlist: 'Alertes e-mail',
    regulator: 'Régulateur',
    sectors: 'Secteurs',
    afterBreach: 'Après une fuite',
    incidents: 'Incidents',
    claims: 'Revendications',
    organisations: 'Organisations',
    groups: 'Groupes',
    statistics: 'Statistiques',
    map: 'Carte',
    alerts: 'Alertes',
    methodology: 'Méthodologie',
    advisories: 'Avis et alertes',
    liveFeed: 'Flux en direct',
    main: 'Principale',
    mainMobile: 'Principale mobile',
  },

  footer: {
    blurb:
      "Une plateforme de veille indépendante sur les cyberincidents touchant des organisations belges. Nous documentons les incidents, leurs sources et leur statut de vérification — nous ne republions jamais de données volées.",
    platform: 'Plateforme',
    transparency: 'Transparence',
    data: 'Données',
    threatActors: 'Groupes malveillants',
    sources: 'Sources',
    reportAnError: 'Signaler une erreur',
    about: 'À propos',
    legal: 'Mentions légales',
    rssFeed: 'Flux RSS',
    sitemap: 'Plan du site',
    nationalAlerts: 'Alertes nationales',
    disclaimer:
      "La revendication d'un groupe de rançongiciel n'est pas une attaque confirmée. Le statut de vérification figure sur chaque fiche.",
    version: 'Prototype V1',
  },

  advisories: {
    title: 'Avis et alertes',
    lede: "Ce que le CCB et Safeonweb publient et qui n'est pas un incident : alertes de vulnérabilité, campagnes de prévention, communications officielles. Collecté et consultable, mais tenu hors du registre des incidents, parce qu'un correctif à appliquer n'est pas une attaque subie.",
    empty: 'Aucun avis collecté pour le moment.',
    emptyBody: "Les collecteurs interrogent le CCB et Safeonweb quotidiennement. Cette page se remplira d'elle-même.",
    count: (n: number) => `${n} avis collectés`,
    readAtSource: 'Lire à la source',
    whySeparate: 'Pourquoi à part ?',
    whySeparateBody:
      "Ces sources sont officielles et fiables, et ne rapportent presque aucun incident belge. Mêlées au flux par ordre d'arrivée, elles passaient devant les attaques : un lecteur venu chercher des fuites de données tombait sur un article de prévention. Les écarter aurait été plus simple et moins utile — un avertissement sur une faille activement exploitée vaut plus pour un administrateur belge que bien des fiches de ce site.",
  },
  live: {
    title: 'Ce qui arrive',
    lede: "Ce que les collecteurs rapportent des flux d'incidents belges et internationaux, le plus récent d'abord, au fur et à mesure. Les avis de prévention et communications officielles ont leur propre page. Celle-ci relit la base toutes les vingt secondes et va elle-même interroger les flux quand ce qu'elle détient a vieilli.",
    stateLive: 'Collecte active',
    stateCollecting: 'Interrogation des flux',
    stateStale: 'Données vieillies',
    stateOffline: 'Connexion perdue',
    lastCollection: 'Dernière collecte',
    sourcesAnswering: 'Flux qui répondent',
    refreshedAgo: 'Lu il y a',
    collectNow: 'Collecter maintenant',
    collecting: 'Collecte…',
    never: 'jamais',
    today: "aujourd'hui",
    secondsAgo: (n: number) => `il y a ${n} s`,
    minutesAgo: (n: number) => `il y a ${n} min`,
    hoursAgo: (n: number) => `il y a ${n} h`,
    daysAgo: (n: number) => `il y a ${n} j`,
    daysAgoShort: (n: number) => `${n} jours`,
    arrivalsTitle: 'Arrivées',
    arrivalsHint: 'Les plus récentes en premier',
    arrivalsNote:
      "Ce sont des éléments bruts collectés, pas des fiches d'incident. Rien ici n'a été vérifié par la rédaction, et une annonce criminelle nommant une organisation ne prouve pas qu'elle a été attaquée.",
    emptyTitle: 'Rien de collecté pour le moment',
    emptyBody:
      "Les collecteurs n'ont rien rapporté. Lancez-les avec « Collecter maintenant », ou regardez les flux ci-dessous — un flux qui n'a jamais répondu affiche la date de son dernier succès.",
    activityTitle: 'Activité de collecte',
    activityHint: 'Éléments collectés par jour, sur deux semaines',
    collected24h: 'Dernières 24 heures',
    inbox: 'En attente de revue',
    published: 'Fiches publiées',
    sourcesTitle: 'Flux',
    sourcesHint: (healthy: number, enabled: number) =>
      `${healthy} sur ${enabled} répondent. Un flux n'est compté ici qu'une fois qu'il a réellement collecté, pas parce qu'il est activé.`,
    allSources: 'Toutes les sources',
    unknownSource: 'Source inconnue',
    scoreTitle: 'Score de pertinence belge, 0 à 100',
    promoted: 'Publiée',
    awaitingReview: 'En attente de revue',
    new: 'Nouveau',
    openSource: 'Ouvrir à la source',
  },

  home: {
    eyebrow: 'Belgique · Renseignement sur les cybermenaces',
    titleLine1: 'Observatoire belge',
    titleLine2: 'des cybermenaces',
    lede: "Cyberincidents, revendications de rançongiciels et fuites de données touchant des organisations belges.",
    kpiIncidents: (year: number) => `Incidents ${year}`,
    kpiCasesSince: (year: number) => `Cas recensés depuis ${year}`,
    kpiReviewedIncidents: (year: number) => `Incidents examinés ${year}`,
    kpiUnreviewedClaimsSince: (year: number) => `Revendications depuis ${year}`,
    kpiCaseBreakdown: (incidents: number, claims: number) =>
      `${incidents} incidents examinés · ${claims} revendications non vérifiées`,
    kpiClaimsCaveat: 'signalements criminels non vérifiés, exclus des incidents confirmés',
    kpiRansomware: 'Rançongiciels',
    kpiDataBreaches: 'Fuites de données',
    kpiPeopleImpacted: 'Personnes touchées',
    kpiOfIncidentsThisYear: (total: number) => `sur ${total} incidents cette année`,
    kpiConfirmedOnly: (orgs: number) => `chiffres confirmés uniquement · ${orgs} organisations suivies`,
    kpiNoConfirmedFigure: (orgs: number) => `aucun chiffre confirmé à ce jour · ${orgs} organisations suivies`,
    feed: 'Flux',
    latestIncidents: 'Derniers incidents',
    liveStripTitle: 'Collecte en direct',
    liveStripBody: (n: number) =>
      `${n} éléments collectés ces dernières 24 heures, bruts et non vérifiés.`,
    openLiveFeed: 'Ouvrir le flux',
    allIncidents: 'Tous les incidents',
    emptyTitle: 'Aucun incident publié pour le moment',
    emptyDescription:
      "Lancez un cycle de collecte et publiez un élément depuis la boîte de réception de l'administration, ou chargez le jeu de démonstration avec npm run db:seed.",
    intelligence: 'Renseignement',
    mostActiveActors: 'Groupes les plus actifs',
    noActorYet: "Aucune revendication enregistrée contre la Belgique à ce jour.",
    lastActivity: 'Dernière activité',
    chronology: 'Chronologie',
    timeline: 'Fil du temps',
    editorialPrinciple: 'Principe éditorial',
    editorialBody:
      "La revendication d'un groupe de rançongiciel n'est jamais présentée comme une attaque confirmée. Chaque fiche indique si elle est revendiquée, rapportée, confirmée, contestée ou résolue, ainsi que les sources qui la fondent.",
    readMethodology: 'Lire la méthodologie',
    unreviewedTitle: 'Revendications non vérifiées',
    unreviewedBody: (count: number) =>
      `${count} annonces de sites d'extorsion nommant une organisation belge sont enregistrées sans examen éditorial.`,
    unreviewedLink: 'Ouvrir le flux brut des revendications',
  },

  incidents: {
    metaTitle: 'Incidents',
    metaDescription:
      "Tous les cyberincidents enregistrés touchant une organisation belge, avec leur statut de vérification et leurs sources.",
    eyebrow: 'Base de données',
    title: 'Incidents',
    lede: "Les fiches sont filtrées et paginées côté serveur. Chaque entrée indique s'il s'agit d'une revendication, d'un signalement ou d'un incident confirmé.",
    emptyTitle: 'Aucun incident ne correspond à ces filtres',
    emptyDescription: 'Élargissez la période ou retirez un filtre.',
    filters: 'Filtres',
    clearFilters: 'Réinitialiser les filtres',
    allTypes: 'Tous les types',
    allSectors: 'Tous les secteurs',
    allProvinces: 'Toutes les provinces',
    allStatuses: 'Tous les statuts',
    allSeverities: 'Toutes les gravités',
    searchPlaceholder: 'Organisation, ville, groupe…',
  },

  incident: {
    notFound: 'Incident introuvable',
    breadcrumb: 'Incidents',
    demoData: 'Données de démonstration',
    claimBanner:
      "Cet incident repose actuellement sur la revendication d'un groupe de rançongiciel et n'a pas été confirmé de façon indépendante.",
    summary: 'Résumé',
    whatIsKnown: 'Ce que l’on sait',
    sourceCaveat: 'Ce que la source ne dit pas',
    chronology: 'Chronologie',
    timeline: 'Fil du temps',
    attackDate: "Date de l'attaque",
    discovered: 'Découverte / premier enregistrement',
    publishedOn: 'Publié sur BelgianBreaches',
    lastUpdate: 'Dernière mise à jour éditoriale',
    sourcesHeading: 'Sources',
    primary: 'Principale',
    sourcesNote:
      "BelgianBreaches ne renvoie que vers des articles de presse et des communications officielles. Jamais vers un site de fuite, et jamais de republication de données exfiltrées.",
    related: 'À rapprocher',
    otherRecords: 'Autres fiches',
    information: 'Informations',
    incidentType: 'Incident',
    threatActor: 'Groupe malveillant',
    organisation: 'Organisation',
    sector: 'Secteur',
    location: 'Localisation',
    discoveredShort: 'Découvert',
    status: 'Statut',
    severity: 'Gravité',
    peopleImpacted: 'Personnes touchées',
    claimedVolume: 'Volume revendiqué',
    servicesImpacted: 'Services perturbés',
    compromisedData: 'Données compromises',
    compromisedDataNote:
      "Catégories de données signalées comme exposées. BelgianBreaches nomme le type de données concerné et ne reproduit jamais la moindre valeur issue d'une fuite.",
    whatStatusMeans: (status: string) => `Ce que « ${status} » signifie`,
    fullMethodology: 'Méthodologie complète',
    tags: 'Étiquettes',
    somethingWrong: 'Une erreur ?',
    correctionsWelcome:
      'Les corrections sont bienvenues et sont traitées par un éditeur humain.',
    reportAnError: 'Signaler une erreur',
  },

  impact: {
    basisNoteClaimed: "ce nombre provient de l'attaquant et n'a pas été vérifié.",
    humanImpact: 'Impact humain',
    peopleAffected: 'Personnes touchées',
    carryAFigure: (quantified: number, total: number) =>
      `${quantified} incidents sur ${total} portent un chiffre`,
    noFigureInPeriod:
      "Aucun incident de cette période ne porte encore de chiffre de personnes touchées.",
    acrossIncidents: (count: number) =>
      `sur ${count} ${count === 1 ? 'incident' : 'incidents'}`,
    keptApart:
      "Ces totaux sont délibérément tenus séparés. Un chiffre publié par un attaquant est une revendication, pas une mesure, et l'ajouter à un décompte confirmé produirait un titre indéfendable.",
    median: 'Médiane',
    p95: '95e centile',
    quantified: 'Chiffrés',
    noFigure: 'Sans chiffre',
    largestRecorded: 'Les plus élevés enregistrés',
  },

  confidence: {
    heading: 'Confiance dans la revendication',
    notAssessed: 'Non évaluée',
    notAssessedBody:
      "Non évaluée. Aucun éditeur n'a encore parcouru la grille de signaux pour cette revendication — ce qui n'est pas la même chose que de la juger faible.",
    netScore: (score: string, count: number) =>
      `Score net ${score} sur ${count} ${count === 1 ? 'signal enregistré' : 'signaux enregistrés'}.`,
    weightsPublished:
      'Les poids sont fixes et publiés : cette note peut donc être vérifiée — et contestée.',
    howScored: 'Comment cette note est calculée',
    supportsHeading: 'Signaux qui étayent une revendication',
    underminesHeading: 'Signaux qui la fragilisent',
    statisticsNote:
      "Comment les revendications enregistrées se situent face à la grille de signaux publiée. « Non évaluée » signifie qu'aucun éditeur n'a encore parcouru la grille — ce n'est pas une note basse.",
    seeMethodology: 'méthodologie',
  },

  claims: {
    metaTitle: 'Revendications brutes',
    metaDescription:
      "Annonces de sites d'extorsion nommant des organisations belges, publiées telles que collectées. Ni incidents, ni vérifiées, ni indexées.",
    eyebrow: 'Non vérifié',
    title: 'Revendications brutes',
    lede: "Annonces de sites d'extorsion nommant une organisation belge, exactement telles que nos collecteurs les ont enregistrées. Personne ne les a examinées. Ce ne sont pas des incidents.",
    warningTitle: 'À lire avant de lire la liste',
    warningBody:
      "Chaque entrée ci-dessous est l'affirmation d'un groupe criminel. Elle n'a pas été vérifiée par un éditeur, l'organisation nommée n'a pas été contactée, et certaines de ces revendications se révéleront fausses, recyclées d'une fuite plus ancienne, ou relatives à un homonyme. Nommer une organisation ici n'affirme pas qu'elle a été compromise.",
    whyPublished: 'Pourquoi les publier',
    whyPublishedBody:
      "Parce que l'alternative est pire. Ces annonces sont déjà publiques sur l'infrastructure des attaquants ; les taire ne protège personne et laisse sans information les personnes dont les données sont peut-être concernées. Les publier comme des revendications brutes, étiquetées et non vérifiées — plutôt que déguisées en incidents — est le juste milieu honnête.",
    notIndexed:
      "Cette page demande aux moteurs de recherche de ne pas l'indexer. Une organisation ne doit pas devenir trouvable via une revendication que personne n'a vérifiée.",
    emptyTitle: 'Aucune revendication non vérifiée enregistrée',
    emptyDescription:
      'Toutes les revendications collectées ont été examinées, promues ou écartées.',
    collectedOn: 'Collectée le',
    claimedBy: 'Revendiqué par',
    reviewState: 'Examen',
    awaitingReview: 'En attente d’examen',
    underReview: 'En cours d’examen',
    promoted: 'Examinée — voir l’incident',
    openIncident: 'Ouvrir la fiche examinée',
    belgiumScore: 'Pertinence Belgique',
    scoreExplainer:
      "La pertinence est notée par les règles déterministes décrites dans la méthodologie, pas par un jugement sur la revendication elle-même.",
    sourceLabel: 'Collectée depuis',
    noLeakLinks:
      "Aucune adresse de site de fuite n'est affichée et aucun lien vers des données volées n'est fourni, ni sur cette page ni ailleurs sur cette plateforme.",
    totalOnRecord: (count: number) => `${count} revendications non vérifiées enregistrées`,
  },

  statistics: {
    metaTitle: 'Statistiques',
    metaDescription:
      "Volumes mensuels, types d'incidents, secteurs, provinces, groupes malveillants et statuts de vérification — calculés depuis la base de données.",
    eyebrow: 'Analyse',
    title: 'Statistiques',
    lede: "Le total des cas recensés additionne les incidents examinés et les revendications brutes, affichés séparément. Les graphiques détaillés portent uniquement sur les incidents examinés.",
    period: 'Période',
    customStart: 'Début personnalisé',
    customEnd: 'Fin personnalisée',
    applyCustomPeriod: 'Appliquer la période',
    reset: 'Réinitialiser',
    invalidRange:
      "Choisissez une date de début et de fin valides ; le début ne peut pas suivre la fin.",
    published: (period: string) => `Publiés (${period})`,
    casesRecorded: (period: string) => `Cas recensés (${period})`,
    reviewedIncidents: (period: string) => `Incidents examinés (${period})`,
    unreviewedClaims: (period: string) => `Revendications non vérifiées (${period})`,
    caseCountNote: (incidents: number, claims: number) =>
      `${incidents} incidents ont été examinés et publiés. ${claims} revendications supplémentaires sont recensées mais restent non vérifiées ; elles ne sont donc pas additionnées aux incidents comme si elles étaient confirmées.`,
    incidentsInYear: (year: number) => `Incidents ${year}`,
    organisations: 'Organisations',
    threatActors: 'Groupes malveillants',
    trend: 'Tendance',
    annualVariation: 'Variation annuelle',
    allPublishedRecords: 'Toutes les fiches publiées',
    noPublishedIncident: 'Aucun incident publié pour le moment.',
    firstYearOnRecord: 'première année enregistrée',
    versus: (delta: string, year: string) => `${delta} par rapport à ${year}`,
    busiestMonth: (period: string) => `Mois le plus chargé (${period})`,
    averagePerMonth: 'Moyenne mensuelle',
    yearVsYear: (current: number, previous: number) => `${current} contre ${previous}`,
    trendCaveat:
      "Une hausse d'une année sur l'autre mesure ce que cette plateforme a enregistré, pas ce qui s'est passé dans le pays. Ajouter une source, ou un groupe qui se met à publier le nom de ses victimes, fait monter cette courbe sans qu'une seule attaque de plus ait eu lieu.",
    volume: 'Volume',
    incidentsPerMonth: 'Incidents examinés par mois',
    mix: 'Répartition',
    byType: 'Par type',
    targets: 'Cibles',
    sectors: 'Secteurs',
    geography: 'Géographie',
    provinces: 'Provinces',
    openTheMap: 'Ouvrir la carte',
    editorial: 'Éditorial',
    verificationStatus: 'Statut de vérification',
    exposure: 'Exposition',
    mostExposedData: 'Données les plus exposées',
    noDataCategory: "Aucun incident publié ne déclare encore de catégorie de données.",
    exposureNote:
      "Part des incidents publiés exposant chaque catégorie. Un point signale les données que le RGPD traite comme particulières ou autrement sensibles.",
    impact: 'Impact',
    severity: 'Gravité',
  },

  groups: {
    metaTitle: 'Groupes malveillants',
    metaDescription:
      "Groupes de rançongiciel et d'extorsion ayant revendiqué des attaques contre des organisations belges.",
    eyebrow: 'Renseignement',
    title: 'Groupes malveillants',
    lede: "Référence publique de renseignement sur les groupes présents dans cette base. Aucune adresse de site de fuite n'est publiée et aucun lien facilitant l'accès à des données volées n'est fourni.",
    emptyTitle: 'Aucun groupe enregistré pour le moment',
    alsoKnownAs: 'alias',
  },

  organisations: {
    metaTitle: 'Organisations',
    metaDescription:
      'Organisations belges apparaissant dans au moins un incident enregistré.',
    eyebrow: 'Répertoire',
    title: 'Organisations',
    lede: "Une organisation qui figure ici est liée à au moins une fiche enregistrée. Sa présence dans ce répertoire n'affirme pas qu'elle a été compromise — lisez toujours le statut de vérification sur l'incident lui-même.",
    emptyTitle: 'Aucune organisation enregistrée pour le moment',
    incidents: 'Incidents',
    lastRecord: 'Dernière fiche',
  },

  map: {
    metaTitle: 'Carte',
    metaDescription: 'Cyberincidents géolocalisés touchant des organisations belges.',
    eyebrow: 'Géographie',
    title: 'Carte',
    lede: "Incidents publiés dont les coordonnées sont connues. Aucun fournisseur de cartographie tiers n'est configuré dans ce prototype : le contour est un schéma tracé à partir de coordonnées réelles, pas un fond de carte tuilé.",
    emptyTitle: 'Aucun incident géolocalisé pour le moment',
    emptyDescription:
      "Ajoutez une ville ou des coordonnées à un incident dans l'administration et il apparaîtra ici.",
  },

  alerts: {
    metaTitle: 'Alertes',
    metaDescription:
      "Avis techniques et alertes de sensibilisation du CCB et de Safeonweb. Les alertes ne sont pas des incidents belges.",
    eyebrow: 'Flux national',
    title: 'Alertes',
    lede: "Avis techniques et alertes de sensibilisation collectés auprès des sources officielles belges. Ce sont des avertissements portant sur des produits, des campagnes et des vulnérabilités — ils sont délibérément tenus hors de la base d'incidents, sauf si un éditeur les rattache à une organisation belge précise.",
    emptyTitle: 'Aucune alerte collectée pour le moment',
    emptyDescription:
      'Lancez npm run ingest pour interroger les flux du CCB et de Safeonweb.',
  },

  about: {
    metaTitle: 'À propos',
    metaDescription:
      "Ce qu'est BelgianBreaches, à qui la plateforme s'adresse, et ce qu'elle n'est délibérément pas.",
    eyebrow: 'À propos',
    title: 'Un observatoire belge indépendant des cyberincidents',
    lede: "Un seul endroit pour voir ce qui arrive réellement aux organisations belges, avec les sources et le niveau de confiance attachés à chaque fiche.",
    whyHeading: 'Pourquoi',
    whyBody:
      "L'information sur les cyberattaques en Belgique est dispersée : un avis officiel ici, un article de presse là, une annonce sur un site de fuite ailleurs. Chaque fragment porte un niveau de confiance très différent, et cette différence disparaît généralement dès que l'histoire est reprise. BelgianBreaches rassemble les fragments et garde la différence visible.",
    audienceHeading: 'À qui elle s’adresse',
    audience1: 'aux équipes sécurité et aux RSSI qui suivent ce qui se passe dans leur pays ;',
    audience2: 'aux journalistes qui ont besoin de remonter à la source originale ;',
    audience3: 'aux pouvoirs publics et aux chercheurs qui suivent les tendances sectorielles ;',
    audience4: "à quiconque cherche à distinguer un incident confirmé d'une revendication criminelle.",
    notHeading: "Ce qu'elle n'est pas",
    not1: "Ce n'est pas un index de fuites et elle ne republie jamais de données volées.",
    not2: "Ce n'est pas une source officielle. Les autorités publient via le CCB et Safeonweb.",
    not3: "Ce n'est pas un agrégateur automatique : rien n'est publié sans examen humain.",
    languagesHeading: 'Langues',
    languagesBody:
      "La plateforme est publiée en français, en néerlandais et en anglais. La Belgique a trois langues officielles, et un site qui nomme des organisations belges ne peut raisonnablement s'adresser à elles dans une seule. Chaque langue a sa propre adresse : une fiche peut donc être partagée et citée dans la langue où elle a été lue.",
    statusHeading: 'État',
    statusBody:
      "Ceci est un prototype V1. La chaîne de collecte, le flux éditorial, le site public et les statistiques fonctionnent de bout en bout ; le jeu de données livré mélange des éléments réellement collectés et des fixtures de démonstration clairement étiquetées. Voir la",
    statusLink: 'méthodologie',
    statusAfter: 'pour les limites.',
  },

  legal: {
    metaTitle: 'Mentions légales',
    metaDescription:
      'Politique de contenu, responsabilité, données personnelles et demandes de retrait.',
    eyebrow: 'Mentions légales',
    title: 'Mentions légales et politique de contenu',
    lede: "Les règles selon lesquelles cette plateforme fonctionne. Cette page est un modèle pour le prototype et ne constitue pas un avis juridique.",
    publisherHeading: 'Éditeur',
    publisherBody:
      "BelgianBreaches est un projet indépendant. L'identité de l'éditeur, le siège social et les coordonnées doivent être complétés avant tout déploiement public.",
    policyHeading: 'Politique de contenu',
    policyIntro: "La plateforme publie de l'information sur des incidents. Elle ne :",
    policy1: "n'héberge pas de dumps, d'archives ni de fichiers exfiltrés ;",
    policy2:
      "ne publie pas de mots de passe, d'identifiants ni de données personnelles issues d'une fuite ;",
    policy3: 'ne distribue pas d’échantillons de rançongiciel ni de fichiers malveillants ;',
    policy4:
      "ne réhéberge pas de sites de fuite et ne publie pas d'adresses facilitant l'accès à des données volées.",
    claimsHeading: 'Revendications et présomption',
    claimsBody:
      "Une annonce publiée par un groupe criminel est une revendication. Elle est consignée comme telle et n'est jamais présentée comme un fait établi. Les organisations nommées dans une revendication sont présumées ne pas avoir été compromises tant qu'aucune confirmation officielle n'existe. Toute organisation peut contester une fiche ; une fiche contestée est marquée comme contestée et la contestation est documentée.",
    personalDataHeading: 'Données personnelles',
    personalDataBody:
      "La plateforme consigne des organisations, pas des individus. Les noms de personnes physiques ne sont pas publiés, sauf s'ils font partie d'une communication publique officielle et sont nécessaires à la compréhension de l'incident. Les demandes relatives aux données personnelles sont traitées via le formulaire de correction.",
    liabilityHeading: 'Responsabilité',
    liabilityBody:
      "L'information est fournie en l'état, à partir de sources publiques, sans garantie d'exhaustivité ni d'exactitude. Elle ne doit pas servir de base unique à une décision juridique, commerciale ou de sécurité.",
    takedownHeading: 'Retrait et correction',
    takedownBefore: 'Les demandes de correction, de contestation ou de retrait sont traitées via le',
    takedownLink: 'formulaire de correction',
    takedownAfter: 'et examinées par un éditeur humain.',
    thirdPartyHeading: 'Contenus de tiers',
    thirdPartyBody:
      "Les liens renvoient vers leurs éditeurs d'origine, qui restent responsables de leur propre contenu. Les images sont référencées depuis leur source et ne sont pas réhébergées.",
  },

  sources: {
    metaTitle: 'Sources',
    metaDescription:
      'Tous les flux collectés par BelgianBreaches, avec leur niveau de confiance et leur état.',
    eyebrow: 'Transparence',
    title: 'Sources',
    lede: "La plateforme ne collecte que des flux publics. Chaque source porte un niveau de confiance qui détermine le statut de vérification par défaut de tout ce qui en découle — un site criminel ne peut jamais produire un incident confirmé.",
    items: 'Éléments',
    lastSync: 'Dernière synchro',
    interval: 'Intervalle',
    minutes: (value: number) => `${value} min`,
  },

  reportError: {
    metaTitle: 'Signaler une erreur',
    metaDescription:
      'Signaler une erreur factuelle, contester une revendication ou demander un retrait.',
    eyebrow: 'Corrections',
    title: 'Signaler une erreur',
    lede: "Chaque signalement est lu par un éditeur humain. Une fiche peut être corrigée, marquée comme contestée ou retirée.",
    whatNext: 'Ce qui se passe ensuite',
    step1: 'Le signalement est consigné avec la fiche concernée.',
    step2: "Un éditeur le vérifie face aux sources d'origine.",
    step3before: 'La fiche est corrigée, marquée comme',
    step3disputed: 'contestée',
    step3after: 'ou retirée.',
    step4: "La modification est inscrite au journal d'audit interne.",
    representingNote:
      "Si vous représentez une organisation nommée dans une revendication, précisez-le dans le message. Une contestation émanant de l'organisation elle-même est consignée sur l'incident et affichée publiquement.",
  },

  reportForm: {
    referenceLabel: "Référence de l'incident",
    referenceHint: "Identifiant ou URL de la fiche, si le signalement en concerne une.",
    referencePlaceholder: 'ex. gemeente-varenbeek-ransomware',
    categoryLabel: 'Catégorie',
    categoryFactual: 'Erreur factuelle',
    categoryContest: 'Contester une revendication visant mon organisation',
    categoryRemoval: 'Demande de retrait',
    categoryOther: 'Autre',
    messageLabel: "Qu'est-ce qui est inexact ?",
    messageHint: 'Soyez précis. 20 caractères minimum.',
    messagePlaceholder: "Décrivez l'inexactitude et, si possible, indiquez une source.",
    contactLabel: 'Contact (facultatif)',
    contactHint: 'E-mail ou téléphone, utilisés uniquement pour le suivi de ce signalement.',
    honeypotLabel: 'Site web',
    sending: 'Envoi…',
    send: 'Envoyer le signalement',
  },

  group: {
    notFound: 'Groupe introuvable',
    description: (name: string) =>
      `Revendications enregistrées contre des organisations belges par ${name}.`,
    breadcrumb: 'Groupes malveillants',
    recordsEyebrow: (count: number) =>
      `${count} ${count === 1 ? 'fiche belge' : 'fiches belges'}`,
    linkedIncidents: 'Incidents liés',
    emptyTitle: 'Aucune fiche belge liée à ce groupe',
    profile: 'Profil',
    belgianClaims: 'Revendications belges',
    firstInDatabase: 'Première dans la base',
    lastActivity: 'Dernière activité',
    knownAliases: 'Alias connus',
    targetedSectors: 'Secteurs visés',
    caveat:
      "Une annonce de ce groupe est une revendication, pas une compromission confirmée. BelgianBreaches ne publie pas d'adresses de sites de fuite ni aucun lien facilitant l'accès à des données volées.",
  },

  organisation: {
    notFound: 'Organisation introuvable',
    description: (name: string) => `Cyberincidents enregistrés impliquant ${name}.`,
    breadcrumb: 'Organisations',
    recordsEyebrow: (count: number) => `${count} ${count === 1 ? 'fiche' : 'fiches'}`,
    linkedIncidents: 'Fiches',
    emptyTitle: 'Aucune fiche pour cette organisation',
    profile: 'Profil',
    sector: 'Secteur',
    location: 'Localisation',
    website: 'Site web',
    records: 'Fiches',
    lastRecord: 'Dernière fiche',
    incidentHistory: 'Historique des incidents',
    emptyPublished: 'Aucun incident publié pour cette organisation',
    city: 'Ville',
    province: 'Province',
    domain: 'Domaine',
    officialWebsite: 'Site officiel',
    latestSources: 'Dernières sources',
    externalSource: 'Source externe',
    caveat:
      "La présence dans ce répertoire n'affirme pas que l'organisation a été compromise. Lisez le statut de vérification sur chaque fiche.",
  },

  sectors: {
    metaTitle: 'Secteurs',
    metaDescription:
      "Quelles parties de l'économie belge reviennent le plus souvent dans les fiches, et ce qui est revendiqué contre chacune.",
    eyebrow: 'Cibles',
    title: 'Secteurs',
    lede: "Toutes les informations sectorisées récoltées depuis le début du suivi, sans limite de temps. Les incidents examinés et les revendications non vérifiées restent séparés.",
    emptyTitle: 'Aucune information sectorisée récoltée',
    allHistory: 'Total historique',
    reviewedIncidents: 'Examinés',
    unreviewedClaims: 'Non vérifiées',
    casesAllTime: 'cas recensés, toutes périodes',
    incidents: 'Incidents',
    organisations: 'Organisations',
    caveat:
      "Ces décomptes comparent ce que la plateforme a enregistré, pas l'exposition réelle d'un secteur. Un secteur davantage couvert par la presse, ou qu'un groupe d'attaquants est en train de parcourir, paraîtra plus agité qu'un voisin plus discret qui n'est pas plus sûr pour autant. Les entrées sans secteur précis sont regroupées dans « Autre ».",
    notFound: 'Secteur introuvable',
    detailDescription: (name: string) =>
      `Cyberincidents enregistrés touchant le secteur ${name} en Belgique.`,
    breadcrumb: 'Secteurs',
    incidentsIn: (name: string) => `Incidents dans le secteur ${name}`,
    mostTargeted: 'Organisations les plus touchées',
    activeActors: 'Groupes actifs dans ce secteur',
    perMonth: 'Incidents examinés par mois',
    verificationMix: 'Statut de vérification',
    typeMix: 'Par type',
    allIncidents: 'Tous les incidents de ce secteur',
    noIncidents: 'Aucun incident publié dans ce secteur',
  },

  afterBreach: {
    metaTitle: 'Que faire après une fuite',
    metaDescription:
      "Les démarches concrètes en Belgique après l'exposition de vos données : Fraud Stop, Docstop, la police, l'Autorité de protection des données.",
    eyebrow: 'Pratique',
    title: 'Que faire après une fuite',
    lede: "Les numéros et formulaires belges qui comptent vraiment, dans l'ordre où ils comptent. Commencez par le haut.",
    scopeTitle: "Être nommé ici ne signifie pas que vos données ont fuité",
    scopeBody:
      "La plupart des fiches de cette plateforme sont des revendications d'un groupe criminel visant une organisation. Une revendication ne prouve pas qu'il y a eu vol, et ne dit rien sur la présence de vos propres données. Utilisez cette page si une organisation vous a informé que vous êtes concerné, si vous avez reçu une notification au titre du RGPD, ou si vous constatez une fraude sur vos comptes — pas parce qu'un nom familier figure dans la liste.",
    urgentLabel: "À faire en premier",
    verifiedOn: (date: string) =>
      `Numéros et adresses vérifiés le ${date} auprès des sources officielles.`,
    verifiedNote:
      "Cette page est un résumé, pas un avis juridique, et elle peut se périmer. En cas de divergence avec l'autorité vers laquelle elle renvoie, c'est l'autorité qui a raison.",
    relatedTitle: 'À lire aussi',
    readMethodology: 'Comment les fiches sont qualifiées ici',
  },

  regulator: {
    metaTitle: 'Régulateur',
    metaDescription:
      "Décisions de l'Autorité de protection des données, collectées telles que publiées. Des suites réglementaires, pas des incidents.",
    eyebrow: 'Application',
    title: 'Autorité de protection des données',
    lede: "Ce que l'autorité de contrôle belge a décidé, collecté depuis sa propre liste de publications. Il s'agit d'activité réglementaire, pas d'un relevé de fuites.",
    notIncidentsTitle: 'Ce ne sont pas des incidents',
    notIncidentsBody:
      "Une décision est une suite réglementaire, souvent des années après les faits et fréquemment à propos de quelque chose qui n'a jamais été une fuite : un droit d'accès refusé, une caméra illicite, un fichier de prospection. Elle reste dans son propre flux et ne devient jamais une fiche d'incident par elle-même.",
    total: (count: number) => `${count} publications collectées`,
    perYear: 'Publications par année',
    byKind: 'Par nature',
    kindSubstance: 'Décision quant au fond',
    kindDismissed: 'Classement sans suite',
    kindDecision: 'Décision',
    kindSettlement: 'Décision de transaction',
    kindWarning: 'Avertissement',
    kindReprimand: 'Réprimande',
    kindCourt: 'Arrêt de la Cour des marchés',
    kindOther: 'Autre',
    emptyTitle: 'Aucune publication collectée pour le moment',
    emptyDescription: "Lancez un cycle de collecte pour interroger l'autorité.",
    openOriginal: 'Ouvrir la publication',
    sourceNote:
      "Collecté depuis la liste de publications de l'autorité. Les documents sont liés à leur source et jamais réhébergés ; l'autorité les publie dans la langue de la procédure d'origine.",
    yearUnknown: 'Sans date',
    linksHeading: 'Suites réglementaires',
    linksLede: "Publications de l'Autorité de protection des données rattachées à cette fiche par la rédaction.",
    relationSameCase: 'Porte sur cet incident',
    relationSameOrganisation: 'Même organisation, autre affaire',
    relationRelated: 'À lire à côté',
    linksCaveat:
      "Rattachées à la main, jamais déduites. L'autorité pseudonymise l'essentiel de ce qu'elle publie et les notifications qui lui sont faites ne sont pas publiques : une fiche sans rattachement n'est donc pas une fiche pour laquelle rien n'a été notifié, décidé ou instruit.",
    linksAdminHeading: 'Publications du régulateur',
    linksAdminHint:
      "Les suggestions viennent d'une comparaison du nom de l'organisation avec les titres et résumés des publications. La plupart des décisions désignent les parties par X et Y : l'absence de suggestion est le cas normal. Rattacher est un acte éditorial — ne choisissez « Porte sur cet incident » que si la décision porte réellement dessus.",
    linksAdminSuggested: "Publications nommant cette organisation",
    linksAdminNoSuggestions:
      "Aucune publication ne nomme cette organisation. C'est le résultat habituel et cela ne signifie rien.",
    linksAdminNoOrganisation: "Rattachez une organisation à la fiche pour obtenir des suggestions.",
    linksAdminRelation: 'Relation',
    linksAdminNote: 'Note affichée aux lecteurs',
    linksAdminAttach: 'Rattacher',
    linksAdminNone: 'Rien de rattaché.',
    linksAdminManual: "Rattacher n'importe quelle publication",
    linksAdminManualHint:
      "L'autorité pseudonymisant la plupart des décisions, un rédacteur qui en reconnaît une doit pouvoir la rattacher sans correspondance de nom. Publications récentes, les plus récentes d'abord.",
    linksAdminPick: 'Publication',
    linksAdminMatchedTitle: 'nom dans le titre',
    linksAdminMatchedDescription: 'nom dans le résumé',
  },

  crossBorder: {
    metaTitle: 'Transfrontalier',
    metaDescription:
      "Les organisations belges appartenant à un groupe étranger, et ce qu'une annonce nommant ce groupe dit — ou ne dit pas — de la Belgique.",
    eyebrow: 'Transfrontalier',
    title: 'Entités belges, groupes étrangers',
    lede: "Une part importante des organisations nommées ici appartiennent à un groupe dont le siège est ailleurs. Cela change le sens d'une fiche : ce site enregistre donc quelle entité la source a réellement nommée.",
    noteHeading: 'Transfrontalier',
    partOfGroup: (parent: string, country: string) =>
      `Enregistrée comme faisant partie de ${parent}, groupe établi en ${country}.`,
    parentLabel: 'Groupe',
    sourceLabel: "D'où cela vient",
    scopeHeading: 'Quelle entité a été nommée',
    caveat:
      "Un groupe d'extorsion annonce la marque qu'il reconnaît, pas l'entité juridique qu'il a compromise. Une annonce nommant un groupe doté d'une filiale belge ne prouve pas que des données belges ont été prises, et une annonce nommant l'entité belge ne prouve pas que le reste du groupe a été épargné. Quand une fiche sait laquelle a été nommée, elle le dit ; quand personne n'a tranché, elle le dit aussi.",
    whyTitle: "Pourquoi cela compte ici",
    whyBody:
      "La Belgique est une petite économie ouverte et beaucoup de ses plus gros employeurs sont des filiales d'un groupe français, néerlandais, allemand ou luxembourgeois. Un incident est souvent traité, communiqué et notifié à l'étranger — sous un autre régulateur, dans une autre langue — pendant que l'entité belge ne dit rien. L'inverse est tout aussi fréquent : une filiale belge apparaissant sur un site de fuite sous le nom de sa maison mère.",
    limitsTitle: "Ce que ces décomptes ne sont pas",
    limitsBody:
      "L'appartenance à un groupe est saisie à la main, à partir d'une source nommée, et seulement pour les organisations que quelqu'un a vérifiées. Ces chiffres décrivent donc les fiches de ce site où la question a été posée — pas l'économie belge. Une fiche sans groupe enregistré n'est pas une fiche portant sur une entreprise indépendante : c'est le plus souvent une fiche que personne n'a encore vérifiée.",
    byCountryTitle: 'Fiches par pays du groupe',
    byScopeTitle: "L'entité nommée par la source",
    statsOrganisations: (count: number) =>
      `${count} ${count === 1 ? 'organisation enregistrée' : 'organisations enregistrées'} comme faisant partie d'un groupe étranger`,
    statsRecords: (records: number, total: number) =>
      `${records} des ${total} fiches publiées s'y rattachent`,
    recordsTitle: 'Fiches rattachées à un groupe étranger',
    emptyTitle: 'Aucune appartenance transfrontalière enregistrée',
    emptyDescription:
      "L'appartenance à un groupe se saisit à la main, avec sa source. Rien n'est déduit ici : cette page reste vide tant qu'un rédacteur n'en a pas enregistré une.",
    adminParentName: 'Groupe',
    adminParentCountry: 'Pays du groupe (ISO-3166 alpha-2)',
    adminParentSource: "Source de l'appartenance",
    adminParentHint:
      "L'actionnariat est une affirmation factuelle sur une entreprise nommée et cette plateforme ne tient aucun registre : un groupe exige donc une source — le site du groupe, la fiche BCE/KBO, un rapport annuel. Rien n'est déduit d'un domaine ni d'un nom.",
    adminScope: "L'entité nommée par la source",
    adminScopeHint:
      "Laissez non tranché plutôt que de deviner. « Le groupe » est la réponse honnête chaque fois qu'une annonce porte une marque et que la filiale belge est une hypothèse.",
    adminScopeNone: 'Non tranché',
  },

  redaction: {
    metaTitle: 'Fiche retirée',
    badge: 'Retirée',
    title: 'Cette fiche a été retirée',
    lede: "Une fiche a été publiée à cette adresse et a depuis été retirée. La page répond toujours afin que quiconque arrive par un lien, une citation ou un résultat de recherche apprenne ce qu'elle est devenue, plutôt que de ne rien trouver.",
    whyHeading: "Ce qui s'est passé",
    reasonLabel: 'Motif',
    dateLabel: 'Retirée le',
    originallyPublished: 'Publiée initialement le',
    urlKept:
      "Le contenu de la fiche n'est pas affiché ici, pas plus que les notes qui y avaient été ajoutées : ces notes décrivent ce qui a été retiré. L'adresse est conservée délibérément — la casser disperserait précisément les lecteurs qui ont le plus besoin de voir ceci, ceux qui détiennent encore un lien vers la version erronée.",
    backToIncidents: 'Toutes les fiches',
    readMethodology: 'Comment les fiches sont qualifiées ici',
    adminHeading: 'Retirer cette fiche',
    adminHint:
      "La fiche conserve son URL et répond 200 avec le motif ci-dessous. Elle quitte toutes les listes, statistiques, recherches, flux et digests, puisque tous filtrent sur PUBLISHED. La suppression est un autre bouton et ne laisse aucune trace pour les lecteurs.",
    adminReason: 'Motif',
    adminNote: 'Note publique',
    adminNoteHint:
      "Affichée sur la page de retrait. Dites ce qui s'est passé sans redire ce qui a été retiré — ne renommez pas l'organisation ici. 10 à 2000 caractères.",
    adminSubmit: 'Retirer',
    adminRestore: 'Repasser en brouillon',
    adminRestoreHint:
      "Remet la fiche en DRAFT et efface le retrait. Le journal d'audit conserve les deux actes.",
    adminCurrent: 'Cette fiche est retirée.',
  },

  nis2: {
    metaTitle: 'NIS2',
    metaDescription:
      "Quels secteurs suivis ici figurent aux annexes de NIS2, ce que ces annexes nomment réellement, et ce qu'une étiquette sectorielle ne dit pas d'une organisation.",
    eyebrow: 'Réglementation',
    title: 'NIS2 et les secteurs de ce site',
    lede: "Les fiches portent une note lorsque le secteur auquel elles se rattachent figure à une annexe de la directive NIS2. C'est une note sur le secteur. Ce n'est pas une affirmation sur l'organisation.",
    annexI: 'NIS2 annexe I',
    annexII: 'NIS2 annexe II',
    annexIFull: 'Annexe I — secteurs hautement critiques',
    annexIIFull: 'Annexe II — autres secteurs critiques',
    noteHeading: 'Cadre réglementaire',
    sectorAppears: (heading: string) =>
      `Le secteur enregistré ici figure à l'annexe sous « ${heading} ».`,
    notAStatus:
      "Ceci dit quelque chose du secteur, pas de l'organisation. L'application de NIS2 à une entité dépend de sa taille et de son activité, et le registre des entités enregistrées auprès du CCB n'est pas public — rien ici n'affirme donc que cette organisation est une entité réglementée.",
    whatThisMeans: 'Ce que couvre NIS2',
    coverageMapped: 'Figure à l’annexe',
    coveragePartial: 'Partiellement visé',
    outOfScope: 'Absent des annexes',
    tableSector: 'Secteur',
    tableAnnex: 'Annexe',
    tableScope: "Ce que l'annexe nomme",
    tableRecords: 'Fiches',
    breakdownTitle: 'Fiches publiées par annexe',
    breakdownNote:
      "Compté à partir du secteur enregistré sur chaque fiche, qui est notre propre classification et non une qualification réglementaire. Une fiche comptée sous l'annexe I est une fiche portant sur une organisation d'un secteur listé — rien de plus. Une fiche dont l'organisation n'a pas de secteur enregistré n'est pas comptée du tout.",
    whatItIsTitle: "Ce qu'est NIS2",
    whatItIsBody:
      "La directive (UE) 2022/2555 impose un socle d'obligations de sécurité et des délais de notification d'incident aux organisations des secteurs que ses deux annexes énumèrent. L'annexe I vise les secteurs hautement critiques — énergie, transports, secteur bancaire, santé, eau, infrastructure numérique, administration publique, espace. L'annexe II vise d'autres secteurs critiques — services postaux, déchets, produits chimiques, denrées alimentaires, une partie de la fabrication, fournisseurs numériques, recherche.",
    belgiumTitle: 'En Belgique',
    belgiumBody:
      "La directive a été transposée par la loi du 26 avril 2024, en vigueur depuis le 18 octobre 2024. Le Centre pour la Cybersécurité Belgique est l'autorité nationale et opère le CSIRT national ; les entités concernées devaient s'y enregistrer, et le référentiel CyberFundamentals est le cadre d'assurance qu'il publie.",
    deadlinesTitle: 'Le compte à rebours de notification',
    deadlinesBody:
      "Pour un incident important, une entité concernée doit au CSIRT une alerte précoce dans les 24 heures, une notification plus complète dans les 72 heures, et un rapport final dans le mois. Ces délais expliquent en partie qu'une trace publique puisse apparaître bien avant que l'organisation ne dise quoi que ce soit : l'obligation de notifier vise l'autorité, pas le public.",
    limitsTitle: 'Ce que cette page ne peut pas vous dire',
    limitsBody:
      "Trois choses, toutes assumées. Elle ne peut pas dire si une organisation nommée relève de NIS2, car cela dépend d'effectifs et d'un chiffre d'affaires que nous n'avons pas. Elle ne peut pas dire si un incident a été notifié, car les notifications au CCB ne sont pas publiées. Et elle ne peut pas dire qu'une organisation a respecté ou non ses obligations — c'est un constat de supervision, et aucune étiquette de ce site n'en repose sur un.",
    listedTitle: 'Secteurs figurant à une annexe',
    unlistedTitle: 'Secteurs absents des annexes',
    unlistedNote:
      "Listés ici plutôt qu'omis, pour qu'il soit visible qu'ils ont été examinés. Un secteur hors annexes n'est pas un secteur où rien n'arrive : c'est un secteur que NIS2 ne nomme pas.",
  },

  updates: {
    heading: 'Suivi éditorial',
    lede: 'Ce qui a changé sur cette fiche après sa publication, et quand.',
    kindUpdate: 'Mise à jour',
    kindCorrection: 'Correction',
    kindClarification: 'Précision',
    kindResponse: "Réponse de l'organisation",
    correctionNote:
      "Les corrections sont ajoutées, jamais appliquées en silence. Le texte d'origine reste en place.",
    addHeading: 'Ajouter au suivi',
    kindLabel: 'Nature',
    bodyLabel: 'Entrée',
    bodyHint: 'Ce qui a changé, et ce que cela change à la fiche. 10 à 2000 caractères.',
    dateLabel: 'Datée du',
    submit: "Ajouter l'entrée",
    remove: 'Retirer',
    empty: 'Rien n’a été ajouté depuis la publication.',
  },

  watchlist: {
    metaTitle: 'Alertes e-mail',
    metaDescription:
      "Recevez un résumé des nouvelles fiches concernant les secteurs de votre choix. Double opt-in, désinscription en un clic, rien de conservé au-delà de l'adresse.",
    eyebrow: 'Alertes',
    title: 'Alertes e-mail',
    lede: "Un résumé de ce qui a été publié, filtré selon ce que vous avez demandé. Pas de pixel de suivi, pas de tiers, et aucun message que vous n'avez pas demandé.",
    emailLabel: 'Adresse e-mail',
    frequencyLabel: 'Fréquence',
    daily: 'Quotidienne',
    weekly: 'Hebdomadaire',
    sectorsLabel: 'Secteurs',
    sectorsHint: 'Ne cochez rien pour être informé de tous.',
    typesLabel: "Types d'incident",
    typesHint: 'Ne cochez rien pour être informé de tous.',
    confirmedOnlyLabel: 'Uniquement les fiches confirmées par une source officielle',
    confirmedOnlyHint:
      "La plupart des fiches ici sont des revendications non vérifiées. Cochez ceci pour n'être averti qu'une fois qu'une organisation ou une autorité a confirmé.",
    submit: 'Envoyez-moi le lien de confirmation',
    privacyHeading: 'Ce que devient votre adresse',
    privacyBody:
      "Elle est conservée pour vous envoyer ces résumés, et rien d'autre. Pas de nom, pas d'adresse IP, aucun suivi. Rien n'est envoyé tant que vous n'avez pas suivi le lien que nous vous adressons, une adresse non confirmée est supprimée après quatorze jours, et chaque message contient une désinscription en un clic.",
    pendingTitle: 'Vérifiez votre boîte',
    pendingBody:
      "Si cette adresse peut recevoir notre courrier, un lien de confirmation est en route. Rien n'est envoyé tant que vous ne l'avez pas suivi. Nous n'indiquons pas si l'adresse était déjà inscrite : cela permettrait de tester des adresses via ce formulaire.",
    errorGeneric: "Cela n'a pas fonctionné. Vérifiez l'adresse et réessayez.",
    errorEmail: 'Saisissez une adresse e-mail valide.',
    errorMailer:
      "La confirmation n'a pas pu être envoyée : aucun fournisseur de messagerie n'est configuré sur ce déploiement. Rien n'a été enregistré pour votre adresse.",
    confirmTitle: 'Inscription confirmée',
    confirmBody:
      'Vous recevrez le prochain résumé. Vous pouvez arrêter à tout moment avec le lien ci-dessous.',
    confirmInvalidTitle: "Ce lien n'est plus valable",
    confirmInvalidBody:
      'Un lien de confirmation ne peut servir qu’une fois. Réinscrivez-vous pour en obtenir un nouveau.',
    unsubscribeTitle: 'Désinscription effectuée',
    unsubscribeBody: 'Plus aucun résumé ne sera envoyé à cette adresse.',
    unsubscribeInvalidTitle: "Ce lien n'est pas valable",
    unsubscribeInvalidBody:
      "Utilisez le lien de désinscription figurant dans l'un des résumés reçus, ou écrivez-nous.",
    unsubscribeNow: 'Se désinscrire',
    keepThisLink: 'Conservez ce lien si vous souhaitez vous désinscrire plus tard',
    backToSubscribe: 'Retour à la page des alertes',
    digestSubject: (count: number) =>
      `${count} ${count === 1 ? 'nouvelle fiche' : 'nouvelles fiches'} sur BelgianBreaches`,
    digestIntro: (count: number) =>
      `${count} ${count === 1 ? 'nouvelle fiche correspond' : 'nouvelles fiches correspondent'} à votre alerte. Chaque ligne indique son statut de vérification — une revendication n'est pas une attaque confirmée.`,
    digestCaveat:
      "Les fiches marquées Revendiqué proviennent d'un groupe criminel et n'ont pas été confirmées de façon indépendante.",
    unsubscribeLine: 'Se désinscrire',
    notConfiguredNotice:
      "L'envoi d'e-mails n'est pas configuré sur ce déploiement, le formulaire est donc désactivé. Le mécanisme d'inscription est complet — seul l'identifiant du fournisseur manque.",
  },

  methodology: {
    metaTitle: 'Méthodologie',
    metaDescription:
      "Comment BelgianBreaches collecte, note, dédoublonne et vérifie l'information, et comment les corrections sont traitées.",
    eyebrow: 'Transparence',
    title: 'Méthodologie',
    lede: "Comment l'information parvient à cette plateforme, comment elle est qualifiée, et ce que la plateforme se refuse délibérément à faire.",

    whereFrom: "D'où vient l'information",
    whereFromP1:
      "BelgianBreaches ne collecte que des flux publics. Quatre familles de sources sont utilisées dans cette version : le flux d'actualités officiel du Centre pour la Cybersécurité Belgique, son flux d'avis techniques, le flux de sensibilisation Safeonweb, et un agrégateur de revendications publiées sur des sites de fuite. Des flux de presse spécialisée et généraliste peuvent être ajoutés à tout moment depuis l'administration. La liste complète en direct se trouve sur la",
    sourcesPage: 'page des sources',
    whereFromP2:
      "Aucune intelligence artificielle n'intervient. La collecte, le filtrage, la notation et la détection de doublons sont des moteurs de règles déterministes : la même entrée produit toujours la même sortie, et chaque décision peut être expliquée.",

    verificationHeading: 'Statut de vérification',
    verificationP1:
      "La distinction entre une revendication et un incident confirmé est la colonne vertébrale de cette plateforme. Un groupe de rançongiciel qui publie le nom d'une victime émet une revendication, pas une preuve. Chaque fiche porte l'un des cinq états suivants :",
    verificationP2:
      "Une entrée provenant d'un site criminel est enregistrée comme Revendiquée et ne peut jamais passer automatiquement à Confirmée. Seul un éditeur peut modifier cet état, sur la base d'une déclaration de l'organisation, d'une autorité ou d'une autre source officielle.",

    confidenceHeading: 'Confiance dans la revendication',
    confidenceP1:
      "Le statut de vérification indique sur quel type de déclaration repose une fiche. Il ne dit pas si la revendication tient, et la plupart restent au stade Revendiqué longtemps — parfois indéfiniment, car les organisations ne sont pas tenues de commenter. Un second axe, indépendant, mesure cela : la confiance dans la revendication.",
    confidenceP2:
      "Les agrégateurs qualifient couramment une revendication de « crédible » sans dire ce qui la rend crédible. Cela revient à demander au lecteur de se fier à l'intuition d'un éditeur. Ici, l'éditeur coche au contraire les faits qu'il a constatés, chaque fait porte un poids fixe et publié, et le niveau est calculé à partir du total. La même grille figure sur chaque fiche d'incident : la note peut donc être vérifiée — et contestée par l'organisation nommée.",
    confidenceThresholds: (high: number, medium: number) =>
      `Les poids favorables moins les poids défavorables donnent un score net. À partir de +${high} la revendication est notée confiance élevée, à partir de +${medium} moyenne, et à zéro ou en dessous faible.`,
    confidenceP3:
      "Deux propriétés de cette échelle comptent plus que les chiffres. Un incident pour lequel aucun signal n'a été enregistré est non évalué, ce qui n'est pas la même chose qu'une confiance faible : la plateforme ingère automatiquement les annonces des sites de fuite, et noter une annonce non examinée serait rendre un verdict que personne n'a prononcé. Et une revendication à confiance élevée reste une revendication — seule l'organisation, une autorité ou une autre source officielle fait passer une fiche à Confirmée.",

    rawClaimsHeading: 'Publier les revendications non vérifiées',
    rawClaimsP1:
      "Les revendications qu'aucun éditeur n'a examinées sont publiées dans un flux distinct plutôt que mêlées à la base d'incidents. Elles gardent leur propre vocabulaire, leur propre avertissement, et ne portent aucun statut de vérification puisque aucun n'a été établi.",
    rawClaimsP2:
      "Ce flux demande aux moteurs de recherche de ne pas l'indexer. Le raisonnement est asymétrique : une organisation nommée à tort dans une revendication non examinée en supporte le coût pendant des années dans les résultats de recherche, tandis qu'un lecteur qui cherche ce flux peut toujours y accéder depuis ici. Publier est le choix transparent ; indexer serait un choix négligent.",

    scoringHeading: 'Notation de la pertinence belge',
    scoringP1:
      "Les sources qui n'indiquent pas de pays sont notées par un moteur de règles transparent. Chaque règle déclenchée ajoute ou retire des points, et le détail est visible par les éditeurs sur chaque élément :",
    scoreCountryCode: 'code pays explicitement BE',
    scoreBelgianDomain: 'domaine belge (.be, .brussels, .vlaanderen)',
    scoreCityInTitle: 'ville ou région belge dans le titre',
    scoreCountryInTitle: 'nom du pays dans le titre',
    scoreKnownOrganisation: 'organisation belge connue',
    scoreCountryInBody: 'nom du pays dans le corps du texte',
    scoreForeignContext: 'contexte manifestement étranger',
    scoringP2:
      "Un score élevé fait d'un élément un candidat. Ce n'est pas un incident tant qu'un éditeur ne l'a pas examiné, résumé et publié.",

    dedupeHeading: 'Traitement des doublons',
    dedupeP1:
      "Un même événement est généralement rapporté par plusieurs médias. Cinq niveaux de déduplication sont appliqués : identifiant de source identique, URL canonique identique, empreinte de titre normalisé identique, même sujet dans une fenêtre de trois jours, et similarité des titres. Les trois premiers écartent la copie automatiquement ; les deux derniers ne lèvent qu'un signalement, et la fusion reste toujours une décision humaine.",

    limitsHeading: 'Limites',
    limit1:
      "La couverture dépend de ce que publient les sources configurées. L'absence n'est pas une preuve.",
    limit2:
      "Une revendication peut être fausse, exagérée, ou viser un fournisseur plutôt que l'organisation nommée.",
    limit3:
      'Le secteur, la ville et la province sont des attributions éditoriales et peuvent être approximatifs.',
    limit4: "La carte utilise un contour schématique, pas un fond de carte géodésique.",
    limit5:
      "Les dates proviennent de la source et peuvent refléter la publication plutôt que l'attaque elle-même.",

    notDoHeading: 'Ce que cette plateforme ne fait pas',
    notDo1:
      "Elle n'héberge ni ne duplique de données volées, de dumps, d'identifiants ou de fichiers exfiltrés.",
    notDo2:
      "Elle ne publie pas d'adresses de sites de fuite ni de liens facilitant l'accès à des données volées.",
    notDo3: "Elle n'affiche pas de données personnelles issues d'une fuite.",
    notDo4: "Elle ne télécharge pas automatiquement de fichiers depuis une infrastructure criminelle.",

    correctionsHeading: 'Corrections',
    correctionsP1:
      "Les corrections sont bienvenues de la part de quiconque, et en particulier des organisations concernées. Une erreur signalée est examinée par un éditeur humain, et la fiche est mise à jour, marquée comme contestée ou retirée selon le cas. Utilisez le formulaire",
    reportErrorLink: 'signaler une erreur',
    correctionsP2: '.',

    pipeline: 'Chaîne de traitement',
    pipelineSteps: [
      'Sources externes',
      'Connecteurs',
      'Normalisation',
      'Filtrage déterministe',
      'Détection de doublons',
      'Boîte de réception',
      'Examen éditorial',
      'Incident',
      'Publication',
    ],
    reportErrorAside: 'Signaler une erreur',
    reportErrorAsideBody:
      "Vous avez repéré une inexactitude, ou souhaitez contester une fiche concernant votre organisation ?",
    openTheForm: 'Ouvrir le formulaire',
  },

  notFound: {
    title: 'Page introuvable',
    description: "Cette adresse ne correspond à aucune fiche de la plateforme.",
    backHome: "Retour à l'accueil",
  },
};
