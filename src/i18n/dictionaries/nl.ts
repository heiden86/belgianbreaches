import type { Dictionary } from './en';

/**
 * Dutch dictionary.
 *
 * Belgian Dutch, not Netherlands Dutch: the national authority is the CCB, the
 * supervisory authority the GBA, and the vocabulary follows what Safeonweb
 * itself publishes ("gijzelsoftware" rather than the English loanword, "datalek"
 * rather than "datalekkage"). The editorial states mirror the French ones
 * exactly — a record must not read as more or less certain depending on which
 * language a reader picked.
 */
export const nl: Dictionary = {
  meta: {
    siteName: 'BelgianBreaches',
    tagline: 'Observatorium voor cyberdreigingen in België',
    description:
      'Cyberincidenten, claims van gijzelsoftwaregroepen en datalekken bij Belgische organisaties. Een onafhankelijk monitoringplatform.',
    languageName: 'Nederlands',
    switchLanguage: 'Taal',
  },

  common: {
    skipToContent: 'Naar de inhoud',
    open: 'Openen',
    openMenu: 'Menu openen',
    closeMenu: 'Menu sluiten',
    search: 'Zoeken',
    readMore: 'Lees verder',
    source: 'bron',
    sources: 'bronnen',
    person: 'persoon',
    people: 'personen',
    incident: 'incident',
    incidents: 'incidenten',
    unknownSource: 'Onbekende bron',
    belgium: 'België',
    none: '—',
    live: 'Live',
    lastSync: 'Laatste synchronisatie',
    activeSources: (count: number) => `${count} actieve bronnen`,
    noPriorPeriod: 'geen voorgaande periode',
    page: 'Pagina',
    of: 'van',
    previous: 'Vorige',
    next: 'Volgende',
    results: (count: number) => `${count} resultaten`,
  },

  filters: {
    search: 'Zoeken',
    searchPlaceholder: 'Organisatie, stad…',
    period: 'Periode',
    allTime: 'Alles',
    days7: '7 dagen',
    days30: '30 dagen',
    days90: '90 dagen',
    months12: '12 maanden',
    type: 'Type',
    allTypes: 'Alle types',
    status: 'Status',
    allStatuses: 'Alle statussen',
    severity: 'Ernst',
    allSeverities: 'Alle ernstniveaus',
    threatActor: 'Groep',
    allActors: 'Alle groepen',
    organisation: 'Organisatie',
    allOrganisations: 'Alle organisaties',
    sector: 'Sector',
    allSectors: 'Alle sectoren',
    province: 'Provincie',
    allProvinces: 'Alle provincies',
    source: 'Bron',
    allSources: 'Alle bronnen',
    clearAll: 'Alles wissen',
  },

  pagination: {
    label: 'Paginering',
    record: 'fiche',
    records: 'fiches',
    summary: (page: number, count: number, total: number) =>
      `Pagina ${page} van ${count} — ${total} fiches`,
    previous: 'Vorige',
    next: 'Volgende',
  },

  charts: {
    category: 'Categorie',
    count: 'Aantal',
    incidents: 'Incidenten',
  },

  pulse: {
    eyebrow: (days: number) => `Dreigingspols — laatste ${days} dagen`,
    title: 'Verdeling van incidenten',
    total: 'totaal',
    empty: (days: number) => `Geen gepubliceerd incident in de laatste ${days} dagen.`,
    noRecentActivity: 'Geen recente activiteit.',
    today: 'Vandaag',
    yesterday: 'Gisteren',
  },

  search: {
    open: 'Zoeken openen',
    buttonLabel: 'Zoeken',
    dialogLabel: 'Zoeken op BelgianBreaches',
    placeholder: 'Zoek incidenten, organisaties, groepen, steden…',
    queryLabel: 'Zoekopdracht',
    searching: 'Bezig met zoeken…',
    typeTwoChars: 'Typ minstens twee tekens.',
    noResult: 'Geen resultaat.',
  },

  nav: {
    watchlist: 'E-mailwaarschuwingen',
    regulator: 'Toezichthouder',
    sectors: 'Sectoren',
    afterBreach: 'Na een lek',
    incidents: 'Incidenten',
    claims: 'Claims',
    organisations: 'Organisaties',
    groups: 'Groepen',
    statistics: 'Statistieken',
    map: 'Kaart',
    alerts: 'Waarschuwingen',
    methodology: 'Methodologie',
    advisories: 'Adviezen',
    liveFeed: 'Live feed',
    main: 'Hoofdnavigatie',
    mainMobile: 'Hoofdnavigatie mobiel',
  },

  footer: {
    blurb:
      'Een onafhankelijk monitoringplatform voor cyberincidenten bij Belgische organisaties. Wij documenteren incidenten, hun bronnen en hun verificatiestatus — wij publiceren nooit gestolen gegevens opnieuw.',
    platform: 'Platform',
    transparency: 'Transparantie',
    data: 'Gegevens',
    threatActors: 'Dreigingsgroepen',
    sources: 'Bronnen',
    reportAnError: 'Een fout melden',
    about: 'Over',
    legal: 'Juridisch',
    rssFeed: 'RSS-feed',
    sitemap: 'Sitemap',
    nationalAlerts: 'Nationale waarschuwingen',
    disclaimer:
      'De claim van een gijzelsoftwaregroep is geen bevestigde aanval. De verificatiestatus staat op elke fiche.',
    version: 'V1-prototype',
  },

  advisories: {
    title: 'Adviezen en waarschuwingen',
    lede: 'Wat het CCB en Safeonweb publiceren en geen incident is: kwetsbaarheidswaarschuwingen, bewustmakingscampagnes, officiële mededelingen. Verzameld en raadpleegbaar, maar buiten het incidentenregister gehouden, want een patch die u moet installeren is geen aanval die u onderging.',
    empty: 'Nog geen adviezen verzameld.',
    emptyBody: 'De collectoren bevragen het CCB en Safeonweb dagelijks. Deze pagina vult zichzelf.',
    count: (n: number) => `${n} adviezen verzameld`,
    readAtSource: 'Lees bij de bron',
    whySeparate: 'Waarom apart?',
    whySeparateBody:
      'Deze bronnen zijn officieel en betrouwbaar, en melden bijna geen Belgische incidenten. Gemengd in een stroom op volgorde van binnenkomst stonden ze boven de aanvallen: wie datalekken zocht, kreeg een preventieartikel. Ze weglaten was eenvoudiger geweest en minder nuttig — een waarschuwing over een actief misbruikt lek is voor een Belgische beheerder meer waard dan veel fiches op deze site.',
  },
  live: {
    title: 'Wat binnenkomt',
    lede: 'Wat de collectoren uit Belgische en internationale incidentfeeds ophalen, het nieuwste eerst, zodra het binnenkomt. Adviezen en officiële mededelingen hebben een eigen pagina. Deze pagina leest de database elke twintig seconden opnieuw en gaat zelf de feeds bevragen zodra wat zij heeft verouderd is.',
    stateLive: 'Collectie actief',
    stateCollecting: 'Feeds bevragen',
    stateStale: 'Verouderde gegevens',
    stateOffline: 'Verbinding verbroken',
    lastCollection: 'Laatste collectie',
    sourcesAnswering: 'Feeds die antwoorden',
    refreshedAgo: 'Gelezen',
    collectNow: 'Nu verzamelen',
    collecting: 'Verzamelen…',
    never: 'nooit',
    today: 'vandaag',
    secondsAgo: (n: number) => `${n} s geleden`,
    minutesAgo: (n: number) => `${n} min geleden`,
    hoursAgo: (n: number) => `${n} u geleden`,
    daysAgo: (n: number) => `${n} d geleden`,
    daysAgoShort: (n: number) => `${n} dagen`,
    arrivalsTitle: 'Binnengekomen',
    arrivalsHint: 'Nieuwste eerst',
    arrivalsNote:
      'Dit zijn ruwe verzamelde items, geen incidentrecords. Niets hiervan is redactioneel nagekeken, en een criminele vermelding die een organisatie noemt bewijst niet dat zij is aangevallen.',
    emptyTitle: 'Nog niets verzameld',
    emptyBody:
      'De collectoren hebben niets teruggebracht. Start ze met “Nu verzamelen”, of bekijk de feeds hieronder — een feed die nooit heeft geantwoord toont het tijdstip van zijn laatste succes.',
    activityTitle: 'Collectieactiviteit',
    activityHint: 'Verzamelde items per dag, over twee weken',
    collected24h: 'Laatste 24 uur',
    inbox: 'Wacht op nazicht',
    published: 'Gepubliceerde records',
    sourcesTitle: 'Feeds',
    sourcesHint: (healthy: number, enabled: number) =>
      `${healthy} van ${enabled} antwoorden. Een feed telt hier pas mee zodra hij werkelijk heeft verzameld, niet omdat hij aanstaat.`,
    allSources: 'Alle bronnen',
    unknownSource: 'Onbekende bron',
    scoreTitle: 'Belgische relevantiescore, 0 tot 100',
    promoted: 'Gepubliceerd',
    awaitingReview: 'Wacht op nazicht',
    new: 'Nieuw',
    openSource: 'Openen bij de bron',
  },

  home: {
    eyebrow: 'België · Inlichtingen over cyberdreigingen',
    titleLine1: 'Belgisch observatorium',
    titleLine2: 'voor cyberdreigingen',
    lede: 'Cyberincidenten, claims van gijzelsoftwaregroepen en datalekken bij Belgische organisaties.',
    kpiIncidents: (year: number) => `Incidenten ${year}`,
    kpiCasesSince: (year: number) => `Geregistreerde zaken sinds ${year}`,
    kpiReviewedIncidents: (year: number) => `Nagekeken incidenten ${year}`,
    kpiUnreviewedClaimsSince: (year: number) => `Claims sinds ${year}`,
    kpiCaseBreakdown: (incidents: number, claims: number) =>
      `${incidents} nagekeken incidenten · ${claims} niet-geverifieerde claims`,
    kpiClaimsCaveat: 'niet-geverifieerde criminele meldingen, uitgesloten van bevestigde incidenten',
    kpiRansomware: 'Gijzelsoftware',
    kpiDataBreaches: 'Datalekken',
    kpiPeopleImpacted: 'Getroffen personen',
    kpiOfIncidentsThisYear: (total: number) => `van ${total} incidenten dit jaar`,
    kpiConfirmedOnly: (orgs: number) => `alleen bevestigde cijfers · ${orgs} organisaties gevolgd`,
    kpiNoConfirmedFigure: (orgs: number) =>
      `nog geen bevestigd cijfer · ${orgs} organisaties gevolgd`,
    feed: 'Feed',
    latestIncidents: 'Recentste incidenten',
    liveStripTitle: 'Live verzameling',
    liveStripBody: (n: number) =>
      `${n} items verzameld in de afgelopen 24 uur, ruw en niet geverifieerd.`,
    openLiveFeed: 'Open de stroom',
    allIncidents: 'Alle incidenten',
    emptyTitle: 'Nog geen gepubliceerd incident',
    emptyDescription:
      'Voer een verzamelcyclus uit en publiceer een item vanuit het beheerpostvak, of laad de demonstratiedataset met npm run db:seed.',
    intelligence: 'Inlichtingen',
    mostActiveActors: 'Meest actieve dreigingsgroepen',
    noActorYet: 'Nog geen claim tegen België geregistreerd.',
    lastActivity: 'Laatste activiteit',
    chronology: 'Chronologie',
    timeline: 'Tijdlijn',
    editorialPrinciple: 'Redactioneel principe',
    editorialBody:
      'De claim van een gijzelsoftwaregroep wordt nooit gepresenteerd als een bevestigde aanval. Elke fiche vermeldt of ze geclaimd, gerapporteerd, bevestigd, betwist of afgesloten is, samen met de bronnen erachter.',
    readMethodology: 'Lees de methodologie',
    unreviewedTitle: 'Niet-nagekeken claims',
    unreviewedBody: (count: number) =>
      `${count} vermeldingen op afpersingssites die een Belgische organisatie noemen, staan geregistreerd zonder redactionele controle.`,
    unreviewedLink: 'Open de ruwe claimstroom',
  },

  incidents: {
    metaTitle: 'Incidenten',
    metaDescription:
      'Elk geregistreerd cyberincident bij een Belgische organisatie, met verificatiestatus en bronnen.',
    eyebrow: 'Databank',
    title: 'Incidenten',
    lede: 'Fiches worden op de server gefilterd en gepagineerd. Elke vermelding geeft aan of het om een claim, een melding of een bevestigd incident gaat.',
    emptyTitle: 'Geen incident voldoet aan deze filters',
    emptyDescription: 'Verruim de periode of verwijder een filter.',
    filters: 'Filters',
    clearFilters: 'Filters wissen',
    allTypes: 'Alle types',
    allSectors: 'Alle sectoren',
    allProvinces: 'Alle provincies',
    allStatuses: 'Alle statussen',
    allSeverities: 'Alle ernstniveaus',
    searchPlaceholder: 'Organisatie, stad, groep…',
  },

  incident: {
    notFound: 'Incident niet gevonden',
    breadcrumb: 'Incidenten',
    demoData: 'Demonstratiegegevens',
    claimBanner:
      'Dit incident berust momenteel op de claim van een gijzelsoftwaregroep en is niet onafhankelijk bevestigd.',
    summary: 'Samenvatting',
    whatIsKnown: 'Wat bekend is',
    sourceCaveat: 'Wat de bron niet zegt',
    chronology: 'Chronologie',
    timeline: 'Tijdlijn',
    attackDate: 'Datum van de aanval',
    discovered: 'Ontdekt / eerst geregistreerd',
    publishedOn: 'Gepubliceerd op BelgianBreaches',
    lastUpdate: 'Laatste redactionele bijwerking',
    sourcesHeading: 'Bronnen',
    primary: 'Primair',
    sourcesNote:
      'BelgianBreaches verwijst uitsluitend naar berichtgeving en officiële communicatie. Nooit naar een lekwebsite, en nooit een herpublicatie van geëxfiltreerde gegevens.',
    related: 'Verwant',
    otherRecords: 'Andere fiches',
    information: 'Informatie',
    incidentType: 'Incident',
    threatActor: 'Dreigingsgroep',
    organisation: 'Organisatie',
    sector: 'Sector',
    location: 'Locatie',
    discoveredShort: 'Ontdekt',
    status: 'Status',
    severity: 'Ernst',
    peopleImpacted: 'Getroffen personen',
    claimedVolume: 'Geclaimd volume',
    servicesImpacted: 'Getroffen diensten',
    compromisedData: 'Gecompromitteerde gegevens',
    compromisedDataNote:
      'Categorieën gegevens die als blootgesteld zijn gemeld. BelgianBreaches noemt het soort gegevens en geeft nooit een waarde uit een lek weer.',
    whatStatusMeans: (status: string) => `Wat “${status}” betekent`,
    fullMethodology: 'Volledige methodologie',
    tags: 'Labels',
    somethingWrong: 'Iets fout?',
    correctionsWelcome:
      'Correcties zijn welkom en worden door een menselijke redacteur behandeld.',
    reportAnError: 'Een fout melden',
  },

  impact: {
    basisNoteClaimed: 'dit cijfer komt van de aanvaller en is niet geverifieerd.',
    humanImpact: 'Menselijke impact',
    peopleAffected: 'Getroffen personen',
    carryAFigure: (quantified: number, total: number) =>
      `${quantified} van ${total} incidenten dragen een cijfer`,
    noFigureInPeriod: 'Geen incident in deze periode draagt al een cijfer van getroffen personen.',
    acrossIncidents: (count: number) =>
      `over ${count} ${count === 1 ? 'incident' : 'incidenten'}`,
    keptApart:
      'Deze totalen worden bewust apart gehouden. Een cijfer dat een aanvaller publiceert is een claim, geen meting, en het optellen bij een bevestigd aantal zou een titel opleveren die niemand kan verdedigen.',
    median: 'Mediaan',
    p95: '95e percentiel',
    quantified: 'Becijferd',
    noFigure: 'Zonder cijfer',
    largestRecorded: 'Grootste geregistreerde',
  },

  confidence: {
    heading: 'Vertrouwen in de claim',
    notAssessed: 'Niet beoordeeld',
    notAssessedBody:
      'Niet beoordeeld. Geen enkele redacteur heeft het signalenraster voor deze claim al doorlopen — wat iets anders is dan ze zwak bevinden.',
    netScore: (score: string, count: number) =>
      `Nettoscore ${score} over ${count} geregistreerde ${count === 1 ? 'signaal' : 'signalen'}.`,
    weightsPublished:
      'De gewichten liggen vast en zijn gepubliceerd, dus deze beoordeling kan worden nagerekend — en betwist.',
    howScored: 'Hoe dit wordt beoordeeld',
    supportsHeading: 'Signalen die een claim ondersteunen',
    underminesHeading: 'Signalen die ze ondermijnen',
    statisticsNote:
      'Hoe de geregistreerde claims scoren tegenover het gepubliceerde signalenraster. “Niet beoordeeld” betekent dat geen redacteur het raster al doorlopen heeft — het is geen lage beoordeling.',
    seeMethodology: 'methodologie',
  },

  claims: {
    metaTitle: 'Ruwe claims',
    metaDescription:
      'Niet-nagekeken vermeldingen op afpersingssites die Belgische organisaties noemen, gepubliceerd zoals verzameld. Geen incidenten, niet geverifieerd, niet geïndexeerd.',
    eyebrow: 'Niet nagekeken',
    title: 'Ruwe claims',
    lede: 'Vermeldingen op afpersingssites die een Belgische organisatie noemen, precies zoals onze verzamelaars ze registreerden. Niemand heeft ze nagekeken. Het zijn geen incidenten.',
    warningTitle: 'Lees dit voordat u de lijst leest',
    warningBody:
      'Elke vermelding hieronder is de eigen bewering van een criminele groep. Ze is niet door een redacteur nagekeken, de genoemde organisatie is niet gecontacteerd, en sommige van deze claims zullen vals blijken, gerecycleerd uit een ouder lek, of over een naamgenoot gaan. Een organisatie hier noemen betekent niet dat ze gecompromitteerd is.',
    whyPublished: 'Waarom ze toch publiceren',
    whyPublishedBody:
      'Omdat het alternatief slechter is. Deze vermeldingen zijn al openbaar op de infrastructuur van de aanvallers zelf; ze achterhouden beschermt niemand en laat de mensen wier gegevens mogelijk betrokken zijn zonder enige manier om het te weten. Ze publiceren als ruwe, gelabelde, niet-nagekeken claims — in plaats van ze op te tuigen als incidenten — is het eerlijke midden.',
    notIndexed:
      'Deze pagina vraagt zoekmachines om ze niet te indexeren. Een organisatie hoort niet vindbaar te worden via een claim die niemand heeft nagekeken.',
    emptyTitle: 'Geen niet-nagekeken claim geregistreerd',
    emptyDescription: 'Elke verzamelde claim is nagekeken, gepromoveerd of verworpen.',
    collectedOn: 'Verzameld op',
    claimedBy: 'Geclaimd door',
    reviewState: 'Controle',
    awaitingReview: 'Wacht op controle',
    underReview: 'In behandeling',
    promoted: 'Nagekeken — zie het incident',
    openIncident: 'Open de nagekeken fiche',
    belgiumScore: 'Relevantie voor België',
    scoreExplainer:
      'De relevantie wordt bepaald door de deterministische regels op de methodologiepagina, niet door een oordeel over de claim zelf.',
    sourceLabel: 'Verzameld via',
    noLeakLinks:
      'Er wordt geen adres van een lekwebsite getoond en geen link naar gestolen gegevens verstrekt, niet op deze pagina en nergens anders op dit platform.',
    totalOnRecord: (count: number) => `${count} niet-nagekeken claims geregistreerd`,
  },

  statistics: {
    metaTitle: 'Statistieken',
    metaDescription:
      'Maandvolumes, incidenttypes, sectoren, provincies, dreigingsgroepen en verificatiestatus — berekend uit de databank.',
    eyebrow: 'Analyse',
    title: 'Statistieken',
    lede: 'Het totaal aantal geregistreerde zaken combineert nagekeken incidenten en ruwe claims, die afzonderlijk worden getoond. De detailgrafieken gaan alleen over nagekeken incidenten.',
    period: 'Periode',
    customStart: 'Aangepaste begindatum',
    customEnd: 'Aangepaste einddatum',
    applyCustomPeriod: 'Periode toepassen',
    reset: 'Herstellen',
    invalidRange:
      'Kies een geldige begin- en einddatum; het begin mag niet na het einde liggen.',
    published: (period: string) => `Gepubliceerd (${period})`,
    casesRecorded: (period: string) => `Geregistreerde zaken (${period})`,
    reviewedIncidents: (period: string) => `Nagekeken incidenten (${period})`,
    unreviewedClaims: (period: string) => `Niet-geverifieerde claims (${period})`,
    caseCountNote: (incidents: number, claims: number) =>
      `${incidents} incidenten zijn nagekeken en gepubliceerd. ${claims} bijkomende claims zijn geregistreerd maar nog niet geverifieerd en worden daarom niet als bevestigde incidenten meegeteld.`,
    incidentsInYear: (year: number) => `Incidenten ${year}`,
    organisations: 'Organisaties',
    threatActors: 'Dreigingsgroepen',
    trend: 'Trend',
    annualVariation: 'Jaarlijkse variatie',
    allPublishedRecords: 'Alle gepubliceerde fiches',
    noPublishedIncident: 'Nog geen gepubliceerd incident.',
    firstYearOnRecord: 'eerste geregistreerde jaar',
    versus: (delta: string, year: string) => `${delta} t.o.v. ${year}`,
    busiestMonth: (period: string) => `Drukste maand (${period})`,
    averagePerMonth: 'Gemiddelde per maand',
    yearVsYear: (current: number, previous: number) => `${current} t.o.v. ${previous}`,
    trendCaveat:
      'Een stijging van jaar tot jaar meet wat dit platform geregistreerd heeft, niet wat er in het land gebeurd is. Een bron toevoegen, of een aanvallersgroep die namen van slachtoffers begint te publiceren, doet deze curve stijgen zonder dat er één aanval extra plaatsvond.',
    volume: 'Volume',
    incidentsPerMonth: 'Nagekeken incidenten per maand',
    mix: 'Verdeling',
    byType: 'Per type',
    targets: 'Doelwitten',
    sectors: 'Sectoren',
    geography: 'Geografie',
    provinces: 'Provincies',
    openTheMap: 'Open de kaart',
    editorial: 'Redactioneel',
    verificationStatus: 'Verificatiestatus',
    exposure: 'Blootstelling',
    mostExposedData: 'Meest blootgestelde gegevens',
    noDataCategory: 'Nog geen gepubliceerd incident vermeldt een gegevenscategorie.',
    exposureNote:
      'Aandeel van de gepubliceerde incidenten waarbij elke categorie is blootgesteld. Een stip markeert gegevens die de AVG als bijzonder of anderszins risicovol behandelt.',
    impact: 'Impact',
    severity: 'Ernst',
  },

  groups: {
    metaTitle: 'Dreigingsgroepen',
    metaDescription:
      'Gijzelsoftware- en afpersingsgroepen met geregistreerde claims tegen Belgische organisaties.',
    eyebrow: 'Inlichtingen',
    title: 'Dreigingsgroepen',
    lede: 'Openbare inlichtingenreferentie voor groepen die in deze databank voorkomen. Er wordt geen adres van een lekwebsite gepubliceerd en geen link die toegang tot gestolen gegevens vergemakkelijkt.',
    emptyTitle: 'Nog geen dreigingsgroep geregistreerd',
    alsoKnownAs: 'alias',
  },

  organisations: {
    metaTitle: 'Organisaties',
    metaDescription:
      'Belgische organisaties die in minstens één geregistreerd incident voorkomen.',
    eyebrow: 'Register',
    title: 'Organisaties',
    lede: 'Een organisatie die hier voorkomt, is aan minstens één geregistreerde fiche gekoppeld. Aanwezigheid in dit register betekent niet dat de organisatie gecompromitteerd is — lees altijd de verificatiestatus op het incident zelf.',
    emptyTitle: 'Nog geen organisatie geregistreerd',
    incidents: 'Incidenten',
    lastRecord: 'Laatste fiche',
  },

  map: {
    metaTitle: 'Kaart',
    metaDescription: 'Gelokaliseerde cyberincidenten bij Belgische organisaties.',
    eyebrow: 'Geografie',
    title: 'Kaart',
    lede: 'Gepubliceerde incidenten met bekende coördinaten. In dit prototype is geen externe kaartaanbieder geconfigureerd: de omtrek is een schema, getekend op basis van echte coördinaten, geen tegelkaart.',
    emptyTitle: 'Nog geen gelokaliseerd incident',
    emptyDescription:
      'Voeg een stad of coördinaten toe aan een incident in het beheer en het verschijnt hier.',
  },

  alerts: {
    metaTitle: 'Waarschuwingen',
    metaDescription:
      'Nationale adviezen en sensibiliseringswaarschuwingen van het CCB en Safeonweb. Waarschuwingen zijn geen Belgische incidenten.',
    eyebrow: 'Nationale feed',
    title: 'Waarschuwingen',
    lede: 'Technische adviezen en sensibiliseringswaarschuwingen verzameld bij officiële Belgische bronnen. Het gaat om waarschuwingen over producten, campagnes en kwetsbaarheden — ze worden bewust buiten de incidentendatabank gehouden, tenzij een redacteur ze aan een specifieke Belgische organisatie koppelt.',
    emptyTitle: 'Nog geen waarschuwing verzameld',
    emptyDescription:
      'Voer npm run ingest uit om de feeds van het CCB en Safeonweb op te halen.',
  },

  about: {
    metaTitle: 'Over',
    metaDescription:
      'Wat BelgianBreaches is, voor wie het bedoeld is, en wat het bewust niet is.',
    eyebrow: 'Over',
    title: 'Een onafhankelijk Belgisch observatorium voor cyberincidenten',
    lede: 'Eén plek om te zien wat er werkelijk gebeurt met Belgische organisaties, met de bronnen en het vertrouwensniveau bij elke fiche.',
    whyHeading: 'Waarom',
    whyBody:
      'Informatie over cyberaanvallen in België ligt verspreid: hier een officieel advies, daar een persartikel, elders een vermelding op een lekwebsite. Elk fragment draagt een heel ander vertrouwensniveau, en dat verschil verdwijnt meestal zodra het verhaal wordt doorverteld. BelgianBreaches houdt de fragmenten samen en houdt het verschil zichtbaar.',
    audienceHeading: 'Voor wie',
    audience1: 'securityteams en CISO’s die volgen wat er in hun eigen land gebeurt;',
    audience2: 'journalisten die het spoor terug naar de oorspronkelijke bron nodig hebben;',
    audience3: 'overheden en onderzoekers die sectortrends volgen;',
    audience4: 'iedereen die een bevestigd incident van een criminele claim wil onderscheiden.',
    notHeading: 'Wat het niet is',
    not1: 'Het is geen lekindex en publiceert nooit gestolen gegevens opnieuw.',
    not2: 'Het is geen officiële bron. Autoriteiten publiceren via het CCB en Safeonweb.',
    not3: 'Het is geen automatische verzamelsite: niets wordt gepubliceerd zonder menselijke controle.',
    languagesHeading: 'Talen',
    languagesBody:
      'Het platform verschijnt in het Frans, het Nederlands en het Engels. België heeft drie officiële talen, en een site die Belgische organisaties bij naam noemt kan hen redelijkerwijs niet in één taal aanspreken. Elke taal heeft haar eigen adres, zodat een fiche gedeeld en geciteerd kan worden in de taal waarin ze gelezen is.',
    statusHeading: 'Status',
    statusBody:
      'Dit is een V1-prototype. De verzamelketen, de redactionele workflow, de publieke site en de statistieken werken van begin tot eind; de meegeleverde dataset is een mengeling van echt verzamelde items en duidelijk gelabelde demonstratiegegevens. Zie de',
    statusLink: 'methodologie',
    statusAfter: 'voor de beperkingen.',
  },

  legal: {
    metaTitle: 'Juridisch',
    metaDescription:
      'Inhoudsbeleid, aansprakelijkheid, persoonsgegevens en verwijderingsverzoeken.',
    eyebrow: 'Juridisch',
    title: 'Juridische kennisgeving en inhoudsbeleid',
    lede: 'De regels waaronder dit platform werkt. Deze pagina is een sjabloon voor het prototype en is geen juridisch advies.',
    publisherHeading: 'Uitgever',
    publisherBody:
      'BelgianBreaches is een onafhankelijk project. De identiteit van de uitgever, het maatschappelijke adres en de contactgegevens moeten vóór elke publieke uitrol worden ingevuld.',
    policyHeading: 'Inhoudsbeleid',
    policyIntro: 'Het platform publiceert informatie over incidenten. Het doet niet het volgende:',
    policy1: 'dumps, archieven of geëxfiltreerde bestanden hosten;',
    policy2: 'wachtwoorden, inloggegevens of persoonsgegevens uit een lek publiceren;',
    policy3: 'stalen van gijzelsoftware of kwaadaardige bestanden verspreiden;',
    policy4:
      'lekwebsites opnieuw hosten of adressen publiceren die toegang tot gestolen gegevens vergemakkelijken.',
    claimsHeading: 'Claims en vermoeden',
    claimsBody:
      'Een vermelding die een criminele groep publiceert, is een claim. Ze wordt als zodanig geregistreerd en nooit als een vaststaand feit voorgesteld. Organisaties die in een claim worden genoemd, worden geacht niet gecompromitteerd te zijn zolang er geen officiële bevestiging is. Elke organisatie kan een fiche betwisten; een betwiste fiche wordt als betwist gemarkeerd en de betwisting wordt gedocumenteerd.',
    personalDataHeading: 'Persoonsgegevens',
    personalDataBody:
      'Het platform registreert organisaties, geen individuen. Namen van natuurlijke personen worden niet gepubliceerd, tenzij ze deel uitmaken van een officiële publieke communicatie en nodig zijn om het incident te begrijpen. Verzoeken over persoonsgegevens worden via het correctieformulier behandeld.',
    liabilityHeading: 'Aansprakelijkheid',
    liabilityBody:
      'Informatie wordt verstrekt zoals ze is, op basis van openbare bronnen, zonder garantie van volledigheid of juistheid. Ze mag niet de enige grondslag vormen voor een juridische, commerciële of veiligheidsbeslissing.',
    takedownHeading: 'Verwijdering en correctie',
    takedownBefore: 'Verzoeken tot correctie, betwisting of verwijdering worden behandeld via het',
    takedownLink: 'correctieformulier',
    takedownAfter: 'en nagekeken door een menselijke redacteur.',
    thirdPartyHeading: 'Inhoud van derden',
    thirdPartyBody:
      'Links verwijzen naar hun oorspronkelijke uitgevers, die verantwoordelijk blijven voor hun eigen inhoud. Afbeeldingen worden vanaf hun bron gerefereerd en niet opnieuw gehost.',
  },

  sources: {
    metaTitle: 'Bronnen',
    metaDescription:
      'Elke feed waaruit BelgianBreaches verzamelt, met vertrouwensniveau en huidige toestand.',
    eyebrow: 'Transparantie',
    title: 'Bronnen',
    lede: 'Het platform verzamelt uitsluitend uit openbare feeds. Elke bron draagt een vertrouwensniveau dat de standaard verificatiestatus bepaalt van alles wat eruit voortkomt — een criminele lekwebsite kan nooit een bevestigd incident opleveren.',
    items: 'Items',
    lastSync: 'Laatste synchronisatie',
    interval: 'Interval',
    minutes: (value: number) => `${value} min`,
  },

  reportError: {
    metaTitle: 'Een fout melden',
    metaDescription:
      'Meld een feitelijke fout, betwist een claim of vraag een verwijdering aan.',
    eyebrow: 'Correcties',
    title: 'Een fout melden',
    lede: 'Elke melding wordt door een menselijke redacteur gelezen. Fiches kunnen worden gecorrigeerd, als betwist gemarkeerd of verwijderd.',
    whatNext: 'Wat er daarna gebeurt',
    step1: 'De melding wordt geregistreerd bij de betrokken fiche.',
    step2: 'Een redacteur toetst ze aan de oorspronkelijke bronnen.',
    step3before: 'De fiche wordt gecorrigeerd, gemarkeerd als',
    step3disputed: 'betwist',
    step3after: 'of verwijderd.',
    step4: 'De wijziging wordt in het interne auditlogboek geschreven.',
    representingNote:
      'Vertegenwoordigt u een organisatie die in een claim wordt genoemd, vermeld dat dan in het bericht. Een betwisting door de organisatie zelf wordt op het incident geregistreerd en publiek getoond.',
  },

  reportForm: {
    referenceLabel: 'Referentie van het incident',
    referenceHint: 'Slug of URL van de fiche, als de melding er een betreft.',
    referencePlaceholder: 'bv. gemeente-varenbeek-ransomware',
    categoryLabel: 'Categorie',
    categoryFactual: 'Feitelijke fout',
    categoryContest: 'Een claim over mijn organisatie betwisten',
    categoryRemoval: 'Verzoek tot verwijdering',
    categoryOther: 'Andere',
    messageLabel: 'Wat klopt er niet?',
    messageHint: 'Wees specifiek. Minstens 20 tekens.',
    messagePlaceholder: 'Beschrijf de onjuistheid en verwijs indien mogelijk naar een bron.',
    contactLabel: 'Contact (optioneel)',
    contactHint: 'E-mail of telefoon, enkel gebruikt om deze melding op te volgen.',
    honeypotLabel: 'Website',
    sending: 'Versturen…',
    send: 'Melding versturen',
  },

  group: {
    notFound: 'Dreigingsgroep niet gevonden',
    description: (name: string) =>
      `Claims tegen Belgische organisaties geregistreerd door ${name}.`,
    breadcrumb: 'Dreigingsgroepen',
    recordsEyebrow: (count: number) =>
      `${count} Belgische ${count === 1 ? 'fiche' : 'fiches'}`,
    linkedIncidents: 'Gekoppelde incidenten',
    emptyTitle: 'Geen Belgische fiche gekoppeld aan deze groep',
    profile: 'Profiel',
    belgianClaims: 'Belgische claims',
    firstInDatabase: 'Eerste in de databank',
    lastActivity: 'Laatste activiteit',
    knownAliases: 'Bekende aliassen',
    targetedSectors: 'Beoogde sectoren',
    caveat:
      'Een vermelding door deze groep is een claim, geen bevestigde compromittering. BelgianBreaches publiceert geen adressen van lekwebsites en geen enkele link die toegang tot gestolen gegevens vergemakkelijkt.',
  },

  organisation: {
    notFound: 'Organisatie niet gevonden',
    description: (name: string) => `Geregistreerde cyberincidenten waarbij ${name} betrokken is.`,
    breadcrumb: 'Organisaties',
    recordsEyebrow: (count: number) => `${count} ${count === 1 ? 'fiche' : 'fiches'}`,
    linkedIncidents: 'Fiches',
    emptyTitle: 'Geen fiche voor deze organisatie',
    profile: 'Profiel',
    sector: 'Sector',
    location: 'Locatie',
    website: 'Website',
    records: 'Fiches',
    lastRecord: 'Laatste fiche',
    incidentHistory: 'Incidenthistoriek',
    emptyPublished: 'Geen gepubliceerd incident voor deze organisatie',
    city: 'Stad',
    province: 'Provincie',
    domain: 'Domein',
    officialWebsite: 'Officiële website',
    latestSources: 'Recentste bronnen',
    externalSource: 'Externe bron',
    caveat:
      'Aanwezigheid in dit register betekent niet dat de organisatie gecompromitteerd is. Lees de verificatiestatus op elke fiche.',
  },

  sectors: {
    metaTitle: 'Sectoren',
    metaDescription:
      'Welke delen van de Belgische economie het vaakst in geregistreerde incidenten opduiken, en wat er tegen elk wordt geclaimd.',
    eyebrow: 'Doelwitten',
    title: 'Sectoren',
    lede: 'Alle sectorinformatie die sinds de start van de monitoring is verzameld, zonder tijdslimiet. Nagekeken incidenten en niet-geverifieerde claims blijven gescheiden.',
    emptyTitle: 'Nog geen sectorinformatie verzameld',
    allHistory: 'Totaal historisch',
    reviewedIncidents: 'Nagekeken',
    unreviewedClaims: 'Niet geverifieerd',
    casesAllTime: 'geregistreerde zaken, alle perioden',
    incidents: 'Incidenten',
    organisations: 'Organisaties',
    caveat:
      'Deze tellingen vergelijken wat dit platform registreerde, niet hoe blootgesteld een sector werkelijk is. Een sector met meer berichtgeving, of waar een aanvallersgroep zich net doorheen werkt, lijkt drukker dan een stillere buur die niet veiliger is. Fiches zonder precieze sector worden onder “Andere” gegroepeerd.',
    notFound: 'Sector niet gevonden',
    detailDescription: (name: string) =>
      `Geregistreerde cyberincidenten in de sector ${name} in België.`,
    breadcrumb: 'Sectoren',
    incidentsIn: (name: string) => `Incidenten in ${name}`,
    mostTargeted: 'Meest getroffen organisaties',
    activeActors: 'Groepen actief in deze sector',
    perMonth: 'Nagekeken incidenten per maand',
    verificationMix: 'Verificatiestatus',
    typeMix: 'Per type',
    allIncidents: 'Alle incidenten in deze sector',
    noIncidents: 'Geen gepubliceerd incident in deze sector',
  },

  afterBreach: {
    metaTitle: 'Wat te doen na een datalek',
    metaDescription:
      'Concrete stappen in België nadat uw gegevens zijn blootgesteld: Fraud Stop, Docstop, de politie, de Gegevensbeschermingsautoriteit.',
    eyebrow: 'Praktisch',
    title: 'Wat te doen na een datalek',
    lede: 'De Belgische nummers en formulieren die echt tellen, in de volgorde waarin ze tellen. Begin bovenaan.',
    scopeTitle: 'Hier genoemd worden betekent niet dat uw gegevens gelekt zijn',
    scopeBody:
      'De meeste fiches op dit platform zijn claims van een criminele groep over een organisatie. Een claim bewijst niet dat er iets is weggenomen, en zegt niets over de vraag of uw eigen gegevens erbij zaten. Gebruik deze pagina als een organisatie u heeft laten weten dat u betrokken bent, als u een melding kreeg op grond van de AVG, of als u fraude op uw rekeningen vaststelt — niet omdat er een bekende naam in de lijst staat.',
    urgentLabel: 'Doe dit eerst',
    verifiedOn: (date: string) =>
      `Nummers en adressen geverifieerd op ${date} bij de officiële bronnen.`,
    verifiedNote:
      'Deze pagina is een samenvatting, geen juridisch advies, en ze kan verouderen. Wijkt ze af van de instantie waarnaar ze verwijst, dan heeft die instantie gelijk.',
    relatedTitle: 'Ook lezen',
    readMethodology: 'Hoe fiches hier worden gekwalificeerd',
  },

  regulator: {
    metaTitle: 'Toezichthouder',
    metaDescription:
      'Beslissingen van de Gegevensbeschermingsautoriteit, verzameld zoals gepubliceerd. Handhaving, geen incidenten.',
    eyebrow: 'Handhaving',
    title: 'Gegevensbeschermingsautoriteit',
    lede: 'Wat de Belgische toezichthouder heeft beslist, verzameld uit haar eigen publicatielijst. Dit is handhavingsactiviteit, geen overzicht van lekken.',
    notIncidentsTitle: 'Dit zijn geen incidenten',
    notIncidentsBody:
      'Een beslissing is een handhavingsuitkomst, vaak jaren na de feiten en vaak over iets dat nooit een lek was: een geweigerd inzagerecht, een onwettige camera, een marketingbestand. Ze blijft in haar eigen stroom en wordt nooit uit zichzelf een incidentfiche.',
    total: (count: number) => `${count} publicaties verzameld`,
    perYear: 'Publicaties per jaar',
    byKind: 'Naar aard',
    kindSubstance: 'Beslissing ten gronde',
    kindDismissed: 'Seponering',
    kindDecision: 'Beslissing',
    kindSettlement: 'Transactiebeslissing',
    kindWarning: 'Waarschuwing',
    kindReprimand: 'Berisping',
    kindCourt: 'Arrest van het Marktenhof',
    kindOther: 'Andere',
    emptyTitle: 'Nog geen publicatie verzameld',
    emptyDescription: 'Voer een verzamelcyclus uit om de toezichthouder op te halen.',
    openOriginal: 'Open de publicatie',
    sourceNote:
      'Verzameld uit de publicatielijst van de toezichthouder. Documenten worden bij de bron gelinkt en nooit opnieuw gehost; de toezichthouder publiceert ze in de taal van de oorspronkelijke procedure.',
    yearUnknown: 'Zonder datum',
    linksHeading: 'Regelgevend vervolg',
    linksLede: 'Publicaties van de Gegevensbeschermingsautoriteit die de redactie aan dit record heeft gekoppeld.',
    relationSameCase: 'Gaat over dit incident',
    relationSameOrganisation: 'Zelfde organisatie, andere zaak',
    relationRelated: 'Ernaast te lezen',
    linksCaveat:
      'Met de hand gekoppeld, nooit afgeleid. De autoriteit pseudonimiseert het meeste van wat zij publiceert en meldingen aan haar zijn niet openbaar: een record zonder koppeling is dus geen record waarover niets is gemeld, beslist of onderzocht.',
    linksAdminHeading: 'Publicaties van de toezichthouder',
    linksAdminHint:
      'Suggesties komen uit een vergelijking van de organisatienaam met titels en samenvattingen van publicaties. De meeste beslissingen noemen de partijen X en Y, dus geen suggestie is het normale geval. Koppelen is een redactionele handeling: kies “Gaat over dit incident” alleen als de beslissing daar werkelijk over gaat.',
    linksAdminSuggested: 'Publicaties die deze organisatie noemen',
    linksAdminNoSuggestions:
      'Geen enkele publicatie noemt deze organisatie. Dat is de gewone uitkomst en betekent niets.',
    linksAdminNoOrganisation: 'Koppel een organisatie aan het record om suggesties te krijgen.',
    linksAdminRelation: 'Relatie',
    linksAdminNote: 'Noot die lezers te zien krijgen',
    linksAdminAttach: 'Koppelen',
    linksAdminNone: 'Niets gekoppeld.',
    linksAdminManual: 'Een willekeurige publicatie koppelen',
    linksAdminManualHint:
      'Omdat de autoriteit de meeste beslissingen pseudonimiseert, moet een redacteur die er een herkent haar kunnen koppelen zonder naamovereenkomst. Recente publicaties, nieuwste eerst.',
    linksAdminPick: 'Publicatie',
    linksAdminMatchedTitle: 'naam in de titel',
    linksAdminMatchedDescription: 'naam in de samenvatting',
  },

  crossBorder: {
    metaTitle: 'Grensoverschrijdend',
    metaDescription:
      'Belgische organisaties die tot een buitenlandse groep behoren, en wat een vermelding van die groep wel en niet zegt over België.',
    eyebrow: 'Grensoverschrijdend',
    title: 'Belgische entiteiten, buitenlandse groepen',
    lede: 'Een groot deel van de hier genoemde organisaties behoort tot een groep met haar hoofdzetel elders. Dat verandert wat een record betekent, dus legt deze site vast welke entiteit een bron werkelijk noemde.',
    noteHeading: 'Grensoverschrijdend',
    partOfGroup: (parent: string, country: string) =>
      `Vastgelegd als onderdeel van ${parent}, een groep gevestigd in ${country}.`,
    parentLabel: 'Groep',
    sourceLabel: 'Waar dat vandaan komt',
    scopeHeading: 'Welke entiteit werd genoemd',
    caveat:
      'Een afpersingsgroep vermeldt het merk dat zij herkent, niet de rechtspersoon die zij binnendrong. Een vermelding van een groep met een Belgische tak bewijst niet dat Belgische gegevens zijn buitgemaakt, en een vermelding van de Belgische entiteit bewijst niet dat de rest van de groep gespaard bleef. Waar een record weet welke van de twee werd genoemd, zegt het dat; waar niemand het heeft uitgemaakt, zegt het dat ook.',
    whyTitle: 'Waarom dit hier telt',
    whyBody:
      'België is een kleine open economie en veel van zijn grootste werkgevers zijn dochters van een Franse, Nederlandse, Duitse of Luxemburgse groep. Een incident wordt vaak in het buitenland afgehandeld, gecommuniceerd en gemeld — bij een andere toezichthouder, in een andere taal — terwijl de Belgische entiteit niets zegt. Het omgekeerde komt even vaak voor: een Belgische dochter die op een lekwebsite onder de naam van haar moeder verschijnt.',
    limitsTitle: 'Wat deze tellingen niet zijn',
    limitsBody:
      'Groepsverbondenheid wordt met de hand ingevoerd, op basis van een genoemde bron, en enkel voor organisaties die iemand heeft opgezocht. Deze cijfers beschrijven dus de records op deze site waar de vraag is gesteld — niet de Belgische economie. Een record zonder vastgelegde groep is geen record over een zelfstandig bedrijf; het is meestal een record dat nog niemand heeft nagekeken.',
    byCountryTitle: 'Records per land van de groep',
    byScopeTitle: 'De entiteit die de bron noemde',
    statsOrganisations: (count: number) =>
      `${count} ${count === 1 ? 'organisatie' : 'organisaties'} vastgelegd als onderdeel van een buitenlandse groep`,
    statsRecords: (records: number, total: number) =>
      `${records} van de ${total} gepubliceerde records horen daarbij`,
    recordsTitle: 'Records met een buitenlandse groep',
    emptyTitle: 'Nog geen grensoverschrijdende verbondenheid vastgelegd',
    emptyDescription:
      'Groepsverbondenheid wordt met de hand ingevoerd, met haar bron. Hier wordt niets afgeleid: deze pagina blijft leeg tot een redacteur er een vastlegt.',
    adminParentName: 'Groep',
    adminParentCountry: 'Land van de groep (ISO-3166 alpha-2)',
    adminParentSource: 'Bron voor de verbondenheid',
    adminParentHint:
      'Eigendom is een feitelijke bewering over een genoemd bedrijf en dit platform houdt geen register bij, dus een groep vereist een bron — de site van de groep, de KBO/BCE-fiche, een jaarverslag. Niets wordt afgeleid uit een domein of een naam.',
    adminScope: 'De entiteit die de bron noemde',
    adminScopeHint:
      'Laat het onbeslist in plaats van te gokken. “De groep” is het eerlijke antwoord telkens wanneer een lekvermelding een merk draagt en de Belgische tak een aanname is.',
    adminScopeNone: 'Niet beslist',
  },

  redaction: {
    metaTitle: 'Record ingetrokken',
    badge: 'Ingetrokken',
    title: 'Dit record is ingetrokken',
    lede: 'Op dit adres stond een record dat sindsdien is ingetrokken. De pagina antwoordt nog steeds, zodat wie via een link, een citaat of een zoekresultaat aankomt te weten komt wat ermee gebeurd is, in plaats van niets te vinden.',
    whyHeading: 'Wat er gebeurd is',
    reasonLabel: 'Reden',
    dateLabel: 'Ingetrokken op',
    originallyPublished: 'Oorspronkelijk gepubliceerd op',
    urlKept:
      'De inhoud van het record wordt hier niet getoond, en evenmin de noten die eraan waren toegevoegd: die noten beschrijven wat is ingetrokken. Het adres blijft bewust bestaan — het breken ervan zou juist de lezers verspreiden die dit het hardst nodig hebben, zij die nog een link naar de foute versie hebben.',
    backToIncidents: 'Alle records',
    readMethodology: 'Hoe records hier worden gekwalificeerd',
    adminHeading: 'Dit record intrekken',
    adminHint:
      'Het record behoudt zijn URL en antwoordt 200 met onderstaande reden. Het verdwijnt uit elke lijst, statistiek, zoekopdracht, feed en digest, want die filteren allemaal op PUBLISHED. Verwijderen is een andere knop en laat voor lezers geen spoor na.',
    adminReason: 'Reden',
    adminNote: 'Publieke noot',
    adminNoteHint:
      'Wordt op de intrekkingspagina getoond. Zeg wat er gebeurd is zonder te herhalen wat is ingetrokken — noem de organisatie hier niet opnieuw. 10 tot 2000 tekens.',
    adminSubmit: 'Intrekken',
    adminRestore: 'Terug naar concept',
    adminRestoreHint:
      'Zet het record terug op DRAFT en wist de intrekking. Het auditlogboek bewaart beide handelingen.',
    adminCurrent: 'Dit record is ingetrokken.',
  },

  nis2: {
    metaTitle: 'NIS2',
    metaDescription:
      'Welke sectoren die hier gevolgd worden in de NIS2-bijlagen staan, wat die bijlagen werkelijk noemen, en wat een sectorlabel niet zegt over een organisatie.',
    eyebrow: 'Regelgeving',
    title: 'NIS2 en de sectoren op deze site',
    lede: 'Records krijgen een noot wanneer de sector waartoe zij behoren in een bijlage bij de NIS2-richtlijn staat. Dat is een noot over de sector. Het is geen uitspraak over de organisatie.',
    annexI: 'NIS2 bijlage I',
    annexII: 'NIS2 bijlage II',
    annexIFull: 'Bijlage I — sectoren van bijzonder kritiek belang',
    annexIIFull: 'Bijlage II — andere kritieke sectoren',
    noteHeading: 'Regelgevend kader',
    sectorAppears: (heading: string) =>
      `De hier vastgelegde sector staat in de bijlage onder “${heading}”.`,
    notAStatus:
      'Dit zegt iets over de sector, niet over de organisatie. Of NIS2 op een entiteit van toepassing is, hangt af van haar omvang en activiteit, en het register van bij het CCB geregistreerde entiteiten is niet openbaar — niets hier zegt dus dat deze organisatie een gereguleerde entiteit is.',
    whatThisMeans: 'Wat NIS2 dekt',
    coverageMapped: 'Staat in de bijlage',
    coveragePartial: 'Gedeeltelijk genoemd',
    outOfScope: 'Niet in de bijlagen',
    tableSector: 'Sector',
    tableAnnex: 'Bijlage',
    tableScope: 'Wat de bijlage noemt',
    tableRecords: 'Records',
    breakdownTitle: 'Gepubliceerde records per bijlage',
    breakdownNote:
      'Geteld op basis van de sector die bij elk record is vastgelegd — onze eigen classificatie, geen regelgevende kwalificatie. Een record dat onder bijlage I telt, is een record over een organisatie in een genoemde sector, niet meer dan dat. Een record waarvan de organisatie geen vastgelegde sector heeft, wordt helemaal niet meegeteld.',
    whatItIsTitle: 'Wat NIS2 is',
    whatItIsBody:
      'Richtlijn (EU) 2022/2555 legt basisverplichtingen inzake beveiliging en meldingstermijnen op aan organisaties in de sectoren die haar twee bijlagen opsommen. Bijlage I dekt sectoren van bijzonder kritiek belang — energie, vervoer, bankwezen, gezondheidszorg, water, digitale infrastructuur, overheidsdiensten, ruimtevaart. Bijlage II dekt andere kritieke sectoren — postdiensten, afval, chemie, voeding, een deel van de vervaardiging, digitale aanbieders, onderzoek.',
    belgiumTitle: 'In België',
    belgiumBody:
      'De richtlijn is omgezet bij de wet van 26 april 2024, van kracht sinds 18 oktober 2024. Het Centrum voor Cybersecurity België is de nationale autoriteit en beheert het nationale CSIRT; entiteiten binnen het toepassingsgebied moesten zich daar registreren, en het CyberFundamentals-kader is het assurancekader dat het publiceert.',
    deadlinesTitle: 'De meldingsklok',
    deadlinesBody:
      'Bij een significant incident is een entiteit binnen het toepassingsgebied het CSIRT een vroegtijdige waarschuwing binnen 24 uur verschuldigd, een vollediger melding binnen 72 uur en een eindverslag binnen één maand. Die termijnen verklaren mee waarom een publiek spoor lang vóór enige mededeling van de organisatie kan opduiken: de meldingsplicht loopt naar de autoriteit, niet naar het publiek.',
    limitsTitle: 'Wat deze pagina niet kan zeggen',
    limitsBody:
      'Drie dingen, alle drie bewust. Zij kan niet zeggen of een genoemde organisatie binnen het toepassingsgebied valt, want dat hangt af van personeelsaantal en omzet die wij niet hebben. Zij kan niet zeggen of een incident is gemeld, want meldingen aan het CCB worden niet gepubliceerd. En zij kan niet zeggen dat een organisatie haar verplichtingen wel of niet is nagekomen — dat is een toezichtsbevinding, en geen enkel label op deze site berust daarop.',
    listedTitle: 'Sectoren die in een bijlage staan',
    unlistedTitle: 'Sectoren buiten de bijlagen',
    unlistedNote:
      'Hier opgesomd in plaats van weggelaten, zodat zichtbaar is dat ze zijn onderzocht. Een sector buiten de bijlagen is geen sector waar niets gebeurt: het is een sector die NIS2 niet noemt.',
  },

  updates: {
    heading: 'Redactionele opvolging',
    lede: 'Wat er na publicatie aan deze fiche is veranderd, en wanneer.',
    kindUpdate: 'Bijwerking',
    kindCorrection: 'Correctie',
    kindClarification: 'Verduidelijking',
    kindResponse: 'Reactie van de organisatie',
    correctionNote:
      'Correcties worden toegevoegd, nooit stilzwijgend doorgevoerd. De oorspronkelijke tekst blijft staan.',
    addHeading: 'Aan de opvolging toevoegen',
    kindLabel: 'Aard',
    bodyLabel: 'Vermelding',
    bodyHint: 'Wat er veranderde, en wat dat aan de fiche verandert. 10 tot 2000 tekens.',
    dateLabel: 'Gedateerd',
    submit: 'Vermelding toevoegen',
    remove: 'Verwijderen',
    empty: 'Er is sinds de publicatie niets toegevoegd.',
  },

  watchlist: {
    metaTitle: 'E-mailwaarschuwingen',
    metaDescription:
      'Ontvang een overzicht van nieuwe fiches in de sectoren die u kiest. Dubbele opt-in, uitschrijven met één klik, niets bijgehouden buiten het adres.',
    eyebrow: 'Waarschuwingen',
    title: 'E-mailwaarschuwingen',
    lede: 'Een overzicht van wat er gepubliceerd is, gefilterd op wat u hebt gevraagd. Geen trackingpixels, geen derden, en geen bericht waar u niet om vroeg.',
    emailLabel: 'E-mailadres',
    frequencyLabel: 'Frequentie',
    daily: 'Dagelijks',
    weekly: 'Wekelijks',
    sectorsLabel: 'Sectoren',
    sectorsHint: 'Vink niets aan om over alle sectoren te horen.',
    typesLabel: 'Incidenttypes',
    typesHint: 'Vink niets aan om over alle types te horen.',
    confirmedOnlyLabel: 'Alleen fiches bevestigd door een officiële bron',
    confirmedOnlyHint:
      'De meeste fiches hier zijn niet-geverifieerde claims. Vink dit aan om pas bericht te krijgen zodra een organisatie of autoriteit heeft bevestigd.',
    submit: 'Stuur mij de bevestigingslink',
    privacyHeading: 'Wat er met uw adres gebeurt',
    privacyBody:
      'Het wordt bewaard om u deze overzichten te sturen en niets anders. Geen naam, geen IP-adres, geen tracking. Er wordt niets verstuurd voordat u de link volgt die wij u mailen, een niet-bevestigd adres wordt na veertien dagen verwijderd, en elk bericht bevat een uitschrijflink met één klik.',
    pendingTitle: 'Kijk in uw postvak',
    pendingBody:
      'Als dat adres post van ons kan ontvangen, is er een bevestigingslink onderweg. Er wordt niets verstuurd voordat u die volgt. Wij zeggen niet of het adres al ingeschreven was — dat zou toelaten adressen via dit formulier te testen.',
    errorGeneric: 'Dat is niet gelukt. Controleer het adres en probeer opnieuw.',
    errorEmail: 'Vul een geldig e-mailadres in.',
    errorMailer:
      'De bevestiging kon niet worden verstuurd omdat er op deze omgeving geen mailprovider is geconfigureerd. Er is niets voor uw adres bewaard.',
    confirmTitle: 'Inschrijving bevestigd',
    confirmBody:
      'U ontvangt het volgende overzicht. U kunt op elk moment stoppen met de link hieronder.',
    confirmInvalidTitle: 'Die link is niet langer geldig',
    confirmInvalidBody:
      'Een bevestigingslink werkt maar één keer. Schrijf u opnieuw in voor een nieuwe.',
    unsubscribeTitle: 'Uitgeschreven',
    unsubscribeBody: 'Er wordt geen overzicht meer naar dat adres gestuurd.',
    unsubscribeInvalidTitle: 'Die link is niet geldig',
    unsubscribeInvalidBody:
      'Gebruik de uitschrijflink uit een van de ontvangen overzichten, of schrijf ons.',
    unsubscribeNow: 'Uitschrijven',
    keepThisLink: 'Bewaar deze link als u zich later wilt uitschrijven',
    backToSubscribe: 'Terug naar de waarschuwingspagina',
    digestSubject: (count: number) =>
      `${count} nieuwe ${count === 1 ? 'fiche' : 'fiches'} op BelgianBreaches`,
    digestIntro: (count: number) =>
      `${count} nieuwe ${count === 1 ? 'fiche komt' : 'fiches komen'} overeen met uw waarschuwing. Elke regel toont de verificatiestatus — een claim is geen bevestigde aanval.`,
    digestCaveat:
      'Fiches met de vermelding Geclaimd komen van een criminele groep en zijn niet onafhankelijk bevestigd.',
    unsubscribeLine: 'Uitschrijven',
    notConfiguredNotice:
      'E-mailbezorging is op deze omgeving niet geconfigureerd, dus het formulier staat uit. Het inschrijfmechanisme zelf is volledig — alleen de providersleutel ontbreekt.',
  },

  methodology: {
    metaTitle: 'Methodologie',
    metaDescription:
      'Hoe BelgianBreaches informatie verzamelt, scoort, ontdubbelt en verifieert, en hoe correcties worden behandeld.',
    eyebrow: 'Transparantie',
    title: 'Methodologie',
    lede: 'Hoe informatie dit platform bereikt, hoe ze wordt gekwalificeerd, en wat het platform bewust niet doet.',

    whereFrom: 'Waar de informatie vandaan komt',
    whereFromP1:
      'BelgianBreaches verzamelt uitsluitend uit openbare feeds. In deze versie worden vier soorten bronnen gebruikt: de officiële nieuwsfeed van het Centrum voor Cybersecurity België, zijn feed met technische adviezen, de sensibiliseringsfeed van Safeonweb, en een verzamelsite van claims op gijzelsoftwarelekwebsites. Gespecialiseerde en algemene persfeeds kunnen op elk moment vanuit het beheer worden toegevoegd. De volledige actuele lijst staat op de',
    sourcesPage: 'bronnenpagina',
    whereFromP2:
      'Er komt geen kunstmatige intelligentie aan te pas. Verzameling, filtering, scoring en duplicaatdetectie zijn deterministische regelmachines: dezelfde invoer levert altijd dezelfde uitvoer, en elke beslissing kan worden uitgelegd.',

    verificationHeading: 'Verificatiestatus',
    verificationP1:
      'Het onderscheid tussen een claim en een bevestigd incident is de ruggengraat van dit platform. Een gijzelsoftwaregroep die de naam van een slachtoffer publiceert, doet een claim, geen bewijs. Elke fiche draagt een van vijf statussen:',
    verificationP2:
      'Een vermelding afkomstig van een criminele lekwebsite wordt opgeslagen als Geclaimd en kan nooit automatisch naar Bevestigd worden gepromoveerd. Alleen een redacteur kan die status wijzigen, op basis van een verklaring van de organisatie, een autoriteit of een andere officiële bron.',

    confidenceHeading: 'Vertrouwen in de claim',
    confidenceP1:
      'De verificatiestatus zegt op welk soort verklaring een fiche berust. Ze zegt niet of de claim standhoudt, en de meeste claims blijven lang op Geclaimd staan — soms voorgoed, want organisaties zijn niet verplicht te reageren. Een tweede, onafhankelijke as meet dat: het vertrouwen in de claim.',
    confidenceP2:
      'Verzamelsites bestempelen een claim vaak als “geloofwaardig” zonder te zeggen wat ze geloofwaardig maakt. Dat vraagt de lezer te vertrouwen op het buikgevoel van een redacteur. Hier vinkt de redacteur in plaats daarvan de feiten aan die hij heeft vastgesteld, elk feit draagt een vast en gepubliceerd gewicht, en het niveau wordt uit het totaal berekend. Hetzelfde raster staat op elke incidentfiche: de beoordeling kan dus worden nagerekend — en betwist door de genoemde organisatie.',
    confidenceThresholds: (high: number, medium: number) =>
      `De ondersteunende gewichten min de ondermijnende gewichten geven een nettoscore. Vanaf +${high} krijgt de claim hoog vertrouwen, vanaf +${medium} gemiddeld, en op of onder nul laag.`,
    confidenceP3:
      'Twee eigenschappen van deze schaal wegen zwaarder dan de cijfers. Een incident waarvoor geen enkel signaal is geregistreerd, is niet beoordeeld, wat niet hetzelfde is als laag vertrouwen: het platform neemt vermeldingen van lekwebsites automatisch op, en een niet-nagekeken vermelding beoordelen zou een vonnis zijn dat niemand geveld heeft. En een claim met hoog vertrouwen blijft een claim — alleen de organisatie, een autoriteit of een andere officiële bron brengt een fiche naar Bevestigd.',

    rawClaimsHeading: 'Niet-nagekeken claims publiceren',
    rawClaimsP1:
      'Claims die geen enkele redacteur heeft nagekeken, worden als een aparte stroom gepubliceerd in plaats van vermengd met de incidentendatabank. Ze houden hun eigen woordenschat, hun eigen waarschuwing, en dragen geen verificatiestatus omdat er geen is vastgesteld.',
    rawClaimsP2:
      'Die stroom vraagt zoekmachines om ze niet te indexeren. De redenering is asymmetrisch: een organisatie die ten onrechte in een niet-nagekeken claim wordt genoemd, draagt daar jarenlang de kosten van in zoekresultaten, terwijl een lezer die de stroom zoekt hem altijd vanaf hier kan bereiken. Publiceren is de transparante keuze; indexeren zou een onzorgvuldige zijn.',

    scoringHeading: 'Scoring van Belgische relevantie',
    scoringP1:
      'Bronnen die geen land vermelden, worden beoordeeld door een transparante regelmachine. Elke regel die afgaat, telt punten op of af, en de opsplitsing is voor redacteuren op elk item zichtbaar:',
    scoreCountryCode: 'landcode uitdrukkelijk BE',
    scoreBelgianDomain: 'Belgisch domein (.be, .brussels, .vlaanderen)',
    scoreCityInTitle: 'Belgische stad of regio in de titel',
    scoreCountryInTitle: 'landnaam in de titel',
    scoreKnownOrganisation: 'bekende Belgische organisatie',
    scoreCountryInBody: 'landnaam in de tekst',
    scoreForeignContext: 'duidelijk buitenlandse context',
    scoringP2:
      'Een hoge score maakt van een item een kandidaat. Het is pas een incident wanneer een redacteur het heeft nagekeken, samengevat en gepubliceerd.',

    dedupeHeading: 'Omgaan met duplicaten',
    dedupeP1:
      'Dezelfde gebeurtenis wordt doorgaans door meerdere media gemeld. Er worden vijf ontdubbelingsniveaus toegepast: identieke bron-identificator, identieke canonieke URL, identieke hash van de genormaliseerde titel, hetzelfde onderwerp binnen een venster van drie dagen, en gelijkenis van de titels. De eerste drie verwerpen de kopie automatisch; de laatste twee geven enkel een signaal, en samenvoegen blijft altijd een menselijke beslissing.',

    limitsHeading: 'Beperkingen',
    limit1:
      'De dekking hangt af van wat de geconfigureerde bronnen publiceren. Afwezigheid is geen bewijs.',
    limit2:
      'Een claim kan vals of overdreven zijn, of betrekking hebben op een leverancier in plaats van op de genoemde organisatie.',
    limit3:
      'Sector, stad en provincie zijn redactionele toewijzingen en kunnen bij benadering zijn.',
    limit4: 'De kaart gebruikt een schematische omtrek, geen landmeetkundige achtergrondkaart.',
    limit5:
      'Datums komen van de bron en kunnen de publicatie weergeven in plaats van de aanval zelf.',

    notDoHeading: 'Wat dit platform niet doet',
    notDo1:
      'Het host of spiegelt geen gestolen gegevens, dumps, inloggegevens of geëxfiltreerde bestanden.',
    notDo2:
      'Het publiceert geen adressen van lekwebsites of links die toegang tot gestolen gegevens vergemakkelijken.',
    notDo3: 'Het toont geen persoonsgegevens afkomstig uit een lek.',
    notDo4: 'Het downloadt niet automatisch bestanden van criminele infrastructuur.',

    correctionsHeading: 'Correcties',
    correctionsP1:
      'Correcties zijn welkom van iedereen, en in het bijzonder van de betrokken organisaties. Een gemelde fout wordt door een menselijke redacteur nagekeken, en de fiche wordt bijgewerkt, als betwist gemarkeerd of verwijderd naargelang het geval. Gebruik het formulier',
    reportErrorLink: 'een fout melden',
    correctionsP2: '.',

    pipeline: 'Verwerkingsketen',
    pipelineSteps: [
      'Externe bronnen',
      'Connectoren',
      'Normalisatie',
      'Deterministische filtering',
      'Duplicaatdetectie',
      'Postvak',
      'Redactionele controle',
      'Incident',
      'Publicatie',
    ],
    reportErrorAside: 'Een fout melden',
    reportErrorAsideBody:
      'Een onjuistheid opgemerkt, of wilt u een fiche over uw organisatie betwisten?',
    openTheForm: 'Open het formulier',
  },

  notFound: {
    title: 'Pagina niet gevonden',
    description: 'Dit adres komt met geen enkele fiche op het platform overeen.',
    backHome: 'Terug naar de startpagina',
  },
};
