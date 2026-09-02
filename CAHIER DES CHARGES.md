# CAHIER DES CHARGES
## BelgianBreaches — Plateforme belge de veille sur les cyberincidents
### Prototype V1 — Collecte automatisée sans intelligence artificielle

---

# 1. Présentation du projet

## 1.1 Nom de travail

**BelgianBreaches**

Nom susceptible d'être modifié ultérieurement.

## 1.2 Concept

BelgianBreaches est une plateforme indépendante de veille et de visualisation des cyberincidents concernant la Belgique.

Elle doit permettre de centraliser dans une interface unique :

- attaques ransomware ;
- fuites de données ;
- intrusions informatiques ;
- compromissions ;
- attaques DDoS ;
- campagnes de phishing importantes ;
- incidents de cybersécurité ;
- incidents touchant des administrations ;
- incidents touchant des entreprises ;
- incidents touchant les écoles, hôpitaux, associations et infrastructures belges ;
- revendications publiées par des groupes ransomware ;
- alertes et informations pertinentes provenant de sources officielles.

L'objectif n'est pas de republier des données volées.

La plateforme documente les incidents, leurs sources et leur statut de vérification.

---

# 2. Objectif de la V1

La première version doit être un **prototype fonctionnel complet**, et pas uniquement une maquette graphique.

Elle doit permettre :

1. de récupérer automatiquement plusieurs flux publics ;
2. de stocker les éléments récupérés ;
3. de détecter les informations potentiellement liées à la Belgique ;
4. de supprimer ou signaler les doublons ;
5. de présenter les nouveaux éléments dans une interface administrateur ;
6. de permettre une validation humaine ;
7. de transformer un élément collecté en fiche incident ;
8. de publier l'incident sur le site ;
9. d'associer plusieurs sources au même incident ;
10. d'afficher des statistiques calculées automatiquement ;
11. d'utiliser lorsque cela est possible une image, un logo, un favicon ou un visuel associé ;
12. de proposer une interface publique moderne et visuellement forte.

Aucune intelligence artificielle ne doit être nécessaire au fonctionnement de cette V1.

---

# 3. Principe éditorial fondamental

Il faut distinguer impérativement :

### REVENDIQUÉ

Un groupe criminel affirme avoir compromis une organisation.

Cela ne signifie pas que l'information est confirmée.

### RAPPORTÉ

Un média, chercheur ou société de cybersécurité rapporte l'incident.

### CONFIRMÉ

L'organisation concernée, une autorité ou une source officielle confirme l'incident.

### CONTESTÉ

La victime ou une source crédible conteste la revendication.

### RÉSOLU / CLOS

L'incident n'est plus considéré comme actif ou le suivi éditorial est clôturé.

Ces états doivent être visibles sur toutes les fiches incident.

Une revendication ransomware ne doit jamais être automatiquement présentée comme une cyberattaque confirmée.

---

# 4. Positionnement graphique

Le site doit évoquer :

- une plateforme de Cyber Threat Intelligence ;
- une newsroom spécialisée ;
- un centre opérationnel de cybersécurité ;
- une plateforme data professionnelle.

Il ne doit PAS ressembler à :

- un site de hacker cliché ;
- Matrix ;
- un terminal Linux géant ;
- un site rempli de vert fluorescent ;
- une interface gaming ;
- un template SaaS générique.

---

# 5. Direction artistique

## 5.1 Ambiance

Design :

- premium ;
- très moderne ;
- sombre ;
- éditorial ;
- data-driven ;
- dense mais lisible ;
- visuellement impactant ;
- professionnel.

Inspiration visuelle :

- dashboards SOC modernes ;
- Bloomberg ;
- interfaces de renseignement ;
- médias économiques premium ;
- cyber threat intelligence platforms.

## 5.2 Couleurs

Base :

- noir presque complet ;
- gris anthracite ;
- surfaces légèrement plus claires.

