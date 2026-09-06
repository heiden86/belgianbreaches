ALTER TABLE `incidents` ADD `entity_scope` text;--> statement-breakpoint
ALTER TABLE `organizations` ADD `parent_name` text;--> statement-breakpoint
ALTER TABLE `organizations` ADD `parent_country` text;--> statement-breakpoint
ALTER TABLE `organizations` ADD `parent_source_url` text;--> statement-breakpoint
CREATE INDEX `organizations_parent_country_idx` ON `organizations` (`parent_country`);