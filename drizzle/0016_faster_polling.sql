-- Tighten polling on the feeds that actually carry Belgian attack news.
--
-- src/config/sources.ts only generates the seed migrations, and those use
-- INSERT OR IGNORE, so editing the config leaves every existing row untouched:
-- the intervals really live here. Changing one without this migration changes
-- nothing at all on a database that has already been seeded.
--
-- Each UPDATE is guarded on the seeded value, so an interval an operator
-- deliberately set through the admin is left alone rather than silently reset.

UPDATE `sources` SET `poll_interval` = 10 WHERE `slug` = 'ccb-news'         AND `poll_interval` = 30;--> statement-breakpoint
UPDATE `sources` SET `poll_interval` = 10 WHERE `slug` = 'ccb-advisories'   AND `poll_interval` = 30;--> statement-breakpoint
UPDATE `sources` SET `poll_interval` = 10 WHERE `slug` = 'ransomware-live'  AND `poll_interval` = 30;--> statement-breakpoint
UPDATE `sources` SET `poll_interval` = 20 WHERE `slug` = 'safeonweb'        AND `poll_interval` = 60;--> statement-breakpoint
UPDATE `sources` SET `poll_interval` = 20 WHERE `slug` = 'ransomfeed'       AND `poll_interval` = 60;--> statement-breakpoint
UPDATE `sources` SET `poll_interval` = 30 WHERE `slug` = 'databreaches'     AND `poll_interval` = 60;--> statement-breakpoint
UPDATE `sources` SET `poll_interval` = 30 WHERE `slug` = 'bleepingcomputer' AND `poll_interval` = 60;--> statement-breakpoint
UPDATE `sources` SET `poll_interval` = 30 WHERE `slug` = 'datanews'         AND `poll_interval` = 60;--> statement-breakpoint
UPDATE `sources` SET `poll_interval` = 30 WHERE `slug` = 'rtbf-info'        AND `poll_interval` = 60;