Accent principal :

- jaune inspiré de la Belgique.

Couleurs secondaires fonctionnelles :

- rouge : critique / attaque ;
- orange : avertissement ;
- bleu : information ;
- vert : confirmé / résolu ;
- violet possible pour certains éléments de renseignement.

Les couleurs doivent être utilisées avec modération.

## 5.3 Typographie

Utiliser une combinaison moderne :

- police très lisible pour les textes ;
- police plus distinctive pour titres, données et chiffres.

Exemples de direction :

- Geist ;
- Inter ;
- Space Grotesk.

## 5.4 Effets graphiques

Autoriser :

- grille très subtile ;
- halo discret ;
- noise/grain très léger ;
- cartes semi-transparentes ;
- bordures fines ;
- animations de données ;
- compteurs ;
- sparklines ;
- effets de survol ;
- transitions douces.

Éviter les animations décoratives excessives.

---

# 6. Stack technique recommandée

## Frontend

- Next.js ;
- App Router ;
- TypeScript strict ;
- React ;
- Tailwind CSS ;
- composants UI réutilisables ;
- Lucide Icons ou équivalent ;
- Recharts ou équivalent pour les graphiques.

## Backend

Utiliser les Route Handlers / Server Actions de Next.js lorsque pertinent.

Ne pas créer un deuxième backend sans nécessité.

## Base de données

PostgreSQL.

Supabase est recommandé pour le prototype afin de bénéficier de :

- PostgreSQL ;
- authentification ;
- stockage ;
- environnement hébergé ;
- possibilité de rester dans une offre gratuite au démarrage.

Utiliser un ORM ou query builder robuste.

Préférence :

- Drizzle ORM ;

ou

- Prisma si l'agent juge son utilisation plus pertinente.

## Authentification

Supabase Auth ou solution équivalente.

La V1 ne nécessite que :

- administrateur ;
- éventuellement éditeur.

Les visiteurs n'ont pas besoin de compte.

---

# 7. Architecture générale

```text
Sources externes
      |
      v
Connecteurs de collecte
      |
      v
Normalisation
      |
      v
Filtrage déterministe
      |
      v
Détection des doublons
      |
      v
RAW INBOX
      |
      v
Validation administrateur
      |
      +----------> rejet
      |
      v
Incident
      |
      v
Publication
      |
      v
Site public + statistiques + flux
```

---

# 8. Collecte automatique sans IA

Chaque source doit être implémentée sous forme de connecteur indépendant.

Interface conceptuelle :

```ts
interface FeedConnector {
  id: string;
  name: string;
  type: "rss" | "api" | "json" | "manual";

  testConnection(): Promise<ConnectionResult>;

  fetchItems(): Promise<RawFeedItem[]>;

  normalize(item: unknown): NormalizedFeedItem[];
}
```

Le système ne doit jamais dépendre d'un seul fournisseur.

Si un connecteur tombe en panne, les autres continuent de fonctionner.

---

# 9. Sources initiales

Prévoir des connecteurs pour :

## Source A — CCB News

Flux officiel du Centre for Cybersecurity Belgium.

Utilisation :

- nouvelles belges ;
- annonces ;
- rapports ;
- événements significatifs.

## Source B — CCB Advisories

Utilisation :

- avis techniques ;
- vulnérabilités ;
- alertes critiques.

Les advisories ne sont PAS automatiquement considérés comme des incidents belges.

Ils peuvent alimenter un flux séparé « Alertes ».

## Source C — Safeonweb

Utilisation :

- phishing ;
- fraude ;
- fuite de données ;
- alertes concernant la population belge.

## Source D — Ransomware.live

Utilisation :

- revendications de groupes ransomware ;
- victime ;
- groupe ;
- pays ;
- secteur ;
- date ;
- domaine ;
- métadonnées disponibles.

Ne récupérer automatiquement que les victimes dont le pays est la Belgique lorsque le fournisseur fournit cette information.

