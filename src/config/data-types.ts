/**
 * Controlled vocabulary of compromised data categories (§ "Données compromises").
 *
 * This is the responsible way to describe a leak: it names the *kind* of data
 * exposed, never a value. Nothing here can identify anyone — that is the whole
 * point, and it is what lets the platform inform the public without becoming a
 * republication of the breach.
 *
 * Labels are carried in the three working languages from the start, because the
 * i18n layer will consume this table rather than a hardcoded English string.
 *
 * `special` marks the categories the GDPR treats as special (Article 9) or
 * otherwise high-risk (Article 4 §13 financial, national identifiers). Those
 * drive the "sensitive data exposed" signal on an incident.
 */

export type DataTypeCategory =
  | 'IDENTITY'
  | 'CONTACT'
  | 'CREDENTIALS'
  | 'FINANCIAL'
  | 'OFFICIAL_ID'
  | 'HEALTH'
  | 'PROFESSIONAL'
  | 'BEHAVIOURAL'
  | 'TECHNICAL';

export interface DataTypeDefinition {
  slug: string;
  category: DataTypeCategory;
  labelEn: string;
  labelFr: string;
  labelNl: string;
  /** GDPR special category or otherwise high-risk. */
  special: boolean;
}

export const DATA_TYPE_CATEGORY_LABELS: Record<DataTypeCategory, string> = {
  IDENTITY: 'Identity',
  CONTACT: 'Contact details',
  CREDENTIALS: 'Credentials',
  FINANCIAL: 'Financial',
  OFFICIAL_ID: 'Official identifiers',
  HEALTH: 'Health',
  PROFESSIONAL: 'Professional',
  BEHAVIOURAL: 'Behavioural',
  TECHNICAL: 'Technical',
};

