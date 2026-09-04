CREATE TABLE `data_types` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`category` text NOT NULL,
	`label_en` text NOT NULL,
	`label_fr` text NOT NULL,
	`label_nl` text NOT NULL,
	`special` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `data_types_slug_idx` ON `data_types` (`slug`);--> statement-breakpoint
CREATE INDEX `data_types_category_idx` ON `data_types` (`category`);--> statement-breakpoint
CREATE TABLE `incident_data_types` (
	`incident_id` text NOT NULL,
	`data_type_id` text NOT NULL,
	PRIMARY KEY(`incident_id`, `data_type_id`),
	FOREIGN KEY (`incident_id`) REFERENCES `incidents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`data_type_id`) REFERENCES `data_types`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `incidents` ADD `people_impacted` integer;--> statement-breakpoint
ALTER TABLE `incidents` ADD `people_impacted_basis` text;--> statement-breakpoint
CREATE INDEX `incidents_people_impacted_idx` ON `incidents` (`people_impacted`);