Une donnée provenant de cette source reçoit par défaut :

`verificationStatus = CLAIMED`

et jamais `CONFIRMED`.

Le connecteur doit être configurable par variable d'environnement et supporter la méthode d'authentification actuellement demandée par le fournisseur.

## Source E — Flux médias

Prévoir une architecture permettant d'ajouter facilement des RSS :

- presse belge francophone ;
- presse belge néerlandophone ;
- médias spécialisés IT ;
- médias cybersécurité ;
- agences de presse si un flux légal est disponible.

Ces sources doivent être définies dans la base ou dans un fichier de configuration et NON codées en dur dans la logique métier.

---

# 10. Filtrage Belgique sans IA

Pour les sources ne fournissant pas directement le pays, utiliser un moteur de règles.

Exemples de mots-clés :

```text
Belgique
Belgium
België
Belgian
belge
belgique
Bruxelles
Brussels
Brussel
Antwerpen
Anvers
Liège
Luik
Gent
Gand
Charleroi
Namur
Leuven
Mons
Hasselt
Brugge
Belgian government
commune
gemeente
CPAS
OCMW
```

Prévoir également :

- domaines `.be` ;
- villes ;
- provinces ;
- institutions ;
- noms d'organisations surveillées.

Le moteur doit supporter :

```ts
includeKeywords
excludeKeywords
countryCodes
domainPatterns
locationKeywords
organizationKeywords
```

Important :

Un résultat de ce filtrage est un **candidat**, pas un incident confirmé.

---

# 11. Boîte de réception RAW

Créer une interface :

`/admin/inbox`

Elle affiche tous les éléments automatiquement récupérés.

Chaque item affiche :

- titre ;
- source ;
- date ;
- texte extrait ;
- URL source ;
- image éventuelle ;
- domaine ;
- mots-clés ayant provoqué la sélection ;
- pays lorsque disponible ;
- score déterministe ;
- possible doublon ;
- date de collecte.

Actions :

- ouvrir ;
- ignorer ;
- supprimer ;
- marquer comme non pertinent ;
- transformer en incident ;
- fusionner avec incident existant.

Filtres :

- source ;
- date ;
- statut ;
- pays ;
- type ;
- « doublons possibles » ;
- « non traités ».

---

# 12. Score déterministe

Sans utiliser d'IA, attribuer un score de pertinence.

Exemple :

```text
+50 = pays explicitement BE
+30 = domaine .be
+25 = ville belge détectée
+20 = Belgique / Belgium / België dans le titre
+15 = organisation connue
+10 = Belgique présente dans le corps
-25 = contexte clairement étranger
```

Le calcul doit être transparent.

Afficher dans l'administration :

**Pertinence Belgique : 85/100**

avec le détail :

```text
+50 Country BE
+20 "Belgium" title
+15 organisation connue
```

---

# 13. Déduplication

La collecte automatisée ne doit pas créer des dizaines de copies d'un même événement.

Utiliser plusieurs niveaux.

### Niveau 1

`source + externalId`

### Niveau 2

URL canonique.

### Niveau 3

Hash du titre normalisé.

### Niveau 4

Même organisation + fenêtre temporelle proche.

### Niveau 5

Similarité de titres.

Un item suspect doit être marqué :

`possibleDuplicate = true`

La fusion finale est manuelle.

---

# 14. Modèle de données

## Source

```text
id
name
slug
type
baseUrl
feedUrl
enabled
pollInterval
language
country
logoUrl
trustLevel
createdAt
updatedAt
```

## IngestionRun

```text
id
sourceId
startedAt
completedAt
status
itemsFetched
itemsCreated
duplicates
errors
errorMessage
durationMs
```

## RawFeedItem