export const DATA_TYPES: DataTypeDefinition[] = [
  /* --- Identity --------------------------------------------------------- */
  { slug: 'full-name', category: 'IDENTITY', labelEn: 'Full name', labelFr: 'Nom et prénom', labelNl: 'Naam en voornaam', special: false },
  { slug: 'date-of-birth', category: 'IDENTITY', labelEn: 'Date of birth', labelFr: 'Date de naissance', labelNl: 'Geboortedatum', special: false },
  { slug: 'gender', category: 'IDENTITY', labelEn: 'Gender', labelFr: 'Genre', labelNl: 'Geslacht', special: false },
  { slug: 'nationality', category: 'IDENTITY', labelEn: 'Nationality', labelFr: 'Nationalité', labelNl: 'Nationaliteit', special: false },
  { slug: 'photo', category: 'IDENTITY', labelEn: 'Photograph', labelFr: 'Photographie', labelNl: 'Foto', special: false },

  /* --- Contact ---------------------------------------------------------- */
  { slug: 'email-address', category: 'CONTACT', labelEn: 'Email address', labelFr: 'Adresse e-mail', labelNl: 'E-mailadres', special: false },
  { slug: 'professional-email', category: 'CONTACT', labelEn: 'Work email address', labelFr: 'Adresse e-mail professionnelle', labelNl: 'Professioneel e-mailadres', special: false },
  { slug: 'postal-address', category: 'CONTACT', labelEn: 'Postal address', labelFr: 'Adresse postale', labelNl: 'Postadres', special: false },
  { slug: 'phone-number', category: 'CONTACT', labelEn: 'Phone number', labelFr: 'Numéro de téléphone', labelNl: 'Telefoonnummer', special: false },
  { slug: 'mobile-number', category: 'CONTACT', labelEn: 'Mobile number', labelFr: 'Numéro de mobile', labelNl: 'Gsm-nummer', special: false },

  /* --- Credentials ------------------------------------------------------ */
  { slug: 'password-plaintext', category: 'CREDENTIALS', labelEn: 'Password (plaintext)', labelFr: 'Mot de passe en clair', labelNl: 'Wachtwoord in klare tekst', special: true },
  { slug: 'password-hashed', category: 'CREDENTIALS', labelEn: 'Password (hashed)', labelFr: 'Mot de passe haché', labelNl: 'Gehasht wachtwoord', special: false },
  { slug: 'username', category: 'CREDENTIALS', labelEn: 'Username', labelFr: 'Identifiant', labelNl: 'Gebruikersnaam', special: false },
  { slug: 'session-token', category: 'CREDENTIALS', labelEn: 'Session token or cookie', labelFr: 'Jeton de session ou cookie', labelNl: 'Sessietoken of cookie', special: true },
  { slug: 'api-key', category: 'CREDENTIALS', labelEn: 'API key or secret', labelFr: 'Clé API ou secret', labelNl: 'API-sleutel of geheim', special: true },
  { slug: 'security-question', category: 'CREDENTIALS', labelEn: 'Security question and answer', labelFr: 'Question secrète et réponse', labelNl: 'Geheime vraag en antwoord', special: true },

  /* --- Financial -------------------------------------------------------- */
  { slug: 'iban', category: 'FINANCIAL', labelEn: 'Bank account number (IBAN)', labelFr: 'Numéro de compte bancaire (IBAN)', labelNl: 'Bankrekeningnummer (IBAN)', special: true },
  { slug: 'payment-card', category: 'FINANCIAL', labelEn: 'Payment card data', labelFr: 'Données de carte bancaire', labelNl: 'Betaalkaartgegevens', special: true },
  { slug: 'transaction-history', category: 'FINANCIAL', labelEn: 'Transaction history', labelFr: 'Historique de transactions', labelNl: 'Transactiegeschiedenis', special: true },
  { slug: 'salary-data', category: 'FINANCIAL', labelEn: 'Salary or payroll data', labelFr: 'Données salariales', labelNl: 'Loongegevens', special: true },
  { slug: 'invoice-data', category: 'FINANCIAL', labelEn: 'Invoices and amounts', labelFr: 'Factures et montants', labelNl: 'Facturen en bedragen', special: false },

  /* --- Official identifiers -------------------------------------------- */
  { slug: 'national-register-number', category: 'OFFICIAL_ID', labelEn: 'National register number', labelFr: 'Numéro de registre national', labelNl: 'Rijksregisternummer', special: true },
  { slug: 'identity-card', category: 'OFFICIAL_ID', labelEn: 'Identity card data', labelFr: "Données de carte d'identité", labelNl: 'Identiteitskaartgegevens', special: true },
  { slug: 'passport', category: 'OFFICIAL_ID', labelEn: 'Passport data', labelFr: 'Données de passeport', labelNl: 'Paspoortgegevens', special: true },
  { slug: 'driving-licence', category: 'OFFICIAL_ID', labelEn: 'Driving licence', labelFr: 'Permis de conduire', labelNl: 'Rijbewijs', special: true },
  { slug: 'social-security', category: 'OFFICIAL_ID', labelEn: 'Social security data', labelFr: 'Données de sécurité sociale', labelNl: 'Socialezekerheidsgegevens', special: true },
  { slug: 'company-number', category: 'OFFICIAL_ID', labelEn: 'Company number (BCE/KBO)', labelFr: "Numéro d'entreprise (BCE)", labelNl: 'Ondernemingsnummer (KBO)', special: false },

  /* --- Health ----------------------------------------------------------- */
  { slug: 'medical-record', category: 'HEALTH', labelEn: 'Medical record', labelFr: 'Dossier médical', labelNl: 'Medisch dossier', special: true },
  { slug: 'diagnosis', category: 'HEALTH', labelEn: 'Diagnosis or treatment', labelFr: 'Diagnostic ou traitement', labelNl: 'Diagnose of behandeling', special: true },
  { slug: 'insurance-data', category: 'HEALTH', labelEn: 'Health insurance data', labelFr: "Données d'assurance santé", labelNl: 'Ziekteverzekeringsgegevens', special: true },

  /* --- Professional ----------------------------------------------------- */
  { slug: 'job-title', category: 'PROFESSIONAL', labelEn: 'Job title or function', labelFr: 'Fonction occupée', labelNl: 'Functie', special: false },
  { slug: 'employer', category: 'PROFESSIONAL', labelEn: 'Employer or establishment', labelFr: "Employeur ou établissement", labelNl: 'Werkgever of vestiging', special: false },
  { slug: 'internal-org-data', category: 'PROFESSIONAL', labelEn: 'Internal org structure and permissions', labelFr: 'Organisation interne et droits', labelNl: 'Interne organisatie en rechten', special: false },
  { slug: 'hr-file', category: 'PROFESSIONAL', labelEn: 'HR file', labelFr: 'Dossier RH', labelNl: 'HR-dossier', special: true },
  { slug: 'internal-document', category: 'PROFESSIONAL', labelEn: 'Internal documents', labelFr: 'Documents internes', labelNl: 'Interne documenten', special: false },
  { slug: 'contract', category: 'PROFESSIONAL', labelEn: 'Contracts', labelFr: 'Contrats', labelNl: 'Contracten', special: false },

  /* --- Behavioural ------------------------------------------------------ */
  { slug: 'purchase-history', category: 'BEHAVIOURAL', labelEn: 'Purchase history', labelFr: "Historique d'achats", labelNl: 'Aankoopgeschiedenis', special: false },
  { slug: 'location-data', category: 'BEHAVIOURAL', labelEn: 'Location data', labelFr: 'Données de localisation', labelNl: 'Locatiegegevens', special: true },
  { slug: 'communications', category: 'BEHAVIOURAL', labelEn: 'Messages or communications', labelFr: 'Messages ou communications', labelNl: 'Berichten of communicatie', special: true },

  /* --- Technical -------------------------------------------------------- */
  { slug: 'ip-address', category: 'TECHNICAL', labelEn: 'IP address', labelFr: 'Adresse IP', labelNl: 'IP-adres', special: false },
  { slug: 'device-data', category: 'TECHNICAL', labelEn: 'Device or browser data', labelFr: 'Données appareil ou navigateur', labelNl: 'Apparaat- of browsergegevens', special: false },
  { slug: 'source-code', category: 'TECHNICAL', labelEn: 'Source code', labelFr: 'Code source', labelNl: 'Broncode', special: false },
  { slug: 'infrastructure-data', category: 'TECHNICAL', labelEn: 'Infrastructure or configuration', labelFr: 'Infrastructure ou configuration', labelNl: 'Infrastructuur of configuratie', special: true },
  { slug: 'backup', category: 'TECHNICAL', labelEn: 'Database or backup dump', labelFr: 'Dump de base ou sauvegarde', labelNl: 'Database- of back-updump', special: true },
];

export const DATA_TYPE_BY_SLUG = new Map(DATA_TYPES.map((type) => [type.slug, type]));
