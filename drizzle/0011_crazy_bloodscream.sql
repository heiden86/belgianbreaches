CREATE TABLE `incident_regulator_links` (
	`id` text PRIMARY KEY NOT NULL,
	`incident_id` text NOT NULL,
	`raw_feed_item_id` text NOT NULL,
	`relation` text DEFAULT 'SAME_ORGANISATION' NOT NULL,
	`note` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`incident_id`) REFERENCES `incidents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`raw_feed_item_id`) REFERENCES `raw_feed_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `incident_regulator_links_incident_idx` ON `incident_regulator_links` (`incident_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `incident_regulator_links_pair_idx` ON `incident_regulator_links` (`incident_id`,`raw_feed_item_id`);