```text
id
sourceId
externalId
title
description
content
url
canonicalUrl
author
publishedAt
discoveredAt
imageUrl
domain
language
countryCode
rawPayload JSON
normalizedTitle
contentHash
belgiumScore
status
possibleDuplicate
duplicateOfId
createdAt
updatedAt
```

## Organization

```text
id
name
slug
legalName
website
domain
logoUrl
sector
country
city
province
latitude
longitude
description
createdAt
updatedAt
```

## ThreatActor

```text
id
name
slug
aliases
description
website
externalReferences
createdAt
updatedAt
```

## Incident

```text
id
slug
title
shortDescription
description
incidentType
verificationStatus
severity
organizationId
threatActorId
country
city
province
latitude
longitude
attackDate
discoveredDate
publishedAt
status
featured
heroImageUrl
dataClaimed
dataVolume
servicesImpacted
createdAt
updatedAt
```

## IncidentSource

```text
id
incidentId
rawFeedItemId
sourceId
url
title
publishedAt
sourceType
isPrimary
createdAt
```

## IncidentMedia

```text
id
incidentId
type
url
thumbnailUrl
caption
credit
sourceUrl
createdAt
```

## Tag

```text
id
name
slug
```

## IncidentTag

```text
incidentId
tagId
```

## AuditLog

```text
id
userId
action
entityType
entityId
before
after
createdAt
```

---

# 15. Types d'incidents

Créer un enum :

```text
RANSOMWARE
DATA_BREACH
INTRUSION
DDOS
PHISHING
MALWARE
SUPPLY_CHAIN
ACCOUNT_COMPROMISE
SERVICE_DISRUPTION
VULNERABILITY_EXPLOITATION
OTHER
```

---

# 16. Niveau de sévérité

```text
INFO
LOW
MEDIUM
HIGH
CRITICAL
UNKNOWN
```

Le niveau est choisi manuellement dans la V1.

---

# 17. Interface publique

Pages obligatoires :

```text
/
 /incidents
 /incidents/[slug]
 /organisations
 /organisations/[slug]
 /groups
 /groups/[slug]
 /statistics
 /map
 /alerts
 /sources
 /methodology
 /about
 /legal
```

---

# 18. Homepage

La homepage doit provoquer immédiatement un effet « plateforme cyber belge professionnelle ».

## Header

Logo :

**BelgianBreaches**

Navigation :

- Incidents
- Organisations
- Groupes
- Statistiques
- Carte
- Alertes
- Méthodologie

Bouton discret :

**Live feed**

## Hero

Titre :

**Belgium Cyber Threat Monitor**

Sous-titre :

**Cyberincidents, ransomware claims and data breaches affecting Belgian organisations.**

Ajouter :

- indicateur LIVE ;
- heure de dernière synchronisation ;
- nombre de sources actives.

## KPIs

Afficher par exemple :

```text
INCIDENTS 2026
124

RANSOMWARE
39

DATA BREACHES
27

ORGANISATIONS
103
```

Chaque KPI possède :

- valeur ;
- évolution ;
- mini sparkline éventuelle.

---

# 19. Flux « Latest incidents »

Afficher les incidents récents sous forme de cartes.

Exemple :

```text
02 SEP 2026                           RANSOMWARE

Organisation ABC
Bruxelles — Technologie

Claimed by Qilin

REVENDIQUÉ

3 sources
```

Afficher :

- logo organisation ;
- type ;
- statut ;
- groupe ;
- date ;
- secteur ;
- localisation ;
- nombre de sources.

---

# 20. « Threat Pulse »

Créer une section visuelle synthétique.

Exemple :

```text
THREAT PULSE — LAST 30 DAYS

Ransomware           14
Data breach            9
DDoS                   7
Intrusion              6
Phishing               5
```

Graphique propre et compact.

---

# 21. Groupes ransomware

Bloc :

**Most active threat actors targeting Belgium**

Afficher :

- nom ;
- nombre de victimes ;
- tendance ;
- dernière activité.

---

# 22. Timeline

