-- What a source publishes, as distinct from how it is fetched and how far it
-- is trusted.
--
-- The schema already said a source is rss or api (transport) and OFFICIAL or
-- CRIMINAL_CLAIM (trust). Neither answers the question the feed actually needs:
-- does this source report incidents, or does it hand out advice?
--
-- It mattered because the answer was assumed. CCB News, CCB Advisories and
-- Safeonweb are all OFFICIAL and all highly trusted, and all three publish
-- almost no Belgian incidents: fifty CCB News items are an institution's press
-- feed ("Mandates of the Director-General extended", "The CCB celebrates 10
-- years"), the advisories are vendor patch warnings, and Safeonweb is public
-- awareness. Sorted by arrival time they outranked the ransomware listings and
-- a reader looking for Belgian breaches met an article about recycling an old
-- laptop.
--
-- They are worth collecting and worth reading. They are not incidents, so they
-- get their own section instead of being dropped.
alter table "sources" add column "publishes" text not null default 'INCIDENTS';

update "sources" set "publishes" = 'ADVISORIES'
where "id" in (
  'src_9c60669bc904723587cf5dde',  -- CCB News
  'src_4421e0efa399e11ad1ad7599',  -- CCB Advisories
  'src_939bd35078fe054a5b17da1d'   -- Safeonweb
);
