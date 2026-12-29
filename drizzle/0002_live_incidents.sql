-- Replace the public demonstration catalogue with a first reviewed batch from
-- the live ransomware feed.  Demonstration records remain archived in the
-- administration so the change is reversible.
UPDATE "incidents"
SET "status" = 'ARCHIVED', "featured" = false, "updated_at" = now()
WHERE "is_fixture" = true AND "status" = 'PUBLISHED';
--> statement-breakpoint
UPDATE "raw_feed_items"
SET "status" = 'IGNORED', "updated_at" = now()
WHERE "external_id" ILIKE 'demo-%'
   OR "canonical_url" ILIKE 'https://example.org/belgianbreaches-demo/%';
--> statement-breakpoint
INSERT INTO "organizations"
("id", "name", "slug", "legal_name", "website", "domain", "logo_url", "sector", "country", "city", "province", "latitude", "longitude", "description", "created_at", "updated_at")
VALUES
('org_8c303bab94eaa5d7f8174753', 'TAKT', 'takt', NULL, 'https://takt.be/', 'takt.be', NULL, 'Legal services', 'BE', NULL, NULL, NULL, NULL, NULL, now(), now()),
('org_dcfd6b3c460386d84f74eb30', 'WEBA Meubelen', 'weba-meubelen', NULL, 'https://www.weba.be/', 'weba.be', NULL, 'Retail', 'BE', NULL, NULL, NULL, NULL, NULL, now(), now()),
('org_dde14f6df29a921a264f7b61', 'Université libre de Bruxelles', 'universite-libre-de-bruxelles', NULL, 'https://www.ulb.be/', 'ulb.be', NULL, 'Education', 'BE', 'Brussels', 'Brussels-Capital', 50.812, 4.38, NULL, now(), now()),
('org_84ed5279af4f286fdabfbe48', 'LensAss Architecten', 'lensass-architecten', NULL, 'https://lensass.be/', 'lensass.be', NULL, 'Professional services', 'BE', 'Hasselt', 'Limburg', 50.9307, 5.3378, NULL, now(), now()),
('org_9dabc7979520542222b73c17', 'Orimar', 'orimar', NULL, 'https://www.orimar.be/', 'orimar.be', NULL, NULL, 'BE', NULL, NULL, NULL, NULL, NULL, now(), now()) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "threat_actors"
("id", "name", "slug", "aliases", "description", "website", "external_references", "first_seen_at", "created_at", "updated_at")
VALUES
('act_bc18272ebb2d49a15dbd5681', 'LockBit 5', 'lockbit-5', '[]', NULL, NULL, '[]', to_timestamp(1787821500), now(), now()),
('act_01bba08acbb06582449dd0ec', 'Qilin', 'qilin', '[]', NULL, NULL, '[]', to_timestamp(1785398291), now(), now()),
('act_d04d6eba7dd96b66c9daf2f6', 'The Gentlemen', 'thegentlemen', '[]', NULL, NULL, '[]', to_timestamp(1786033643), now(), now()) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incidents"
("id", "slug", "title", "short_description", "description", "incident_type", "verification_status", "severity", "organization_id", "threat_actor_id", "country", "city", "province", "latitude", "longitude", "attack_date", "discovered_date", "published_at", "status", "featured", "hero_image_url", "data_claimed", "data_volume", "services_impacted", "is_fixture", "created_at", "updated_at")
VALUES
('inc_ecc7416ca24e46c3cee9d63e', 'takt-be-lockbit5-claim', 'TAKT listed by LockBit 5', 'Ransomware.live recorded a LockBit 5 leak-site listing naming TAKT on 27 August 2026. The claim has not been independently confirmed.', 'This entry documents a criminal-group claim aggregated by ransomware.live. It does not establish that systems were compromised or that data was stolen. No independent confirmation was available when published.', 'RANSOMWARE', 'CLAIMED', 'UNKNOWN', 'org_8c303bab94eaa5d7f8174753', 'act_bc18272ebb2d49a15dbd5681', 'BE', NULL, NULL, NULL, NULL, to_timestamp(1787821500), to_timestamp(1788467577), now(), 'PUBLISHED', false, NULL, true, NULL, NULL, false, now(), now()),
('inc_a6321b445a480b9b7bad563b', 'weba-meubelen-qilin-claim', 'WEBA Meubelen listed by Qilin', 'Ransomware.live recorded a Qilin leak-site listing naming WEBA Meubelen on 15 August 2026. The claim has not been independently confirmed.', 'This entry documents a criminal-group claim aggregated by ransomware.live. It does not establish that systems were compromised or that data was stolen. No independent confirmation was available when published.', 'RANSOMWARE', 'CLAIMED', 'UNKNOWN', 'org_dcfd6b3c460386d84f74eb30', 'act_01bba08acbb06582449dd0ec', 'BE', NULL, NULL, NULL, NULL, to_timestamp(1786838400), to_timestamp(1788467577), now(), 'PUBLISHED', false, NULL, true, NULL, NULL, false, now(), now()),
('inc_0ee28a8a7ace731c0d25b9fa', 'universite-libre-de-bruxelles-qilin-claim', 'Université libre de Bruxelles listed by Qilin', 'Ransomware.live recorded a Qilin leak-site listing naming the Université libre de Bruxelles on 9 August 2026. The claim has not been independently confirmed.', 'This entry documents a criminal-group claim aggregated by ransomware.live. It does not establish that systems were compromised or that data was stolen. No independent confirmation was available when published.', 'RANSOMWARE', 'CLAIMED', 'UNKNOWN', 'org_dde14f6df29a921a264f7b61', 'act_01bba08acbb06582449dd0ec', 'BE', 'Brussels', 'Brussels-Capital', 50.812, 4.38, to_timestamp(1786273140), to_timestamp(1788467577), now(), 'PUBLISHED', false, NULL, true, NULL, NULL, false, now(), now()),
('inc_72362c997111f70e13d2293b', 'lensass-architecten-thegentlemen-claim', 'LensAss Architecten listed by The Gentlemen', 'Ransomware.live recorded a leak-site listing attributed to The Gentlemen naming LensAss Architecten on 6 August 2026. The claim has not been independently confirmed.', 'This entry documents a criminal-group claim aggregated by ransomware.live. It does not establish that systems were compromised or that data was stolen. No independent confirmation was available when published.', 'RANSOMWARE', 'CLAIMED', 'UNKNOWN', 'org_84ed5279af4f286fdabfbe48', 'act_d04d6eba7dd96b66c9daf2f6', 'BE', 'Hasselt', 'Limburg', 50.9307, 5.3378, to_timestamp(1786033643), to_timestamp(1788467577), now(), 'PUBLISHED', false, NULL, true, NULL, NULL, false, now(), now()),
('inc_3ab503b0a5596162bf30bf29', 'orimar-qilin-claim', 'Orimar listed by Qilin', 'Ransomware.live recorded a Qilin leak-site listing naming Orimar on 30 July 2026. The claim has not been independently confirmed.', 'This entry documents a criminal-group claim aggregated by ransomware.live. It does not establish that systems were compromised or that data was stolen. No independent confirmation was available when published.', 'RANSOMWARE', 'CLAIMED', 'UNKNOWN', 'org_9dabc7979520542222b73c17', 'act_01bba08acbb06582449dd0ec', 'BE', NULL, NULL, NULL, NULL, to_timestamp(1785398291), to_timestamp(1788467577), now(), 'PUBLISHED', false, NULL, true, NULL, NULL, false, now(), now()) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "incident_sources"
("id", "incident_id", "raw_feed_item_id", "source_id", "url", "title", "published_at", "source_type", "is_primary", "created_at")
VALUES
('isrc_b05471f490945e485df6ceb5', 'inc_ecc7416ca24e46c3cee9d63e', 'raw_939c2314ba2edadff8ed0724', 'src_d35e75545c71a87c9a5bc4f6', 'https://takt.be/', 'takt.be listed by lockbit5', to_timestamp(1787821500), 'CRIMINAL_CLAIM', true, now()),
('isrc_dac11536c4cf6cec44675262', 'inc_a6321b445a480b9b7bad563b', 'raw_6ec5864e8a001174cedcc14e', 'src_d35e75545c71a87c9a5bc4f6', 'https://www.weba.be/', 'WEBA Meubelen listed by qilin', to_timestamp(1786838400), 'CRIMINAL_CLAIM', true, now()),
('isrc_54a5a50e1d247542b88f3cbd', 'inc_0ee28a8a7ace731c0d25b9fa', 'raw_1fdc0b4185a49741716cfddf', 'src_d35e75545c71a87c9a5bc4f6', 'https://www.ulb.be/', 'Université Libre de Bruxelles listed by qilin', to_timestamp(1786273140), 'CRIMINAL_CLAIM', true, now()),
('isrc_57aa9258446a336b4c366497', 'inc_72362c997111f70e13d2293b', 'raw_04ca59efecc7d59cb701bb67', 'src_d35e75545c71a87c9a5bc4f6', 'https://lensass.be/', 'LensAss Architecten listed by thegentlemen', to_timestamp(1786033643), 'CRIMINAL_CLAIM', true, now()),
('isrc_11d5b07ea46fceb3681ad6b0', 'inc_3ab503b0a5596162bf30bf29', 'raw_b154ec9ed85fcacdbdc890e1', 'src_d35e75545c71a87c9a5bc4f6', 'https://www.orimar.be/', 'Orimar listed by qilin', to_timestamp(1785398291), 'CRIMINAL_CLAIM', true, now()) ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE "raw_feed_items"
SET "status" = 'ACCEPTED', "incident_id" = 'inc_ecc7416ca24e46c3cee9d63e', "updated_at" = now()
WHERE "id" = 'raw_939c2314ba2edadff8ed0724';
--> statement-breakpoint
UPDATE "raw_feed_items"
SET "status" = 'ACCEPTED', "incident_id" = 'inc_a6321b445a480b9b7bad563b', "updated_at" = now()
WHERE "id" = 'raw_6ec5864e8a001174cedcc14e';
--> statement-breakpoint
UPDATE "raw_feed_items"
SET "status" = 'ACCEPTED', "incident_id" = 'inc_0ee28a8a7ace731c0d25b9fa', "updated_at" = now()
WHERE "id" = 'raw_1fdc0b4185a49741716cfddf';
--> statement-breakpoint
UPDATE "raw_feed_items"
SET "status" = 'ACCEPTED', "incident_id" = 'inc_72362c997111f70e13d2293b', "updated_at" = now()
WHERE "id" = 'raw_04ca59efecc7d59cb701bb67';
--> statement-breakpoint
UPDATE "raw_feed_items"
SET "status" = 'ACCEPTED', "incident_id" = 'inc_3ab503b0a5596162bf30bf29', "updated_at" = now()
WHERE "id" = 'raw_b154ec9ed85fcacdbdc890e1';