Créer une timeline :

```text
TODAY

09:42
Company X
Ransomware claim

08:31
Safeonweb
New phishing campaign

YESTERDAY

22:16
Municipality Y
Service disruption
```

---

# 23. Carte de Belgique

Page `/map`.

Afficher les incidents géolocalisés.

Fonctionnalités :

- points ;
- clustering ;
- taille/couleur selon type ou sévérité ;
- panneau latéral au clic ;
- filtres temporels ;
- filtres incident ;
- filtres secteur.

Si aucun fournisseur cartographique n'est configuré, prévoir un fallback visuel propre plutôt que casser l'interface.

---

# 24. Page Incident

La fiche incident est la page la plus importante.

Structure :

## Hero

Logo / image.

Titre.

Organisation.

Statut :

**CONFIRMÉ**

ou

**REVENDIQUÉ**

Date.

Localisation.

Secteur.

## Résumé

Description courte rédigée manuellement.

## Informations

```text
Incident          Ransomware
Threat actor      Qilin
Organisation      Example SA
Sector            Healthcare
Location          Brussels
Attack date       31/08/2026
Discovered        01/09/2026
Status            Claimed
Severity          High
```

## Timeline

Chronologie des informations.

## Sources

Chaque source doit afficher :

- nom ;
- date ;
- titre ;
- lien ;
- niveau de confiance.

## Disclaimer

Pour les revendications :

**This incident is currently based on a ransomware-group claim and has not been independently confirmed.**

---

# 25. Médias et images

Le système doit tenter de récupérer les métadonnées OpenGraph des pages publiques.

Extraire :

```text
og:title
og:description
og:image
site_name
favicon
```

Stocker l'URL de l'image et son origine.

Ne pas télécharger automatiquement du contenu volé.

Ne pas collecter de captures provenant directement de leak sites criminels dans la V1.

Priorité médias :

1. image fournie légalement par la source ;
2. OpenGraph ;
3. logo de l'organisation ;
4. favicon ;
5. visuel fallback généré par CSS.

Le fallback doit être esthétique :

```text
[ACME]
DATA BREACH
BRUSSELS
02 SEP 2026
```

avec motif cyber abstrait.

---

# 26. Interface organisations

Page :

`/organisations/[slug]`

Afficher :

- logo ;
- entreprise ;
- secteur ;
- localisation ;
- domaine ;
- historique incidents ;
- nombre d'incidents ;
- dernières sources.

Ne jamais présenter une organisation comme « compromise » uniquement parce qu'elle apparaît dans un article général.

---

# 27. Interface groupes

Page :

`/groups/[slug]`

Afficher uniquement des informations de Threat Intelligence publiques et utiles :

- nom ;
- aliases ;
- nombre de revendications concernant la Belgique ;
- première apparition dans la base ;
- dernière activité ;
- secteurs ciblés ;
- incidents liés.

Ne pas fournir de lien direct facilitant l'accès à des données volées.

---

# 28. Page statistiques

Créer des visualisations :

### Incidents mensuels

Bar chart.

### Répartition par type

Donut.

### Secteurs

Horizontal bar chart.

### Provinces

Bar chart / carte.

### Groupes ransomware

Classement.

### Statut de vérification

```text
Confirmed
Claimed
Reported
Disputed
```

### Périodes

- 7 jours ;
- 30 jours ;
- 90 jours ;
- année ;
- personnalisé.

---

# 29. Recherche

Créer une recherche globale.

Elle doit rechercher dans :

- incidents ;
- organisations ;
- groupes ;
- villes ;
- secteurs ;
- tags.

Ajouter raccourci :

`Ctrl/Cmd + K`

Interface type command palette.

---

# 30. Filtres

Sur `/incidents` :

```text
Date
Type
Status
Severity
Threat actor
Sector
Province
Organisation
Source
```

Synchroniser les filtres avec l'URL.

