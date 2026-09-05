import type { Locale } from '@/i18n/config';

/**
 * What to actually do after a breach, in Belgium.
 *
 * Every number and address below was read off the official source rather than
 * recalled, on 2026-09-05, and each entry records where. That verification date
 * is printed on the page: an emergency number that has silently changed is
 * worse than no number, and a reader deserves to know how old the information
 * they are about to dial is.
 *
 * Sources consulted:
 *   Fraud Stop / Card Stop  safeonweb.be/fr/victime-darnaque, fraud.safeonweb.be
 *   Docstop                 docstop.be (redirects to checkdoc.be)
 *   Police on Web           my.police.be
 *   APD / GBA               autoriteprotectiondonnees.be/citoyen/agir/introduire-une-plainte
 *   Compromised data check  safeonweb.be/fr/mes-donnees-ont-ete-volees
 *
 * Deliberately absent: `suspicious@safeonweb.be`. It is widely repeated online
 * and may well still work, but it is not on the CCB's current pages, and this
 * file does not publish a channel it could not confirm.
 */

export const VERIFIED_ON = '2026-09-05';

export type Translated = { en: string; fr: string; nl: string };

export interface ResponseAction {
  label: Translated;
  /** A phone number or short identifier shown in monospace. */
  value?: string;
  href?: string;
  note?: Translated;
}

export interface ResponseStep {
  id: string;
  /** Steps that stop money or identity fraud, shown first and marked. */
  urgent: boolean;
  title: Translated;
  body: Translated;
  actions: ResponseAction[];
}

export function translated(value: Translated, locale: Locale): string {
  return value[locale];
}

