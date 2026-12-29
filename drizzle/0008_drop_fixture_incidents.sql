-- Remove the sample incidents the seed carried into production.
--
-- data/fixtures holds invented Belgian organisations -- Banque Ardenne,
-- Clinique Saint-Remy, Gemeente Varenbeek, CPAS de Thuin-Nord, Meridiaan
-- Logistics and others -- written to exercise the pages during development.
-- 0001_seed.sql inserted them alongside the real source definitions, so a
-- fresh database started with fifteen fabricated incidents next to the five
-- reviewed ones, several of them marked CONFIRMED. Nothing filters status
-- ARCHIVED out of the public queries, so they counted in the listings, the
-- map, the sector breakdowns and every statistic on the site.
--
-- A platform that exists to avoid presenting an unverified claim as a fact
-- cannot publish invented ones, so they are deleted here rather than hidden.
--
-- The identifiers are listed in full on purpose. Expressing this as "every
-- incident except the five real ones" would read correctly today and delete
-- genuine collected incidents the first time it ran against a live database.
--
-- Kept deliberately: threat_actors (Akira, LockBit, Cl0p, Black Basta are
-- real groups, and reference data is not a fabrication), tags, sources and
-- data_types. Only the invented events and the companies that exist solely
-- to carry them are removed.
--
-- The child rows (incident_sources, incident_tags, incident_data_types,
-- incident_media, incident_regulator_links, incident_updates) all cascade.

delete from "incidents" where "id" in (
  'inc_0e8038dd5d1e20eb438dc6c5', 'inc_0fd644634f03bc16c42b7dac',
  'inc_42fbd362ed27a2e3f1bdbcca', 'inc_4b1ac68752eace67efcd6c86',
  'inc_5de30679965d37880e028271', 'inc_7b3d1c1af171a2b2a23c3603',
  'inc_9239e09d5bdd1f825a28007d', 'inc_961fa977821f4379cf9406ac',
  'inc_9c19377209ecd8893b515c19', 'inc_9c8a7c047f71b5b540792246',
  'inc_b0c688f036769ee916bdff59', 'inc_c7eb90c9e0961f184315eff8',
  'inc_f610bb0ff374c0b96dd85329', 'inc_fb43f3daa93011c56a03d4bc',
  'inc_fe325e3a772425cad24e91ff'
);

-- Every raw feed item in the seed describes one of those invented events, and
-- none is referenced by the five real incidents: their incident_sources point
-- at raw items the seed never created. The arrivals feed is therefore empty
-- until collection runs, which is the honest state for it.
delete from "raw_feed_items" where "id" in (
  'raw_030aef1f4ea752db0e7d540e', 'raw_06fb71f1873cd9b2dd8a6192',
  'raw_12440b2b967c4ee63b1e0a3f', 'raw_14478bbb8f0929e4ef7df15f',
  'raw_21c9e888931771289687700b', 'raw_22a2fde6cd4adebbb4b73465',
  'raw_289d1a30cac404290e728547', 'raw_38e553002c1efaf86fbcd8b1',
  'raw_48a1be0aa19986f91064cf8f', 'raw_4d752d931fc607574433dd6b',
  'raw_6c6351882ea4174e979f0c04', 'raw_8225a1491a92c32b647aa25e',
  'raw_91fb3886e11f74dc5b129955', 'raw_9356e0d1734101ee90c75095',
  'raw_98929d2007675ddcd10fbfbd', 'raw_9dcd79d7dca6ac77a0bc619f',
  'raw_cda3555bfe6abb0fb1001e90', 'raw_d48cc6c2b6bc0d4e851f56be',
  'raw_e519a94f6c813a481138cfe2', 'raw_ffa160ccd13edad405e2ae64'
);

-- The invented companies, now that no incident refers to them. Guarded so a
-- re-run cannot take an organisation a real incident has since been attached to.
delete from "organizations" where "id" in (
  'org_0d928ea9833ace360204bfde', 'org_1a5bf7dd6b56d78e324d9856',
  'org_1d5cb62147fc38e3113cf70d', 'org_26b3da8390d6f4eafa052442',
  'org_363df6c4e95c7b4772f067d4', 'org_3a174c0dc80c256637174e81',
  'org_5a3d9856ee9fa7963664569d', 'org_6cc7f7519284b6c5c3b346b9',
  'org_85512596a07ac54118ee93dd', 'org_d5da524885e80d1cc012c8a5'
) and not exists (
  select 1 from "incidents" where "incidents"."organization_id" = "organizations"."id"
);