Exemple conceptuel :

```text
/incidents?type=ransomware&status=claimed&period=30d
```

---

# 31. Administration

Pages :

```text
/admin
/admin/inbox
/admin/incidents
/admin/incidents/new
/admin/incidents/[id]
/admin/organisations
/admin/groups
/admin/sources
/admin/ingestion
/admin/settings
/admin/audit
```

---

# 32. Dashboard administration

Afficher :

```text
Items waiting review       17
Feeds OK                     6
Feed errors                  1
Published today              3
Possible duplicates          4
```

Afficher aussi :

**Recent ingestion runs**

```text
Safeonweb
124 items
OK
32 sec ago

Ransomware source
4 new
OK
8 min ago
```

---

# 33. Gestion des sources

Page `/admin/sources`.

Pouvoir :

- activer ;
- désactiver ;
- tester ;
- lancer une synchronisation ;
- modifier fréquence ;
- modifier URL ;
- ajouter un RSS ;
- voir dernière synchronisation ;
- voir erreurs ;
- voir nombre d'items.

---

# 34. Ajout d'une source

Créer formulaire :

```text
Name
Type
Feed URL
Language
Country
Trust level
Polling interval
Enable/disable
```

Bouton :

**Test connection**

Retour :

```text
Connection successful
Feed detected: RSS 2.0
17 items available
Latest: 02 Sep 2026 18:42
```

---

# 35. Collecte programmée

Créer une route serveur sécurisée de synchronisation.

Exemple conceptuel :

```text
POST /api/cron/ingest
```

Elle doit être protégée par un secret.

Prévoir :

- exécution manuelle ;
- cron ;
- GitHub Actions ;
- Vercel Cron ;
- ou scheduler externe.

Le projet ne doit dépendre exclusivement d'aucun scheduler.

Intervalle recommandé prototype :

30 minutes.

---

# 36. Gestion des erreurs

Si une source échoue :

- enregistrer l'erreur ;
- enregistrer le code HTTP ;
- enregistrer l'heure ;
- ne pas arrêter les autres sources ;
- afficher une alerte dans l'administration.

Après plusieurs erreurs consécutives :

```text
SOURCE DEGRADED
```

---

# 37. Cache

Les pages publiques de statistiques doivent utiliser du cache.

La collecte ne doit jamais être déclenchée lorsqu'un visiteur ouvre une page.

---

# 38. Performance

Objectifs :

- interface initiale rapide ;
- lazy loading des graphiques lourds ;
- images optimisées ;
- Server Components lorsque pertinent ;
- JavaScript client limité ;
- pagination côté serveur.

---

# 39. SEO

Chaque incident possède :

- title ;
- meta description ;
- canonical ;
- OpenGraph ;
- Twitter card ;
- Schema.org Article si pertinent.

Créer :

- sitemap ;
- robots ;
- RSS public des incidents publiés.

---

# 40. Responsive

Le site doit être parfaitement utilisable :

- desktop ;
- laptop ;
- tablette ;
- mobile.

La version mobile ne doit pas être une simple réduction du dashboard desktop.

---

# 41. Accessibilité

Minimum :

- contrastes WCAG ;
- navigation clavier ;
- focus visible ;
- aria labels ;
- tableaux utilisables ;
- graphiques accompagnés de valeurs textuelles.

---

# 42. Sécurité

Obligatoire :

- validation serveur ;
- Zod ou équivalent ;
- protection administration ;
- variables d'environnement ;
- aucun token envoyé au navigateur ;
- rate limiting sur endpoints sensibles ;
- sanitation HTML ;
- prévention XSS ;
- vérification des URL ;
- timeout réseau ;
- taille maximale des réponses ;
- contrôle des redirections.

---

# 43. Sécurité particulière des collecteurs

Un feed externe est une entrée NON FIABLE.

Donc :