export const RESPONSE_STEPS: ResponseStep[] = [
  {
    id: 'money',
    urgent: true,
    title: {
      en: 'Stop the money first',
      fr: "Bloquez l'argent d'abord",
      nl: 'Zet eerst het geld stil',
    },
    body: {
      en: 'One number covers both blocking a lost or stolen card and reporting fraud on your accounts. It runs day and night. Call it before anything else on this page — every other step can wait an hour, this one cannot.',
      fr: "Un seul numéro couvre à la fois le blocage d'une carte perdue ou volée et le signalement d'une fraude sur vos comptes. Il fonctionne jour et nuit. Appelez-le avant tout le reste de cette page : toutes les autres étapes peuvent attendre une heure, celle-ci non.",
      nl: 'Eén nummer dekt zowel het blokkeren van een verloren of gestolen kaart als het melden van fraude op uw rekeningen. Het is dag en nacht bereikbaar. Bel het vóór al de rest op deze pagina: elke andere stap kan een uur wachten, deze niet.',
    },
    actions: [
      {
        label: { en: 'Fraud Stop / Card Stop', fr: 'Fraud Stop / Card Stop', nl: 'Fraud Stop / Card Stop' },
        value: '078 170 170',
        href: 'tel:+3278170170',
        note: {
          en: 'Choose “report fraud” to block your banking apps, or “report theft/loss” for a card. If you are transferred to your bank, stay on the line.',
          fr: "Choisissez « déclarer une fraude » pour bloquer vos applications bancaires, ou « déclarer un vol / une perte » pour une carte. Si l'on vous transfère vers votre banque, restez en ligne.",
          nl: 'Kies “fraude melden” om uw bankapps te blokkeren, of “diefstal/verlies melden” voor een kaart. Wordt u doorverbonden met uw bank, blijf dan aan de lijn.',
        },
      },
      {
        label: {
          en: 'Dispute Visa or Mastercard charges',
          fr: 'Contester des paiements Visa ou Mastercard',
          nl: 'Visa- of Mastercard-betalingen betwisten',
        },
        href: 'https://www.macarte.be',
        value: 'macarte.be',
      },
    ],
  },
  {
    id: 'documents',
    urgent: true,
    title: {
      en: 'Block your identity documents',
      fr: "Bloquez vos documents d'identité",
      nl: 'Blokkeer uw identiteitsdocumenten',
    },
    body: {
      en: 'Only if a Belgian identity card, passport or residence permit is itself lost or stolen — not because your card number appeared in a breach. Blocking prevents a document being used to open a subscription or order goods in your name. Free, around the clock.',
      fr: "Uniquement si une carte d'identité, un passeport ou un titre de séjour belge est lui-même perdu ou volé — pas parce que votre numéro est apparu dans une fuite. Le blocage empêche l'usage du document pour ouvrir un abonnement ou commander en votre nom. Gratuit, 24h/24.",
      nl: 'Alleen als een Belgische identiteitskaart, paspoort of verblijfstitel zelf verloren of gestolen is — niet omdat uw nummer in een lek opdook. Blokkeren voorkomt dat het document wordt gebruikt om een abonnement te openen of op uw naam te bestellen. Gratis, 24 uur per dag.',
    },
    actions: [
      {
        label: { en: 'Docstop', fr: 'Docstop', nl: 'Docstop' },
        value: '00800 2123 2123',
        href: 'tel:0080021232123',
        note: {
          en: 'Free. If the freephone number cannot be reached, dial +32 2 488 2123. Belgian documents only.',
          fr: "Gratuit. Si le numéro vert est inaccessible, formez le +32 2 488 2123. Documents belges uniquement.",
          nl: 'Gratis. Is het gratis nummer onbereikbaar, bel dan +32 2 488 2123. Enkel Belgische documenten.',
        },
      },
    ],
  },
  {
    id: 'accounts',
    urgent: false,
    title: {
      en: 'Change the passwords that were exposed',
      fr: 'Changez les mots de passe exposés',
      nl: 'Wijzig de blootgestelde wachtwoorden',
    },
    body: {
      en: 'Data already on the internet cannot be taken back; a reused password can be. Change it on the service concerned and everywhere else you used the same one, and switch on two-factor authentication wherever it is offered.',
      fr: "Des données déjà sur internet ne peuvent pas être reprises ; un mot de passe réutilisé, si. Changez-le sur le service concerné et partout où vous utilisiez le même, et activez l'authentification à deux facteurs partout où elle est proposée.",
      nl: 'Gegevens die al op internet staan, krijgt u niet terug; een hergebruikt wachtwoord wel. Wijzig het bij de betrokken dienst en overal waar u hetzelfde gebruikte, en zet tweefactorauthenticatie aan waar die wordt aangeboden.',
    },
    actions: [
      {
        label: {
          en: 'Check whether your address appears in a known breach',
          fr: 'Vérifier si votre adresse figure dans une fuite connue',
          nl: 'Nagaan of uw adres in een bekend lek voorkomt',
        },
        href: 'https://haveibeenpwned.com',
        value: 'haveibeenpwned.com',
        note: {
          en: 'Recommended by Safeonweb. It only knows about breaches that became public — a negative result is not a clean bill of health.',
          fr: "Recommandé par Safeonweb. Il ne connaît que les fuites devenues publiques : un résultat négatif n'est pas un certificat de bonne santé.",
          nl: 'Aanbevolen door Safeonweb. Het kent alleen lekken die openbaar werden: een negatief resultaat is geen vrijgeleide.',
        },
      },
    ],
  },
  {
    id: 'report',
    urgent: false,
    title: {
      en: 'Report it',
      fr: 'Signalez',
      nl: 'Meld het',
    },
    body: {
      en: 'Reporting a scam to the CCB helps cut off the infrastructure behind it. Filing with the police is a separate step and the one that matters if money was taken. Online declarations need a Belgian eID, cover non-urgent facts only, and are handled during office hours — if something is happening right now, call 101.',
      fr: "Signaler une arnaque au CCB aide à couper l'infrastructure derrière elle. Porter plainte à la police est une démarche distincte, et c'est celle qui compte si de l'argent a été pris. La déclaration en ligne exige une eID belge, ne couvre que les faits non urgents et est traitée aux heures de bureau : si quelque chose se produit en ce moment, appelez le 101.",
      nl: 'Een oplichting melden bij het CCB helpt de infrastructuur erachter af te snijden. Aangifte bij de politie is een aparte stap, en die telt als er geld is weggenomen. Een online aangifte vereist een Belgische eID, dekt enkel niet-dringende feiten en wordt tijdens de kantooruren behandeld: gebeurt er nu iets, bel dan 101.',
    },
    actions: [
      {
        label: {
          en: 'Report the scam to the CCB',
          fr: "Signaler l'arnaque au CCB",
          nl: 'De oplichting melden bij het CCB',
        },
        href: 'https://fraud.safeonweb.be',
        value: 'fraud.safeonweb.be',
      },
      {
        label: {
          en: 'File a police declaration online',
          fr: 'Faire une déclaration de police en ligne',
          nl: 'Online aangifte doen bij de politie',
        },
        href: 'https://my.police.be',
        value: 'my.police.be',
        note: {
          en: 'Police on Web has a dedicated phishing form. Emergencies: 101 for the police, 112 for medical help.',
          fr: 'Police on Web propose un formulaire dédié au phishing. Urgences : 101 pour la police, 112 pour les secours médicaux.',
          nl: 'Police on Web heeft een apart phishingformulier. Noodgevallen: 101 voor de politie, 112 voor medische hulp.',
        },
      },
    ],
  },
  {
    id: 'rights',
    urgent: false,
    title: {
      en: 'Use your rights against the organisation',
      fr: "Faites valoir vos droits auprès de l'organisation",
      nl: 'Doe uw rechten gelden tegenover de organisatie',
    },
    body: {
      en: 'Under the GDPR the organisation must tell you directly when a breach is likely to put you at high risk, and must answer an access request telling you what it holds about you. The Belgian supervisory authority offers three routes, and the complaint is the heaviest of them: an information request answers a question, a mediation request seeks a fix, and a complaint opens a procedure. Since 1 March 2026 the authority may in any case handle a complaint as mediation first where that seems useful.',
      fr: "Le RGPD oblige l'organisation à vous informer directement lorsqu'une fuite est susceptible de vous exposer à un risque élevé, et à répondre à une demande d'accès indiquant ce qu'elle détient sur vous. L'autorité belge propose trois voies, la plainte étant la plus lourde : une demande d'information répond à une question, une demande de médiation cherche une solution, une plainte ouvre une procédure. Depuis le 1er mars 2026, l'autorité peut de toute façon traiter d'abord une plainte comme une médiation lorsque cela paraît utile.",
      nl: 'De AVG verplicht de organisatie u rechtstreeks in te lichten wanneer een lek u waarschijnlijk aan een hoog risico blootstelt, en een inzageverzoek te beantwoorden met wat zij over u bijhoudt. De Belgische toezichthouder biedt drie wegen, waarvan de klacht de zwaarste is: een informatieverzoek beantwoordt een vraag, een bemiddelingsverzoek zoekt een oplossing, een klacht opent een procedure. Sinds 1 maart 2026 kan de toezichthouder een klacht hoe dan ook eerst als bemiddeling behandelen wanneer dat nuttig lijkt.',
    },
    actions: [
      {
        label: {
          en: 'Data Protection Authority (APD / GBA)',
          fr: 'Autorité de protection des données (APD)',
          nl: 'Gegevensbeschermingsautoriteit (GBA)',
        },
        href: 'https://www.autoriteprotectiondonnees.be/citoyen/agir/introduire-une-plainte',
        value: 'autoriteprotectiondonnees.be',
        note: {
          en: 'Dutch: gegevensbeschermingsautoriteit.be. Read their comparison of the three routes before choosing one.',
          fr: 'En néerlandais : gegevensbeschermingsautoriteit.be. Lisez leur comparaison des trois voies avant de choisir.',
          nl: 'Nederlandstalig: gegevensbeschermingsautoriteit.be. Lees hun vergelijking van de drie wegen voor u kiest.',
        },
      },
    ],
  },
  {
    id: 'support',
    urgent: false,
    title: {
      en: 'You are allowed to find this hard',
      fr: 'Vous avez le droit de mal le vivre',
      nl: 'U mag dit zwaar vinden',
    },
    body: {
      en: 'Fraud is run by organised criminals using manipulation techniques built to work. Shame is the most common reaction and the least deserved, and it is what stops people reporting in time. Talking to someone helps; professional support exists.',
      fr: "La fraude est le fait de criminels organisés qui emploient des techniques de manipulation conçues pour fonctionner. La honte est la réaction la plus fréquente et la moins méritée, et c'est elle qui empêche de signaler à temps. En parler aide ; un accompagnement professionnel existe.",
      nl: 'Fraude wordt gepleegd door georganiseerde criminelen met manipulatietechnieken die zijn gemaakt om te werken. Schaamte is de meest voorkomende reactie en de minst terechte, en ze is precies wat mensen tegenhoudt om tijdig te melden. Erover praten helpt; professionele ondersteuning bestaat.',
    },
    actions: [
      {
        label: {
          en: 'Victim support',
          fr: "Aide aux victimes",
          nl: 'Slachtofferhulp',
        },
        href: 'https://www.victimes.be',
        value: 'victimes.be',
        note: {
          en: 'Dutch: slachtofferzorg.be.',
          fr: 'En néerlandais : slachtofferzorg.be.',
          nl: 'Nederlandstalig: slachtofferzorg.be.',
        },
      },
    ],
  },
];
