INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_2b7e71cd01380157cbbdb401', 'full-name', 'IDENTITY', 'Full name', 'Nom et prénom', 'Naam en voornaam', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_1c07a98b7b6dd3894a9a6b15', 'date-of-birth', 'IDENTITY', 'Date of birth', 'Date de naissance', 'Geboortedatum', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_57835f5cd711b8fdfa04b6d0', 'gender', 'IDENTITY', 'Gender', 'Genre', 'Geslacht', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_2e2f26384583c7df203a557a', 'nationality', 'IDENTITY', 'Nationality', 'Nationalité', 'Nationaliteit', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_3420d738ac2ab267d3d76735', 'photo', 'IDENTITY', 'Photograph', 'Photographie', 'Foto', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_cc6affee0a12c0657f5c1c35', 'email-address', 'CONTACT', 'Email address', 'Adresse e-mail', 'E-mailadres', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_0a46cde75b898ced16ed527c', 'professional-email', 'CONTACT', 'Work email address', 'Adresse e-mail professionnelle', 'Professioneel e-mailadres', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_588b37d1664ac0f309f0782f', 'postal-address', 'CONTACT', 'Postal address', 'Adresse postale', 'Postadres', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_cd30fa022cb4c4482ea3e959', 'phone-number', 'CONTACT', 'Phone number', 'Numéro de téléphone', 'Telefoonnummer', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_c79b17a56d33ab2655ff52f7', 'mobile-number', 'CONTACT', 'Mobile number', 'Numéro de mobile', 'Gsm-nummer', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_58bd954c8aff243c66004d42', 'password-plaintext', 'CREDENTIALS', 'Password (plaintext)', 'Mot de passe en clair', 'Wachtwoord in klare tekst', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_5b32985fa5c23eaec0875390', 'password-hashed', 'CREDENTIALS', 'Password (hashed)', 'Mot de passe haché', 'Gehasht wachtwoord', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_7baa3d342ba7eb84d0002df9', 'username', 'CREDENTIALS', 'Username', 'Identifiant', 'Gebruikersnaam', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_f371c035da4641eb9e7201b2', 'session-token', 'CREDENTIALS', 'Session token or cookie', 'Jeton de session ou cookie', 'Sessietoken of cookie', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_efaea3d85d5a9948436d5600', 'api-key', 'CREDENTIALS', 'API key or secret', 'Clé API ou secret', 'API-sleutel of geheim', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_354dd5c0fbe9c445eb5075b7', 'security-question', 'CREDENTIALS', 'Security question and answer', 'Question secrète et réponse', 'Geheime vraag en antwoord', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_a1d31eb183d6b9bf95dbf897', 'iban', 'FINANCIAL', 'Bank account number (IBAN)', 'Numéro de compte bancaire (IBAN)', 'Bankrekeningnummer (IBAN)', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_0311ff78d29d9f243c19b1c9', 'payment-card', 'FINANCIAL', 'Payment card data', 'Données de carte bancaire', 'Betaalkaartgegevens', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_4990722846bb150a447bb9de', 'transaction-history', 'FINANCIAL', 'Transaction history', 'Historique de transactions', 'Transactiegeschiedenis', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_29ba190a6e246da3b774454d', 'salary-data', 'FINANCIAL', 'Salary or payroll data', 'Données salariales', 'Loongegevens', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_83977e8c1e18ef11a06b156c', 'invoice-data', 'FINANCIAL', 'Invoices and amounts', 'Factures et montants', 'Facturen en bedragen', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_86ecb7b735e4fce43e62cbf4', 'national-register-number', 'OFFICIAL_ID', 'National register number', 'Numéro de registre national', 'Rijksregisternummer', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_139ba129d31c37cc3d06c882', 'identity-card', 'OFFICIAL_ID', 'Identity card data', 'Données de carte d''identité', 'Identiteitskaartgegevens', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_b0467a9163729300f459d978', 'passport', 'OFFICIAL_ID', 'Passport data', 'Données de passeport', 'Paspoortgegevens', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_6cbab7889cf27ec034185132', 'driving-licence', 'OFFICIAL_ID', 'Driving licence', 'Permis de conduire', 'Rijbewijs', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_c1e35abbc5928cba2156db82', 'social-security', 'OFFICIAL_ID', 'Social security data', 'Données de sécurité sociale', 'Socialezekerheidsgegevens', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_0d4775522c0c6187dc491d24', 'company-number', 'OFFICIAL_ID', 'Company number (BCE/KBO)', 'Numéro d''entreprise (BCE)', 'Ondernemingsnummer (KBO)', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_1af4353e9c2b2625e6c7af72', 'medical-record', 'HEALTH', 'Medical record', 'Dossier médical', 'Medisch dossier', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_05dbd1171beaa5905928f228', 'diagnosis', 'HEALTH', 'Diagnosis or treatment', 'Diagnostic ou traitement', 'Diagnose of behandeling', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_e91bdac6a2c746081c130e23', 'insurance-data', 'HEALTH', 'Health insurance data', 'Données d''assurance santé', 'Ziekteverzekeringsgegevens', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_8f3044d4a142849d9e049fd2', 'job-title', 'PROFESSIONAL', 'Job title or function', 'Fonction occupée', 'Functie', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_84dcb89baed4f1ccc6dab606', 'employer', 'PROFESSIONAL', 'Employer or establishment', 'Employeur ou établissement', 'Werkgever of vestiging', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_dfcf318a26447062097a4f4a', 'internal-org-data', 'PROFESSIONAL', 'Internal org structure and permissions', 'Organisation interne et droits', 'Interne organisatie en rechten', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_0109e3dec09a3179090373c7', 'hr-file', 'PROFESSIONAL', 'HR file', 'Dossier RH', 'HR-dossier', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_640c02c394a696851f24a649', 'internal-document', 'PROFESSIONAL', 'Internal documents', 'Documents internes', 'Interne documenten', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_f585371322fcf682f7e21ff3', 'contract', 'PROFESSIONAL', 'Contracts', 'Contrats', 'Contracten', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_6b3b807b547f2f4aa1d4827d', 'purchase-history', 'BEHAVIOURAL', 'Purchase history', 'Historique d''achats', 'Aankoopgeschiedenis', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_ca6d7f884248d095501deebe', 'location-data', 'BEHAVIOURAL', 'Location data', 'Données de localisation', 'Locatiegegevens', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_ca3d4b5f586586dfb9d500be', 'communications', 'BEHAVIOURAL', 'Messages or communications', 'Messages ou communications', 'Berichten of communicatie', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_424c51f32459b9b25f782044', 'ip-address', 'TECHNICAL', 'IP address', 'Adresse IP', 'IP-adres', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_1c2f7e60dcb62a2bfa727bb1', 'device-data', 'TECHNICAL', 'Device or browser data', 'Données appareil ou navigateur', 'Apparaat- of browsergegevens', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_4336b3c4c1c78022de984ca8', 'source-code', 'TECHNICAL', 'Source code', 'Code source', 'Broncode', false) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_87acdcbfcf8337f8ffea7402', 'infrastructure-data', 'TECHNICAL', 'Infrastructure or configuration', 'Infrastructure ou configuration', 'Infrastructuur of configuratie', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "data_types" ("id", "slug", "category", "label_en", "label_fr", "label_nl", "special") VALUES ('dt_bac5110d6a8a9faae4dc6887', 'backup', 'TECHNICAL', 'Database or backup dump', 'Dump de base ou sauvegarde', 'Database- of back-updump', true) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_fb43f3daa93011c56a03d4bc', 'dt_640c02c394a696851f24a649') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_fb43f3daa93011c56a03d4bc', 'dt_f585371322fcf682f7e21ff3') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_fb43f3daa93011c56a03d4bc', 'dt_84dcb89baed4f1ccc6dab606') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_fb43f3daa93011c56a03d4bc', 'dt_83977e8c1e18ef11a06b156c') ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE "incidents" SET "people_impacted" = 12400, "people_impacted_basis" = 'CONFIRMED' WHERE "id" = 'inc_c7eb90c9e0961f184315eff8';
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_c7eb90c9e0961f184315eff8', 'dt_2b7e71cd01380157cbbdb401') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_c7eb90c9e0961f184315eff8', 'dt_588b37d1664ac0f309f0782f') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_c7eb90c9e0961f184315eff8', 'dt_86ecb7b735e4fce43e62cbf4') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_c7eb90c9e0961f184315eff8', 'dt_29ba190a6e246da3b774454d') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_c7eb90c9e0961f184315eff8', 'dt_dfcf318a26447062097a4f4a') ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE "incidents" SET "people_impacted" = 14000, "people_impacted_basis" = 'CONFIRMED' WHERE "id" = 'inc_f610bb0ff374c0b96dd85329';
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_f610bb0ff374c0b96dd85329', 'dt_2b7e71cd01380157cbbdb401') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_f610bb0ff374c0b96dd85329', 'dt_cc6affee0a12c0657f5c1c35') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_f610bb0ff374c0b96dd85329', 'dt_1c07a98b7b6dd3894a9a6b15') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_f610bb0ff374c0b96dd85329', 'dt_588b37d1664ac0f309f0782f') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_f610bb0ff374c0b96dd85329', 'dt_7baa3d342ba7eb84d0002df9') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_961fa977821f4379cf9406ac', 'dt_7baa3d342ba7eb84d0002df9') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_961fa977821f4379cf9406ac', 'dt_58bd954c8aff243c66004d42') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_961fa977821f4379cf9406ac', 'dt_0311ff78d29d9f243c19b1c9') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_7b3d1c1af171a2b2a23c3603', 'dt_4336b3c4c1c78022de984ca8') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_7b3d1c1af171a2b2a23c3603', 'dt_640c02c394a696851f24a649') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_7b3d1c1af171a2b2a23c3603', 'dt_f585371322fcf682f7e21ff3') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_5de30679965d37880e028271', 'dt_dfcf318a26447062097a4f4a') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_5de30679965d37880e028271', 'dt_87acdcbfcf8337f8ffea7402') ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE "incidents" SET "people_impacted" = 640, "people_impacted_basis" = 'CONFIRMED' WHERE "id" = 'inc_4b1ac68752eace67efcd6c86';
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_4b1ac68752eace67efcd6c86', 'dt_2b7e71cd01380157cbbdb401') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_4b1ac68752eace67efcd6c86', 'dt_588b37d1664ac0f309f0782f') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_4b1ac68752eace67efcd6c86', 'dt_86ecb7b735e4fce43e62cbf4') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_4b1ac68752eace67efcd6c86', 'dt_c1e35abbc5928cba2156db82') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_4b1ac68752eace67efcd6c86', 'dt_0109e3dec09a3179090373c7') ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE "incidents" SET "people_impacted" = 31000, "people_impacted_basis" = 'CLAIMED' WHERE "id" = 'inc_0e8038dd5d1e20eb438dc6c5';
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_0e8038dd5d1e20eb438dc6c5', 'dt_2b7e71cd01380157cbbdb401') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_0e8038dd5d1e20eb438dc6c5', 'dt_cc6affee0a12c0657f5c1c35') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_0e8038dd5d1e20eb438dc6c5', 'dt_6b3b807b547f2f4aa1d4827d') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_fe325e3a772425cad24e91ff', 'dt_83977e8c1e18ef11a06b156c') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_fe325e3a772425cad24e91ff', 'dt_0d4775522c0c6187dc491d24') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_42fbd362ed27a2e3f1bdbcca', 'dt_0a46cde75b898ced16ed527c') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_42fbd362ed27a2e3f1bdbcca', 'dt_ca3d4b5f586586dfb9d500be') ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE "incidents" SET "people_impacted" = 3800, "people_impacted_basis" = 'ESTIMATED' WHERE "id" = 'inc_0fd644634f03bc16c42b7dac';
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_0fd644634f03bc16c42b7dac', 'dt_2b7e71cd01380157cbbdb401') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_0fd644634f03bc16c42b7dac', 'dt_0a46cde75b898ced16ed527c') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_0fd644634f03bc16c42b7dac', 'dt_640c02c394a696851f24a649') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_0fd644634f03bc16c42b7dac', 'dt_f585371322fcf682f7e21ff3') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_9c19377209ecd8893b515c19', 'dt_7baa3d342ba7eb84d0002df9') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_9c19377209ecd8893b515c19', 'dt_58bd954c8aff243c66004d42') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_data_types" ("incident_id", "data_type_id") VALUES ('inc_9c19377209ecd8893b515c19', 'dt_f371c035da4641eb9e7201b2') ON CONFLICT DO NOTHING;