- jamais exécuter de JavaScript ;
- jamais interpréter du HTML arbitraire ;
- supprimer les scripts ;
- nettoyer les descriptions ;
- bloquer `file://` ;
- bloquer localhost ;
- bloquer plages privées ;
- protection SSRF ;
- limiter les téléchargements ;
- timeout.

---

# 44. Politique de contenu

BelgianBreaches doit publier des informations sur des incidents.

La V1 ne doit pas :

- héberger de dumps ;
- héberger de mots de passe ;
- afficher de données personnelles volées ;
- héberger des fichiers exfiltrés ;
- fournir de fichiers ransomware ;
- télécharger automatiquement du malware ;
- réhéberger des leak sites.

---

# 45. Disclaimer

Créer une page méthodologie expliquant :

- les sources ;
- la différence revendiqué / confirmé ;
- les limites ;
- le traitement éditorial ;
- le processus de correction.

Créer également :

**Report an error**

avec formulaire.

---

# 46. Internationalisation

Architecture compatible :

```text
FR
NL
EN
```

La V1 peut être principalement en anglais ou français.

Ne pas intégrer de traduction automatique par IA.

Préparer simplement le code pour une future internationalisation.

---

# 47. Fixtures et mode démo

Le prototype doit rester entièrement démontrable même si les sources externes sont temporairement indisponibles.

Créer :

```text
/data/fixtures/
```

avec au moins :

- 15 incidents fictifs ;
- 10 organisations fictives ;
- 5 groupes ;
- 20 raw feed items ;
- plusieurs statuts ;
- plusieurs secteurs ;
- plusieurs villes belges.

Les données fictives doivent être clairement identifiées dans le code comme fixtures de démonstration.

---

# 48. Seed database

Créer une commande :

```bash
npm run db:seed
```

Elle doit créer les données de démonstration.

---

# 49. Scripts

Prévoir :

```text
npm run dev
npm run build
npm run lint
npm run typecheck
npm run test
npm run db:seed
npm run ingest
npm run ingest:test
```

---

# 50. Tests

Minimum :

## Unitaires

- normalisation RSS ;
- score Belgique ;
- canonicalisation URL ;
- hashing ;
- duplicate detection ;
- source normalization.

## Intégration

- ingestion feed ;
- création RawFeedItem ;
- validation ;
- publication.

## Smoke tests

- homepage ;
- incidents ;
- incident detail ;
- admin login ;
- inbox.

---

# 51. Observabilité

Logs structurés.

Exemple :

```json
{
  "event": "feed_ingestion",
  "source": "safeonweb",
  "duration": 1820,
  "fetched": 12,
  "created": 3,
  "duplicates": 9
}
```

---

# 52. Structure de projet souhaitée

```text
src/
 ├─ app/
 │   ├─ (public)/
 │   ├─ admin/
 │   └─ api/
 │
 ├─ components/
 │   ├─ ui/
 │   ├─ incidents/
 │   ├─ charts/
 │   ├─ map/
 │   └─ admin/
 │
 ├─ lib/
 │   ├─ db/
 │   ├─ feeds/
 │   │   ├─ connectors/
 │   │   ├─ normalize/
 │   │   ├─ filters/
 │   │   ├─ dedupe/
 │   │   └─ scoring/
 │   ├─ security/
 │   ├─ media/
 │   └─ utils/
 │
 ├─ config/
 │   ├─ sources.ts
 │   └─ belgium-keywords.ts
 │
 └─ types/

tests/

scripts/

public/

docs/
```

---

# 53. Composants principaux

Créer notamment :

```text
IncidentCard
IncidentStatus
SeverityBadge
ThreatActorBadge
OrganizationLogo
SourceBadge
LiveIndicator
KpiCard
ThreatPulse
IncidentTimeline
FeedHealth
SourceCard
IncidentTable
FilterBar
SearchCommand
BelgiumMap
RawFeedCard
DuplicateWarning
MediaPreview
EmptyState
ErrorState
LoadingSkeleton
```

