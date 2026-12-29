/**
 * English dictionary — the source of truth.
 *
 * `Dictionary` is derived from this object, so `fr.ts` and `nl.ts` fail to
 * compile the moment a key is added here and not translated there. That is the
 * whole design: a half-translated page is worse than an English one, because it
 * reads as a bug rather than as a choice, and nobody notices a string that
 * silently falls back.
 *
 * Interpolation is deliberately absent. Values that vary are passed as function
 * arguments so the translator controls word order — French and Dutch do not
 * place a count where English does.
 */
export const en = {
  meta: {
    siteName: 'BelgianBreaches',
    tagline: 'Belgium Cyber Threat Monitor',
    description:
      'Cyberincidents, ransomware claims and data breaches affecting Belgian organisations. An independent monitoring platform.',
    languageName: 'English',
    switchLanguage: 'Language',
  },

  common: {
    skipToContent: 'Skip to content',
    open: 'Open',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    search: 'Search',
    readMore: 'Read more',
    source: 'source',
    sources: 'sources',
    person: 'person',
    people: 'people',
    incident: 'incident',
    incidents: 'incidents',
    unknownSource: 'Unknown source',
    belgium: 'Belgium',
    none: '—',
    live: 'Live',
    lastSync: 'Last sync',
    activeSources: (count: number) => `${count} active sources`,
    noPriorPeriod: 'no prior period',
    page: 'Page',
    of: 'of',
    previous: 'Previous',
    next: 'Next',
    results: (count: number) => `${count} results`,
  },

  filters: {
    search: 'Search',
    searchPlaceholder: 'Organisation, city…',
    period: 'Period',
    allTime: 'All time',
    days7: '7 days',
    days30: '30 days',
    days90: '90 days',
    months12: '12 months',
    type: 'Type',
    allTypes: 'All types',
    status: 'Status',
    allStatuses: 'All statuses',
    severity: 'Severity',
    allSeverities: 'All severities',
    threatActor: 'Threat actor',
    allActors: 'All actors',
    organisation: 'Organisation',
    allOrganisations: 'All organisations',
    sector: 'Sector',
    allSectors: 'All sectors',
    province: 'Province',
    allProvinces: 'All provinces',
    source: 'Source',
    allSources: 'All sources',
    clearAll: 'Clear all',
  },

  pagination: {
    label: 'Pagination',
    record: 'record',
    records: 'records',
    summary: (page: number, count: number, total: number) =>
      `Page ${page} of ${count} — ${total} records`,
    previous: 'Previous',
    next: 'Next',
  },

  charts: {
    category: 'Category',
    count: 'Count',
    incidents: 'Incidents',
  },

  pulse: {
    eyebrow: (days: number) => `Threat pulse — last ${days} days`,
    title: 'Incident mix',
    total: 'total',
    empty: (days: number) => `No published incident in the last ${days} days.`,
    noRecentActivity: 'No recent activity.',
    today: 'Today',
    yesterday: 'Yesterday',
  },

  search: {
    open: 'Open search',
    buttonLabel: 'Search',
    dialogLabel: 'Search BelgianBreaches',
    placeholder: 'Search incidents, organisations, groups, cities…',
    queryLabel: 'Search query',
    searching: 'Searching…',
    typeTwoChars: 'Type at least two characters.',
    noResult: 'No result.',
  },

  nav: {
    watchlist: 'Email alerts',
    regulator: 'Regulator',
    sectors: 'Sectors',
    afterBreach: 'After a breach',
    incidents: 'Incidents',
    claims: 'Claims',
    organisations: 'Organisations',
    groups: 'Groups',
    statistics: 'Statistics',
    map: 'Map',
    alerts: 'Alerts',
    methodology: 'Methodology',
    advisories: 'Advisories',
    liveFeed: 'Live feed',
    main: 'Main',
    mainMobile: 'Main mobile',
  },

  footer: {
    blurb:
      'An independent monitoring platform for cyber incidents affecting Belgian organisations. We document incidents, their sources and their verification status — we never republish stolen data.',
    platform: 'Platform',
    transparency: 'Transparency',
    data: 'Data',
    threatActors: 'Threat actors',
    sources: 'Sources',
    reportAnError: 'Report an error',
    about: 'About',
    legal: 'Legal',
    rssFeed: 'RSS feed',
    sitemap: 'Sitemap',
    nationalAlerts: 'National alerts',
    disclaimer:
      'A ransomware-group claim is not a confirmed attack. Verification status is shown on every record.',
    version: 'V1 prototype',
  },

  advisories: {
    title: 'Advisories and alerts',
    lede: "What the CCB and Safeonweb publish that is not an incident: vulnerability warnings, awareness campaigns, official communications. Collected and browsable, but kept out of the incident register, because a patch to apply is not an attack suffered.",
    empty: 'No advisories collected yet.',
    emptyBody: 'The collectors poll the CCB and Safeonweb daily. This page fills itself.',
    count: (n: number) => `${n} advisories collected`,
    readAtSource: 'Read at the source',
    whySeparate: 'Why separate?',
    whySeparateBody:
      "These sources are official and reliable, and report almost no Belgian incidents. Mixed into a feed sorted by arrival time they outranked the attacks: a reader looking for breaches met a prevention article. Dropping them would have been simpler and less useful — a warning about an actively exploited flaw is worth more to a Belgian administrator than many of the records on this site.",
  },
  live: {
    title: 'What is coming in',
    lede: 'What the collectors have pulled from Belgian and international incident feeds, newest first, as it lands. Advisories and official notices have a page of their own. This one re-reads the database every twenty seconds and goes out to the feeds itself when what it holds has gone stale.',
    stateLive: 'Collecting',
    stateCollecting: 'Fetching feeds',
    stateStale: 'Out of date',
    stateOffline: 'Connection lost',
    lastCollection: 'Last collection',
    sourcesAnswering: 'Feeds answering',
    refreshedAgo: 'Read',
    collectNow: 'Collect now',
    collecting: 'Collecting',
    never: 'never',
    today: 'today',
    secondsAgo: (n: number) => `${n}s ago`,
    minutesAgo: (n: number) => `${n} min ago`,
    hoursAgo: (n: number) => `${n} h ago`,
    daysAgo: (n: number) => `${n} d ago`,
    daysAgoShort: (n: number) => `${n} days`,
    arrivalsTitle: 'Arrivals',
    arrivalsHint: 'Newest first',
    arrivalsNote:
      'These are raw collected items, not incident records. Nothing here has been through editorial review, and a criminal listing naming an organisation is not evidence that it was attacked.',
    emptyTitle: 'Nothing collected yet',
    emptyBody:
      'The collectors have not brought anything back. Use “Collect now” to run them, or check the feeds below — a source that has never answered is listed with the time of its last success.',
    activityTitle: 'Collection activity',
    activityHint: 'Items collected per day, over two weeks',
    collected24h: 'Last 24 hours',
    inbox: 'Awaiting review',
    published: 'Published records',
    sourcesTitle: 'Feeds',
    sourcesHint: (healthy: number, enabled: number) =>
      `${healthy} of ${enabled} answering. A feed is counted here only once it has actually collected, not because it is switched on.`,
    allSources: 'All sources',
    unknownSource: 'Unknown source',
    scoreTitle: 'Belgium relevance score, 0–100',
    promoted: 'Published',
    awaitingReview: 'Awaiting review',
    new: 'New',
    openSource: 'Open at the source',
  },

  home: {
    eyebrow: 'Belgium · Cyber threat intelligence',
    titleLine1: 'Belgium Cyber',
    titleLine2: 'Threat Monitor',
    lede: 'Cyberincidents, ransomware claims and data breaches affecting Belgian organisations.',
    kpiIncidents: (year: number) => `Incidents ${year}`,
    kpiCasesSince: (year: number) => `Cases recorded since ${year}`,
    kpiReviewedIncidents: (year: number) => `Reviewed incidents ${year}`,
    kpiUnreviewedClaimsSince: (year: number) => `Claims since ${year}`,
    kpiCaseBreakdown: (incidents: number, claims: number) =>
      `${incidents} reviewed incidents · ${claims} unverified claims`,
    kpiClaimsCaveat: 'unverified criminal reports, excluded from confirmed incidents',
    kpiRansomware: 'Ransomware',
    kpiDataBreaches: 'Data breaches',
    kpiPeopleImpacted: 'People impacted',
    kpiOfIncidentsThisYear: (total: number) => `of ${total} incidents this year`,
    kpiConfirmedOnly: (orgs: number) => `confirmed figures only · ${orgs} organisations tracked`,
    kpiNoConfirmedFigure: (orgs: number) => `no confirmed figure yet · ${orgs} organisations tracked`,
    feed: 'Feed',
    latestIncidents: 'Latest incidents',
    liveStripTitle: 'Live collection',
    liveStripBody: (n: number) => `${n} items collected in the last 24 hours, raw and unreviewed.`,
    openLiveFeed: 'Open the feed',
    allIncidents: 'All incidents',
    emptyTitle: 'No published incident yet',
    emptyDescription:
      'Run an ingestion cycle and publish an item from the admin inbox, or seed the demonstration dataset with npm run db:seed.',
    intelligence: 'Intelligence',
    mostActiveActors: 'Most active threat actors',
    noActorYet: 'No claim recorded against Belgium yet.',
    lastActivity: 'Last activity',
    chronology: 'Chronology',
    timeline: 'Timeline',
    editorialPrinciple: 'Editorial principle',
    editorialBody:
      'A ransomware-group claim is never presented as a confirmed attack. Every record shows whether it is claimed, reported, confirmed, disputed or resolved, together with the sources behind it.',
    readMethodology: 'Read the methodology',
    unreviewedTitle: 'Unreviewed claims',
    unreviewedBody: (count: number) =>
      `${count} leak-site listings naming a Belgian organisation are on record without editorial review.`,
    unreviewedLink: 'Open the raw claims stream',
  },

  incidents: {
    metaTitle: 'Incidents',
    metaDescription:
      'Every recorded cyber incident affecting a Belgian organisation, with its verification status and sources.',
    eyebrow: 'Database',
    title: 'Incidents',
    lede: 'Records are filtered and paginated on the server. Each entry shows whether it is a claim, a report or a confirmed incident.',
    emptyTitle: 'No incident matches these filters',
    emptyDescription: 'Try widening the period or clearing a filter.',
    filters: 'Filters',
    clearFilters: 'Clear filters',
    allTypes: 'All types',
    allSectors: 'All sectors',
    allProvinces: 'All provinces',
    allStatuses: 'All statuses',
    allSeverities: 'All severities',
    searchPlaceholder: 'Organisation, city, group…',
  },

  incident: {
    notFound: 'Incident not found',
    breadcrumb: 'Incidents',
    demoData: 'Demo data',
    claimBanner:
      'This incident is currently based on a ransomware-group claim and has not been independently confirmed.',
    summary: 'Summary',
    whatIsKnown: 'What is known',
    sourceCaveat: 'What the source stops short of saying',
    chronology: 'Chronology',
    timeline: 'Timeline',
    attackDate: 'Attack date',
    discovered: 'Discovered / first recorded',
    publishedOn: 'Published on BelgianBreaches',
    lastUpdate: 'Last editorial update',
    sourcesHeading: 'Sources',
    primary: 'Primary',
    sourcesNote:
      'BelgianBreaches links to reporting and official communication only. It never links to leak sites and never republishes exfiltrated data.',
    related: 'Related',
    otherRecords: 'Other records',
    information: 'Information',
    incidentType: 'Incident',
    threatActor: 'Threat actor',
    organisation: 'Organisation',
    sector: 'Sector',
    location: 'Location',
    discoveredShort: 'Discovered',
    status: 'Status',
    severity: 'Severity',
    peopleImpacted: 'People impacted',
    claimedVolume: 'Claimed volume',
    servicesImpacted: 'Services impacted',
    compromisedData: 'Compromised data',
    compromisedDataNote:
      'Categories of data reported as exposed. BelgianBreaches names the kind of data involved and never reproduces any value from a breach.',
    whatStatusMeans: (status: string) => `What “${status}” means`,
    fullMethodology: 'Full methodology',
    tags: 'Tags',
    somethingWrong: 'Something wrong?',
    correctionsWelcome: 'Corrections are welcome and are processed by a human editor.',
    reportAnError: 'Report an error',
  },

  impact: {
    basisNoteClaimed: 'this number comes from the attacker and has not been verified.',
    humanImpact: 'Human impact',
    peopleAffected: 'People affected',
    carryAFigure: (quantified: number, total: number) =>
      `${quantified} of ${total} incidents carry a figure`,
    noFigureInPeriod: 'No incident in this period carries a people-impacted figure yet.',
    acrossIncidents: (count: number) =>
      `across ${count} ${count === 1 ? 'incident' : 'incidents'}`,
    keptApart:
      'These totals are deliberately kept apart. A figure published by an attacker is a claim, not a measurement, and adding it to a confirmed count would produce a headline nobody could defend.',
    median: 'Median',
    p95: '95th percentile',
    quantified: 'Quantified',
    noFigure: 'No figure',
    largestRecorded: 'Largest recorded',
  },

  confidence: {
    heading: 'Claim confidence',
    notAssessed: 'Not assessed',
    notAssessedBody:
      'Not assessed. No editor has yet worked through the signal grid for this claim — which is a different statement from judging it weak.',
    netScore: (score: string, count: number) =>
      `Net score ${score} over ${count} recorded ${count === 1 ? 'signal' : 'signals'}.`,
    weightsPublished:
      'The weights are fixed and published, so this rating can be checked — and argued with.',
    howScored: 'How this is scored',
    supportsHeading: 'Signals that support a claim',
    underminesHeading: 'Signals that undermine it',
    statisticsNote:
      'How the claims on record score against the published signal grid. “Not assessed” means no editor has worked through the grid yet — it is not a low rating.',
    seeMethodology: 'methodology',
  },

  claims: {
    metaTitle: 'Raw claims',
    metaDescription:
      'Unreviewed leak-site listings naming Belgian organisations, published as collected. Not incidents, not verified, not indexed.',
    eyebrow: 'Unreviewed',
    title: 'Raw claims',
    lede: 'Extortion-site listings naming a Belgian organisation, exactly as our collectors recorded them. Nobody has reviewed these. They are not incidents.',
    warningTitle: 'Read this before reading the list',
    warningBody:
      'Every entry below is a criminal group’s own assertion. It has not been checked by an editor, the named organisation has not been contacted, and some of these claims will turn out to be false, recycled from an older breach, or about a namesake. Naming an organisation here is not a statement that it was compromised.',
    whyPublished: 'Why publish them at all',
    whyPublishedBody:
      'Because the alternative is worse. These listings are already public on the attackers’ own infrastructure; withholding them protects nobody and leaves the people whose data may be involved with no way to know. Publishing them as raw, labelled, unreviewed claims — rather than dressing them up as incidents — is the honest middle.',
    notIndexed:
      'This page asks search engines not to index it. An organisation should not become findable through a claim nobody has checked.',
    emptyTitle: 'No unreviewed claim on record',
    emptyDescription: 'Every collected claim has been reviewed, promoted or dismissed.',
    collectedOn: 'Collected',
    claimedBy: 'Claimed by',
    reviewState: 'Review',
    awaitingReview: 'Awaiting review',
    underReview: 'Under review',
    promoted: 'Reviewed — see the incident',
    openIncident: 'Open the reviewed record',
    belgiumScore: 'Belgium relevance',
    scoreExplainer:
      'Relevance is scored by the deterministic rules on the methodology page, not by a judgement about the claim itself.',
    sourceLabel: 'Collected from',
    noLeakLinks:
      'No leak-site address is shown and no link to stolen data is provided, on this page or anywhere else on this platform.',
    totalOnRecord: (count: number) => `${count} unreviewed claims on record`,
  },

  statistics: {
    metaTitle: 'Statistics',
    metaDescription:
      'Monthly volumes, incident types, sectors, provinces, threat actors and verification status — computed from the database.',
    eyebrow: 'Analytics',
    title: 'Statistics',
    lede: 'The recorded-case total combines reviewed incidents and raw claims, shown separately. Detailed charts cover reviewed incidents only.',
    period: 'Period',
    customStart: 'Custom start',
    customEnd: 'Custom end',
    applyCustomPeriod: 'Apply custom period',
    reset: 'Reset',
    invalidRange: 'Select a valid start and end date; the start must not be after the end.',
    published: (period: string) => `Published (${period})`,
    casesRecorded: (period: string) => `Cases recorded (${period})`,
    reviewedIncidents: (period: string) => `Reviewed incidents (${period})`,
    unreviewedClaims: (period: string) => `Unverified claims (${period})`,
    caseCountNote: (incidents: number, claims: number) =>
      `${incidents} incidents have been reviewed and published. ${claims} additional claims are recorded but remain unverified, so they are not added to the incident count as if confirmed.`,
    incidentsInYear: (year: number) => `Incidents ${year}`,
    organisations: 'Organisations',
    threatActors: 'Threat actors',
    trend: 'Trend',
    annualVariation: 'Annual variation',
    allPublishedRecords: 'All published records',
    noPublishedIncident: 'No published incident yet.',
    firstYearOnRecord: 'first year on record',
    versus: (delta: string, year: string) => `${delta} vs ${year}`,
    busiestMonth: (period: string) => `Busiest month (${period})`,
    averagePerMonth: 'Average per month',
    yearVsYear: (current: number, previous: number) => `${current} vs ${previous}`,
    trendCaveat:
      'A year-on-year rise measures what this platform recorded, not what happened in the country. Adding a source, or an attacker group starting to publish victim names, moves this curve without a single extra attack taking place.',
    volume: 'Volume',
    incidentsPerMonth: 'Reviewed incidents per month',
    mix: 'Mix',
    byType: 'By type',
    targets: 'Targets',
    sectors: 'Sectors',
    geography: 'Geography',
    provinces: 'Provinces',
    openTheMap: 'Open the map',
    editorial: 'Editorial',
    verificationStatus: 'Verification status',
    exposure: 'Exposure',
    mostExposedData: 'Most exposed data',
    noDataCategory: 'No published incident declares a data category yet.',
    exposureNote:
      'Share of published incidents exposing each category. A dot marks data the GDPR treats as special or otherwise high-risk.',
    impact: 'Impact',
    severity: 'Severity',
  },

  groups: {
    metaTitle: 'Threat actors',
    metaDescription:
      'Ransomware and extortion groups with recorded claims against Belgian organisations.',
    eyebrow: 'Intelligence',
    title: 'Threat actors',
    lede: 'Public threat-intelligence reference for groups appearing in this database. No leak-site address is published and no link facilitating access to stolen data is provided.',
    emptyTitle: 'No threat actor recorded yet',
    alsoKnownAs: 'aka',
  },

  organisations: {
    metaTitle: 'Organisations',
    metaDescription: 'Belgian organisations that appear in at least one recorded incident.',
    eyebrow: 'Directory',
    title: 'Organisations',
    lede: 'An organisation appearing here is linked to at least one recorded entry. Presence in this directory is not a statement that the organisation was compromised — always read the verification status on the incident itself.',
    emptyTitle: 'No organisation recorded yet',
    incidents: 'Incidents',
    lastRecord: 'Last record',
  },

  map: {
    metaTitle: 'Map',
    metaDescription: 'Geolocated cyber incidents affecting Belgian organisations.',
    eyebrow: 'Geography',
    title: 'Map',
    lede: 'Published incidents with known coordinates. No third-party map provider is configured in this prototype, so the outline is a schematic drawn from real coordinates rather than a tiled basemap.',
    emptyTitle: 'No geolocated incident yet',
    emptyDescription:
      'Add a city or coordinates to an incident in the admin and it will appear here.',
  },

  alerts: {
    metaTitle: 'Alerts',
    metaDescription:
      'National advisories and public awareness warnings from the CCB and Safeonweb. Alerts are not Belgian incidents.',
    eyebrow: 'National feed',
    title: 'Alerts',
    lede: 'Technical advisories and public awareness warnings collected from official Belgian sources. These are warnings about products, campaigns and vulnerabilities — they are deliberately kept out of the incident database unless an editor links them to a specific Belgian organisation.',
    emptyTitle: 'No alert collected yet',
    emptyDescription: 'Run npm run ingest to poll the CCB and Safeonweb feeds.',
  },

  about: {
    metaTitle: 'About',
    metaDescription: 'What BelgianBreaches is, who it is for, and what it deliberately is not.',
    eyebrow: 'About',
    title: 'An independent Belgian cyber incident monitor',
    lede: 'One place to see what is actually happening to Belgian organisations, with the sources and the level of confidence attached to every record.',
    whyHeading: 'Why',
    whyBody:
      'Information about cyberattacks in Belgium is scattered: an official advisory here, a press article there, a leak-site listing somewhere else. Each fragment carries a very different level of confidence, and that difference usually disappears the moment the story is retold. BelgianBreaches keeps the fragments together and keeps the difference visible.',
    audienceHeading: 'Who it is for',
    audience1: 'security teams and CISOs tracking what is happening in their own country;',
    audience2: 'journalists who need the trail back to the original source;',
    audience3: 'public bodies and researchers following sector-level trends;',
    audience4: 'anyone trying to tell a confirmed incident from a criminal claim.',
    notHeading: 'What it is not',
    not1: 'It is not a leak index and never republishes stolen data.',
    not2: 'It is not an official source. Authorities publish through the CCB and Safeonweb.',
    not3: 'It is not an automated aggregator: nothing is published without human review.',
    languagesHeading: 'Languages',
    languagesBody:
      'The platform is published in French, Dutch and English. Belgium has three official languages and a site that names Belgian organisations cannot reasonably address them in one. Each language has its own address, so a record can be linked and cited in the language it was read in.',
    statusHeading: 'Status',
    statusBody:
      'This is a V1 prototype. The collection pipeline, the editorial workflow, the public site and the statistics are functional end to end; the dataset shipped with it is a mix of live collected items and clearly labelled demonstration fixtures. See the',
    statusLink: 'methodology',
    statusAfter: 'for the limits.',
  },

  legal: {
    metaTitle: 'Legal',
    metaDescription: 'Content policy, liability, personal data and takedown requests.',
    eyebrow: 'Legal',
    title: 'Legal notice and content policy',
    lede: 'The rules this platform operates under. This page is a template for the prototype and is not legal advice.',
    publisherHeading: 'Publisher',
    publisherBody:
      'BelgianBreaches is an independent project. Publisher identity, registered address and contact details must be completed before any public deployment.',
    policyHeading: 'Content policy',
    policyIntro: 'The platform publishes information about incidents. It does not:',
    policy1: 'host dumps, archives or exfiltrated files;',
    policy2: 'publish passwords, credentials or personal data taken from a breach;',
    policy3: 'distribute ransomware samples or malicious files;',
    policy4: 're-host leak sites or publish addresses that facilitate access to stolen data.',
    claimsHeading: 'Claims and presumption',
    claimsBody:
      'A listing published by a criminal group is a claim. It is recorded as such and is never presented as an established fact. Organisations named in a claim are presumed not to have been compromised until an official confirmation exists. Any organisation may contest a record; a contested record is marked as disputed and the contestation is documented.',
    personalDataHeading: 'Personal data',
    personalDataBody:
      'The platform records organisations, not individuals. Names of natural persons are not published unless they are part of an official public communication and are necessary to understand the incident. Requests concerning personal data are handled through the correction form.',
    liabilityHeading: 'Liability',
    liabilityBody:
      'Information is provided as is, from public sources, without warranty of completeness or accuracy. It must not be used as the sole basis for a legal, commercial or security decision.',
    takedownHeading: 'Takedown and correction',
    takedownBefore: 'Requests for correction, contestation or removal are handled through the',
    takedownLink: 'correction form',
    takedownAfter: 'and reviewed by a human editor.',
    thirdPartyHeading: 'Third-party content',
    thirdPartyBody:
      'Links point to their original publishers, who remain responsible for their own content. Images are referenced from their source and are not re-hosted.',
  },

  sources: {
    metaTitle: 'Sources',
    metaDescription:
      'Every feed BelgianBreaches collects from, with its trust level and current health.',
    eyebrow: 'Transparency',
    title: 'Sources',
    lede: 'The platform collects from public feeds only. Every source carries a trust level that determines the default verification status of anything derived from it — a criminal leak site can never produce a confirmed incident.',
    items: 'Items',
    lastSync: 'Last sync',
    interval: 'Interval',
    minutes: (value: number) => `${value} min`,
  },

  reportError: {
    metaTitle: 'Report an error',
    metaDescription: 'Report a factual error, contest a claim or request a removal.',
    eyebrow: 'Corrections',
    title: 'Report an error',
    lede: 'Every report is read by a human editor. Records can be corrected, marked as disputed or removed.',
    whatNext: 'What happens next',
    step1: 'The report is logged with the record it concerns.',
    step2: 'An editor checks it against the original sources.',
    step3before: 'The record is corrected, marked as',
    step3disputed: 'disputed',
    step3after: 'or removed.',
    step4: 'The change is written to the internal audit log.',
    representingNote:
      'If you represent an organisation named in a claim, say so in the message. A contestation from the organisation itself is recorded on the incident and shown publicly.',
  },

  reportForm: {
    referenceLabel: 'Incident reference',
    referenceHint: 'Slug or URL of the record, if the report concerns one.',
    referencePlaceholder: 'e.g. gemeente-varenbeek-ransomware',
    categoryLabel: 'Category',
    categoryFactual: 'Factual error',
    categoryContest: 'Contest a claim about my organisation',
    categoryRemoval: 'Removal request',
    categoryOther: 'Other',
    messageLabel: 'What is wrong?',
    messageHint: 'Please be specific. At least 20 characters.',
    messagePlaceholder: 'Describe the inaccuracy and, if possible, point to a source.',
    contactLabel: 'Contact (optional)',
    contactHint: 'Email or phone, only used to follow up on this report.',
    honeypotLabel: 'Website',
    sending: 'Sending…',
    send: 'Send report',
  },

  group: {
    notFound: 'Threat actor not found',
    description: (name: string) => `Claims recorded against Belgian organisations by ${name}.`,
    breadcrumb: 'Threat actors',
    recordsEyebrow: (count: number) =>
      `${count} Belgian ${count === 1 ? 'record' : 'records'}`,
    linkedIncidents: 'Linked incidents',
    emptyTitle: 'No Belgian record linked to this group',
    profile: 'Profile',
    belgianClaims: 'Belgian claims',
    firstInDatabase: 'First in database',
    lastActivity: 'Last activity',
    knownAliases: 'Known aliases',
    targetedSectors: 'Targeted sectors',
    caveat:
      'A listing by this group is a claim, not a confirmed compromise. BelgianBreaches does not publish leak-site addresses or any link that would facilitate access to stolen data.',
  },

  organisation: {
    notFound: 'Organisation not found',
    description: (name: string) => `Recorded cyber incidents involving ${name}.`,
    breadcrumb: 'Organisations',
    recordsEyebrow: (count: number) => `${count} ${count === 1 ? 'record' : 'records'}`,
    linkedIncidents: 'Records',
    emptyTitle: 'No record for this organisation',
    profile: 'Profile',
    sector: 'Sector',
    location: 'Location',
    website: 'Website',
    records: 'Records',
    lastRecord: 'Last record',
    incidentHistory: 'Incident history',
    emptyPublished: 'No published incident for this organisation',
    city: 'City',
    province: 'Province',
    domain: 'Domain',
    officialWebsite: 'Official website',
    latestSources: 'Latest sources',
    externalSource: 'External source',
    caveat:
      'Presence in this directory is not a statement that the organisation was compromised. Read the verification status on each record.',
  },

  sectors: {
    metaTitle: 'Sectors',
    metaDescription:
      'Which parts of the Belgian economy appear most often in recorded incidents, and what is claimed against each.',
    eyebrow: 'Targets',
    title: 'Sectors',
    lede: 'All sector information collected since monitoring began, with no time limit. Reviewed incidents and unverified claims remain separate.',
    emptyTitle: 'No sector information has been collected',
    allHistory: 'All-time total',
    reviewedIncidents: 'Reviewed',
    unreviewedClaims: 'Unverified',
    casesAllTime: 'cases recorded, all time',
    incidents: 'Incidents',
    organisations: 'Organisations',
    caveat:
      'These counts compare what this platform recorded, not how exposed a sector actually is. A sector with more public reporting, or one an attacker group happens to be working through, will look busier than a quieter neighbour that is no safer. Records without a precise sector are grouped under “Other”.',
    notFound: 'Sector not found',
    detailDescription: (name: string) => `Recorded cyber incidents affecting the ${name} sector in Belgium.`,
    breadcrumb: 'Sectors',
    incidentsIn: (name: string) => `Incidents in ${name}`,
    mostTargeted: 'Most affected organisations',
    activeActors: 'Groups active in this sector',
    perMonth: 'Reviewed incidents per month',
    verificationMix: 'Verification status',
    typeMix: 'By type',
    allIncidents: 'All incidents in this sector',
    noIncidents: 'No published incident in this sector',
  },

  afterBreach: {
    metaTitle: 'What to do after a breach',
    metaDescription:
      'Concrete steps in Belgium after your data is exposed: Fraud Stop, Docstop, the police, the Data Protection Authority.',
    eyebrow: 'Practical',
    title: 'What to do after a breach',
    lede: 'The Belgian numbers and forms that actually matter, in the order they matter. Start at the top.',
    scopeTitle: 'Being named here does not mean your data leaked',
    scopeBody:
      'Most records on this platform are claims a criminal group made about an organisation. A claim is not proof that anything was taken, and it says nothing about whether your own data was among it. Use this page if an organisation has told you that you are affected, if you were notified under the GDPR, or if you have seen fraud on your accounts — not because a name you recognise appears in the list.',
    urgentLabel: 'Do this first',
    verifiedOn: (date: string) => `Numbers and addresses verified on ${date} against the official sources.`,
    verifiedNote:
      'This page is a summary, not legal advice, and it can go out of date. Where it disagrees with the authority it links to, the authority is right.',
    relatedTitle: 'Related',
    readMethodology: 'How records here are qualified',
  },

  regulator: {
    metaTitle: 'Regulator',
    metaDescription:
      'Decisions of the Belgian Data Protection Authority, collected as published. Enforcement outcomes, not incidents.',
    eyebrow: 'Enforcement',
    title: 'Data Protection Authority',
    lede: 'What the Belgian supervisory authority has decided, collected from its own publication list. This is regulatory activity, not a record of breaches.',
    notIncidentsTitle: 'These are not incidents',
    notIncidentsBody:
      'A decision is an enforcement outcome, often years after the fact and frequently about something that was never a breach at all — a refused access request, an unlawful camera, a marketing list. It is kept in its own stream and never becomes an incident record on its own.',
    total: (count: number) => `${count} publications collected`,
    perYear: 'Publications per year',
    byKind: 'By kind',
    kindSubstance: 'Decision on the merits',
    kindDismissed: 'Dismissed without action',
    kindDecision: 'Decision',
    kindSettlement: 'Settlement',
    kindWarning: 'Warning',
    kindReprimand: 'Reprimand',
    kindCourt: 'Market Court judgement',
    kindOther: 'Other',
    emptyTitle: 'No publication collected yet',
    emptyDescription: 'Run an ingestion cycle to poll the authority.',
    openOriginal: 'Open the publication',
    sourceNote:
      'Collected from the authority’s own publication list. Documents are linked at their source and never re-hosted; the authority publishes them in the language of the original procedure.',
    yearUnknown: 'Undated',
    linksHeading: 'Regulatory follow-up',
    linksLede: 'Publications of the Data Protection Authority that an editor attached to this record.',
    relationSameCase: 'About this incident',
    relationSameOrganisation: 'Same organisation, different matter',
    relationRelated: 'Read alongside',
    linksCaveat:
      'Attached by hand, never inferred. The authority pseudonymises most of what it publishes and notifications made to it are not public, so a record with nothing attached is not a record about which nothing was notified, decided or investigated.',
    linksAdminHeading: 'Regulator publications',
    linksAdminHint:
      'Suggestions come from matching the organisation name against publication titles and summaries. Most decisions name the parties as X and Y, so no suggestion is the normal case. Attaching one is an editorial act: pick “About this incident” only if the decision really is about it.',
    linksAdminSuggested: 'Publications naming this organisation',
    linksAdminNoSuggestions:
      'No publication names this organisation. That is the usual outcome and means nothing.',
    linksAdminNoOrganisation: 'Attach an organisation to the record to get suggestions.',
    linksAdminRelation: 'Relation',
    linksAdminNote: 'Note shown to readers',
    linksAdminAttach: 'Attach',
    linksAdminNone: 'Nothing attached.',
    linksAdminManual: 'Attach any publication',
    linksAdminManualHint:
      'Because the authority pseudonymises most decisions, an editor who recognises one has to be able to attach it without a name match. Recent publications, newest first.',
    linksAdminPick: 'Publication',
    linksAdminMatchedTitle: 'name in the title',
    linksAdminMatchedDescription: 'name in the summary',
  },

  crossBorder: {
    metaTitle: 'Cross-border',
    metaDescription:
      'Belgian organisations that belong to a group abroad, and what a listing naming that group does and does not say about Belgium.',
    eyebrow: 'Cross-border',
    title: 'Belgian entities, foreign groups',
    lede: 'A large share of the organisations named here belong to a group headquartered elsewhere. That changes what a record means, so this site records which entity a source actually named.',
    noteHeading: 'Cross-border',
    partOfGroup: (parent: string, country: string) =>
      `Recorded as part of ${parent}, a group based in ${country}.`,
    parentLabel: 'Parent group',
    sourceLabel: 'Where that comes from',
    scopeHeading: 'Which entity was named',
    caveat:
      'An extortion group lists the brand it recognises, not the legal entity it breached. A listing naming a group with a Belgian arm is not evidence that Belgian data was taken, and a listing naming the Belgian entity is not evidence that the rest of the group was spared. Where a record says which one was named, it says so; where nobody has decided, it says that too.',
    whyTitle: 'Why this matters here',
    whyBody:
      'Belgium is a small open economy and many of its largest employers are subsidiaries of a French, Dutch, German or Luxembourgish group. An incident is often handled, disclosed and reported abroad — under another regulator, in another language — while the Belgian entity says nothing. The reverse is just as common: a Belgian subsidiary appearing on a leak site under its parent’s name.',
    limitsTitle: 'What these counts are not',
    limitsBody:
      'Ownership is entered by hand, from a named source, and only for organisations somebody looked up. These figures therefore describe the records on this site where the question was asked — not Belgian industry. A record with no parent recorded is not a record about an independent company; it is usually a record where nobody has checked yet.',
    byCountryTitle: 'Records by the group’s country',
    byScopeTitle: 'Which entity the source named',
    statsOrganisations: (count: number) =>
      `${count} ${count === 1 ? 'organisation' : 'organisations'} recorded as part of a group abroad`,
    statsRecords: (records: number, total: number) =>
      `${records} of ${total} published records are attached to one of them`,
    recordsTitle: 'Records with a group abroad',
    emptyTitle: 'No cross-border ownership recorded yet',
    emptyDescription:
      'Ownership is entered by hand against a source. Nothing here is inferred, so this page stays empty until an editor records one.',
    adminParentName: 'Parent group',
    adminParentCountry: 'Country of the group (ISO-3166 alpha-2)',
    adminParentSource: 'Source for the ownership',
    adminParentHint:
      'Corporate ownership is a factual claim about a named company and this platform holds no register, so a parent needs a source — the group’s own site, the KBO/BCE entry, an annual report. Nothing infers it from a domain or a name.',
    adminScope: 'Which entity the source named',
    adminScopeHint:
      'Leave undecided rather than guessing. “The group” is the honest answer whenever a leak-site listing carries a brand and the Belgian arm is an assumption.',
    adminScopeNone: 'Not decided',
  },

  redaction: {
    metaTitle: 'Record withdrawn',
    badge: 'Withdrawn',
    title: 'This record was withdrawn',
    lede: 'A record was published at this address and has since been taken down. The page still answers so that anyone arriving from a link, a citation or a search result learns what happened to it, rather than finding nothing.',
    whyHeading: 'What happened',
    reasonLabel: 'Reason',
    dateLabel: 'Withdrawn on',
    originallyPublished: 'Originally published',
    urlKept:
      'The content of the record is not shown here, including the notes we had appended to it — those notes describe what was withdrawn. The address is kept deliberately: breaking it would scatter exactly the readers who most need to see this, the ones still holding a link to the version that was wrong.',
    backToIncidents: 'All records',
    readMethodology: 'How records here are qualified',
    adminHeading: 'Withdraw this record',
    adminHint:
      'The record keeps its URL and answers 200 with the reason below. It leaves every listing, statistic, search result, feed and digest, because all of those filter on PUBLISHED. Deletion is a different button and does not leave a trace for readers.',
    adminReason: 'Reason',
    adminNote: 'Public note',
    adminNoteHint:
      'Shown on the tombstone. Say what happened without restating what was withdrawn — do not name the organisation again here. 10–2000 characters.',
    adminSubmit: 'Withdraw',
    adminRestore: 'Restore to draft',
    adminRestoreHint:
      'Returns the record to DRAFT and clears the withdrawal. The audit log keeps both acts.',
    adminCurrent: 'This record is withdrawn.',
  },

  nis2: {
    metaTitle: 'NIS2',
    metaDescription:
      'Which of the sectors tracked here appear in the NIS2 annexes, what the annexes actually name, and what a sector tag does not tell you about an organisation.',
    eyebrow: 'Regulation',
    title: 'NIS2 and the sectors on this site',
    lede: 'Records here carry a note when the sector they belong to is listed in an annex of the NIS2 directive. It is a note about the sector. It is not a statement about the organisation.',
    annexI: 'NIS2 Annex I',
    annexII: 'NIS2 Annex II',
    annexIFull: 'Annex I — sectors of high criticality',
    annexIIFull: 'Annex II — other critical sectors',
    noteHeading: 'Regulatory framework',
    sectorAppears: (heading: string) =>
      `The sector recorded here is listed in the annex under “${heading}”.`,
    notAStatus:
      'This says something about the sector, not about the organisation. Whether NIS2 applies to an entity depends on its size and its activity, and the register of entities registered with the CCB is not public — so nothing here says this organisation is a regulated entity.',
    whatThisMeans: 'What NIS2 covers',
    coverageMapped: 'Listed',
    coveragePartial: 'Partly listed',
    outOfScope: 'Not in the annexes',
    tableSector: 'Sector',
    tableAnnex: 'Annex',
    tableScope: 'What the annex names',
    tableRecords: 'Records',
    breakdownTitle: 'Published records by annex',
    breakdownNote:
      'Counted from the sector recorded on each record, which is our own classification and not a regulatory determination. A record counted under Annex I is a record about an organisation in a listed sector — nothing more. A record whose organisation has no sector recorded is not counted at all.',
    whatItIsTitle: 'What NIS2 is',
    whatItIsBody:
      'Directive (EU) 2022/2555 sets baseline security duties and incident-reporting deadlines for organisations in the sectors its two annexes list. Annex I covers sectors of high criticality — energy, transport, banking, health, water, digital infrastructure, public administration, space. Annex II covers other critical sectors — postal services, waste, chemicals, food, parts of manufacturing, digital providers, research.',
    belgiumTitle: 'In Belgium',
    belgiumBody:
      'The directive was transposed by the law of 26 April 2024, in force since 18 October 2024. The Centre for Cybersecurity Belgium is the national authority and runs the national CSIRT; entities in scope had to register with it, and the CyberFundamentals framework is the assurance scheme it publishes.',
    deadlinesTitle: 'The reporting clock',
    deadlinesBody:
      'For a significant incident, an entity in scope owes the CSIRT an early warning within 24 hours, a fuller notification within 72 hours, and a final report within one month. Those deadlines are one reason a public record can appear long before an organisation says anything: the reporting obligation runs to the authority, not to the public.',
    limitsTitle: 'What this page cannot tell you',
    limitsBody:
      'Three things, all of them deliberate. It cannot tell you whether a named organisation is in scope, because scope turns on headcount and turnover we do not hold. It cannot tell you whether an incident was notified, because notifications to the CCB are not published. And it cannot tell you that an organisation complied or failed to comply — that is a supervisory finding, and there is no public one behind any tag on this site.',
    listedTitle: 'Sectors listed in an annex',
    unlistedTitle: 'Sectors not in the annexes',
    unlistedNote:
      'Listed here rather than left out, so it is visible that they were considered. A sector outside the annexes is not a sector where nothing happens — it is a sector NIS2 does not name.',
  },

  updates: {
    heading: 'Editorial trail',
    lede: 'What changed on this record after it was published, and when.',
    kindUpdate: 'Update',
    kindCorrection: 'Correction',
    kindClarification: 'Clarification',
    kindResponse: 'Response from the organisation',
    correctionNote:
      'Corrections are appended, never applied silently. The original text stays where it was.',
    addHeading: 'Append to the trail',
    kindLabel: 'Kind',
    bodyLabel: 'Entry',
    bodyHint: 'What changed, and what it changes about the record. 10–2000 characters.',
    dateLabel: 'Dated',
    submit: 'Append entry',
    remove: 'Remove',
    empty: 'Nothing has been added since publication.',
  },

  watchlist: {
    metaTitle: 'Email alerts',
    metaDescription:
      'Get a digest of new records affecting the sectors you choose. Double opt-in, one-click unsubscribe, nothing kept beyond the address.',
    eyebrow: 'Alerts',
    title: 'Email alerts',
    lede: 'A digest of what was published, filtered to what you asked for. No tracking pixels, no third parties, and no message you did not ask for.',
    emailLabel: 'Email address',
    frequencyLabel: 'How often',
    daily: 'Daily',
    weekly: 'Weekly',
    sectorsLabel: 'Sectors',
    sectorsHint: 'Leave everything unticked to hear about all of them.',
    typesLabel: 'Incident types',
    typesHint: 'Leave everything unticked to hear about all of them.',
    confirmedOnlyLabel: 'Only records confirmed by an official source',
    confirmedOnlyHint:
      'Most records here are unverified claims. Tick this to be told only once an organisation or an authority has confirmed one.',
    submit: 'Send me the confirmation link',
    privacyHeading: 'What happens to your address',
    privacyBody:
      'It is stored to send you these digests and nothing else. No name, no IP address, no tracking. Nothing is sent until you follow the link we mail you, an unconfirmed address is deleted after fourteen days, and every message carries a one-click unsubscribe.',
    pendingTitle: 'Check your inbox',
    pendingBody:
      'If that address can receive mail from us, a confirmation link is on its way. Nothing is sent until you follow it. We do not say whether the address was already subscribed — that would let anyone test addresses against this form.',
    errorGeneric: 'That did not work. Check the address and try again.',
    errorEmail: 'Enter a valid email address.',
    errorMailer:
      'The confirmation could not be sent because no mail provider is configured on this deployment. Nothing was saved against your address.',
    confirmTitle: 'Subscription confirmed',
    confirmBody: 'You will receive the next digest. You can stop at any time with the link below.',
    confirmInvalidTitle: 'That link is no longer valid',
    confirmInvalidBody:
      'Confirmation links can only be used once. Subscribe again to get a fresh one.',
    unsubscribeTitle: 'Unsubscribed',
    unsubscribeBody: 'No further digest will be sent to that address.',
    unsubscribeInvalidTitle: 'That link is not valid',
    unsubscribeInvalidBody:
      'Use the unsubscribe link from one of the digests you received, or write to us.',
    unsubscribeNow: 'Unsubscribe',
    keepThisLink: 'Keep this link if you want to unsubscribe later',
    backToSubscribe: 'Back to the alerts page',
    digestSubject: (count: number) =>
      `${count} new ${count === 1 ? 'record' : 'records'} on BelgianBreaches`,
    digestIntro: (count: number) =>
      `${count} new ${count === 1 ? 'record' : 'records'} matching your alert. Each line shows its verification status — a claim is not a confirmed attack.`,
    digestCaveat:
      'Records marked Claimed come from a criminal group and have not been independently confirmed.',
    unsubscribeLine: 'Unsubscribe',
    notConfiguredNotice:
      'Email delivery is not configured on this deployment, so the form is disabled. The subscription mechanism itself is complete — only the provider credential is missing.',
  },

  methodology: {
    metaTitle: 'Methodology',
    metaDescription:
      'How BelgianBreaches collects, scores, deduplicates and verifies information, and how corrections are handled.',
    eyebrow: 'Transparency',
    title: 'Methodology',
    lede: 'How information reaches this platform, how it is qualified, and what the platform deliberately does not do.',

    whereFrom: 'Where the information comes from',
    whereFromP1:
      'BelgianBreaches collects from public feeds only. Four families of source are used in this version: the official news feed of the Centre for Cybersecurity Belgium, its technical advisories feed, the Safeonweb public awareness feed, and an aggregator of ransomware leak-site claims. Specialised and general press feeds can be added at any time from the administration. The full live list is on the',
    sourcesPage: 'sources page',
    whereFromP2:
      'No artificial intelligence is involved. Collection, filtering, scoring and duplicate detection are deterministic rule engines: the same input always produces the same output, and every decision can be explained.',

    verificationHeading: 'Verification status',
    verificationP1:
      'The distinction between a claim and a confirmed incident is the backbone of this platform. A ransomware group publishing a victim name is a claim, not evidence. Every record carries one of five states:',
    verificationP2:
      'An entry originating from a criminal leak site is stored as Claimed and can never be promoted to Confirmed automatically. Only an editor, on the basis of a statement from the organisation, an authority or another official source, can change that state.',

    confidenceHeading: 'Claim confidence',
    confidenceP1:
      'Verification status says what kind of statement a record rests on. It does not say how well a claim holds up, and most claims sit at Claimed for a long time — sometimes forever, because organisations are not obliged to comment. A second, independent axis rates that: claim confidence.',
    confidenceP2:
      'Aggregators commonly label a claim “credible” without saying what made it credible. That asks the reader to trust an editor’s instinct. Here the editor instead ticks the facts they observed, each fact carries a fixed published weight, and the level is computed from the total. The same grid is printed on every incident page, so a rating can be checked — and contested by the organisation named.',
    confidenceThresholds: (high: number, medium: number) =>
      `Supporting weights minus undermining weights give a net score. From +${high} the claim is rated high confidence, from +${medium} medium, and at or below zero low.`,
    confidenceP3:
      'Two properties of this scale matter more than the numbers. An incident where no signal has been recorded is not assessed, which is not the same as low confidence: the platform ingests leak-site listings automatically, and rating an unreviewed listing would be a verdict nobody reached. And a high-confidence claim is still a claim — only the organisation, an authority or another official source moves a record to Confirmed.',

    rawClaimsHeading: 'Publishing unreviewed claims',
    rawClaimsP1:
      'Claims that no editor has reviewed are published as a separate stream rather than mixed into the incident database. They keep their own vocabulary, their own warning, and they carry no verification status because none has been established.',
    rawClaimsP2:
      'That stream asks search engines not to index it. The reasoning is asymmetric: an organisation wrongly named in an unreviewed claim carries the cost of that mistake for years in search results, while a reader who wants the stream can always reach it from here. Publication is the transparent choice; indexation would be a careless one.',

    scoringHeading: 'Belgium relevance scoring',
    scoringP1:
      'Sources that do not state a country are graded by a transparent rules engine. Each rule that fires adds or removes points, and the breakdown is visible to editors on every item:',
    scoreCountryCode: 'country code explicitly BE',
    scoreBelgianDomain: 'Belgian domain (.be, .brussels, .vlaanderen)',
    scoreCityInTitle: 'Belgian city or region in the title',
    scoreCountryInTitle: 'country name in the title',
    scoreKnownOrganisation: 'known Belgian organisation',
    scoreCountryInBody: 'country name in the body',
    scoreForeignContext: 'clearly foreign context',
    scoringP2:
      'A high score makes an item a candidate. It is not an incident until an editor reviews it, writes a summary and publishes it.',

    dedupeHeading: 'Duplicate handling',
    dedupeP1:
      'The same event is usually reported by several outlets. Five levels of deduplication are applied: identical source identifier, identical canonical URL, identical normalised-title hash, same subject within a three-day window, and headline similarity. The first three discard the copy automatically; the last two only raise a flag, and merging is always a human decision.',

    limitsHeading: 'Limits',
    limit1: 'Coverage depends on what the configured sources publish. Absence is not evidence.',
    limit2:
      'A claim may be false, exaggerated, or refer to a supplier rather than the named organisation.',
    limit3: 'Sector, city and province are editorial attributions and may be approximate.',
    limit4: 'The map uses a schematic outline, not a survey-grade basemap.',
    limit5: 'Dates come from the source and may reflect publication rather than the attack itself.',

    notDoHeading: 'What this platform does not do',
    notDo1: 'It does not host or mirror stolen data, dumps, credentials or exfiltrated files.',
    notDo2: 'It does not publish leak-site addresses or links facilitating access to stolen data.',
    notDo3: 'It does not display personal data taken from a breach.',
    notDo4: 'It does not automatically download files from criminal infrastructure.',

    correctionsHeading: 'Corrections',
    correctionsP1:
      'Corrections are welcome from anyone, and in particular from the organisations concerned. A reported error is reviewed by a human editor, and the record is updated, marked as disputed or removed as warranted. Use the',
    reportErrorLink: 'report an error',
    correctionsP2: 'form.',

    pipeline: 'Pipeline',
    pipelineSteps: [
      'External sources',
      'Connectors',
      'Normalisation',
      'Deterministic filtering',
      'Duplicate detection',
      'Raw inbox',
      'Editor review',
      'Incident',
      'Publication',
    ],
    reportErrorAside: 'Report an error',
    reportErrorAsideBody:
      'Spotted an inaccuracy, or want to contest an entry about your organisation?',
    openTheForm: 'Open the form',
  },

  notFound: {
    title: 'Page not found',
    description: 'This address does not match any record on the platform.',
    backHome: 'Back to the homepage',
  },
};

/**
 * Structural type for the other locales. Derived without `as const` on purpose:
 * the translations need `string`, not the English literal, and annotating
 * `fr`/`nl` with this makes a missing or misspelt key a compile error.
 */
export type Dictionary = typeof en;