---

# 54. Variables d'environnement

Créer `.env.example`.

Exemples :

```text
DATABASE_URL=
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

CRON_SECRET=

RANSOMWARE_API_URL=
RANSOMWARE_API_TOKEN=

SAFEONWEB_RSS_URL=
CCB_NEWS_RSS_URL=
CCB_ADVISORIES_RSS_URL=
```

Ne jamais committer de secret.

---

# 55. README

Créer un README extrêmement clair contenant :

1. présentation ;
2. screenshots éventuels ;
3. architecture ;
4. installation ;
5. configuration ;
6. base de données ;
7. lancement ;
8. seed ;
9. ingestion ;
10. ajout d'une source ;
11. cron ;
12. déploiement ;
13. sécurité ;
14. limitations ;
15. roadmap.

---

# 56. Roadmap ultérieure

Ne PAS implémenter maintenant mais préparer l'architecture pour :

### V1.1

- notifications email ;
- Telegram ;
- Discord ;
- webhook.

### V1.2

- comptes utilisateurs ;
- watchlists ;
- entreprises suivies.

### V1.3

- API publique.

### V2

IA pour :

- classification ;
- extraction d'entités ;
- résumé ;
- corrélation ;
- détection améliorée des doublons ;
- traduction.

### V3

- Threat Intelligence enrichie ;
- rapports automatisés ;
- API entreprise ;
- scoring ;
- notifications personnalisées.

---

# 57. Critères d'acceptation V1

La V1 est considérée fonctionnelle lorsque :

- le projet s'installe ;
- le projet compile sans erreur ;
- la base peut être créée ;
- le seed fonctionne ;
- la homepage est terminée ;
- le site est responsive ;
- au moins trois connecteurs sont implémentés ;
- un RSS réel peut être importé ;
- un connecteur API est prévu ;
- les items sont stockés ;
- le scoring Belgique fonctionne ;
- les doublons simples sont détectés ;
- `/admin/inbox` fonctionne ;
- un item peut être transformé en incident ;
- un incident peut être publié ;
- la fiche incident est visible ;
- les statistiques utilisent les vraies données de la DB ;
- les sources sont affichées ;
- les images OpenGraph sont supportées ;
- la gestion d'erreur des feeds existe ;
- les tests essentiels passent ;
- `npm run build` termine sans erreur.

---

# 58. Principe de développement

Ne pas développer tout dans un fichier.

Ne pas créer de composants monolithiques.

Ne pas utiliser de données hardcodées dans les composants.

Ne pas masquer les erreurs TypeScript.

Ne pas utiliser `any` sauf justification exceptionnelle.

Ne pas laisser de TODO essentiels.

Ne pas construire seulement une belle homepage.

Le résultat demandé est un **prototype de produit cohérent de bout en bout**.

---

# 59. Priorité de développement

Ordre conseillé :

### Phase 1
Architecture + design system.

### Phase 2
Database + fixtures.

### Phase 3
Homepage + pages publiques.

### Phase 4
Admin.

### Phase 5
Feed engine.

### Phase 6
RSS connectors.

### Phase 7
Ransomware connector.

### Phase 8
Scoring + deduplication.

### Phase 9
Media/OpenGraph.

### Phase 10
Statistics.

### Phase 11
Tests.

### Phase 12
Polish + documentation.

---

# 60. Vision finale de la V1

Lorsque l'utilisateur arrive sur BelgianBreaches, il doit immédiatement comprendre :

**« Voilà ce qui se passe actuellement en matière de cyberattaques en Belgique. »**

L'expérience doit combiner :

**actualité + base de données + cyber threat intelligence + visualisation.**

Le résultat doit être suffisamment qualitatif pour pouvoir servir :

- de prototype public ;
- de portfolio ;
- de démonstrateur ;
- de base pour un véritable produit commercial.