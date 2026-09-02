CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`action` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`before` text,
	`after` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `audit_logs_created_idx` ON `audit_logs` (`created_at`);--> statement-breakpoint
CREATE TABLE `incident_media` (
	`id` text PRIMARY KEY NOT NULL,
	`incident_id` text NOT NULL,
	`type` text DEFAULT 'image' NOT NULL,
	`url` text NOT NULL,
	`thumbnail_url` text,
	`caption` text,
	`credit` text,
	`source_url` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`incident_id`) REFERENCES `incidents`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `incident_media_incident_idx` ON `incident_media` (`incident_id`);--> statement-breakpoint
CREATE TABLE `incident_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`incident_id` text NOT NULL,
	`raw_feed_item_id` text,
	`source_id` text,
	`url` text NOT NULL,
	`title` text NOT NULL,
	`published_at` integer,
	`source_type` text DEFAULT 'MEDIUM' NOT NULL,
	`is_primary` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`incident_id`) REFERENCES `incidents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`source_id`) REFERENCES `sources`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `incident_sources_incident_idx` ON `incident_sources` (`incident_id`);--> statement-breakpoint
CREATE TABLE `incident_tags` (
	`incident_id` text NOT NULL,
	`tag_id` text NOT NULL,
	PRIMARY KEY(`incident_id`, `tag_id`),
	FOREIGN KEY (`incident_id`) REFERENCES `incidents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `incidents` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`short_description` text NOT NULL,
	`description` text,
	`incident_type` text NOT NULL,
	`verification_status` text DEFAULT 'REPORTED' NOT NULL,
	`severity` text DEFAULT 'UNKNOWN' NOT NULL,
	`organization_id` text,
	`threat_actor_id` text,
	`country` text DEFAULT 'BE' NOT NULL,
	`city` text,
	`province` text,
	`latitude` real,
	`longitude` real,
	`attack_date` integer,
	`discovered_date` integer,
	`published_at` integer,
	`status` text DEFAULT 'DRAFT' NOT NULL,
	`featured` integer DEFAULT false NOT NULL,
	`hero_image_url` text,
	`data_claimed` integer DEFAULT false NOT NULL,
	`data_volume` text,
	`services_impacted` text,
	`is_fixture` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`threat_actor_id`) REFERENCES `threat_actors`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `incidents_slug_idx` ON `incidents` (`slug`);--> statement-breakpoint
CREATE INDEX `incidents_status_idx` ON `incidents` (`status`);--> statement-breakpoint
CREATE INDEX `incidents_type_idx` ON `incidents` (`incident_type`);--> statement-breakpoint
CREATE INDEX `incidents_published_idx` ON `incidents` (`published_at`);--> statement-breakpoint
CREATE INDEX `incidents_province_idx` ON `incidents` (`province`);--> statement-breakpoint
CREATE TABLE `ingestion_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text NOT NULL,
	`started_at` integer DEFAULT (unixepoch()) NOT NULL,
	`completed_at` integer,
	`status` text DEFAULT 'RUNNING' NOT NULL,
	`items_fetched` integer DEFAULT 0 NOT NULL,
	`items_created` integer DEFAULT 0 NOT NULL,
	`duplicates` integer DEFAULT 0 NOT NULL,
	`errors` integer DEFAULT 0 NOT NULL,
	`error_message` text,
	`duration_ms` integer,
	FOREIGN KEY (`source_id`) REFERENCES `sources`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `ingestion_runs_source_idx` ON `ingestion_runs` (`source_id`);--> statement-breakpoint
CREATE INDEX `ingestion_runs_started_idx` ON `ingestion_runs` (`started_at`);--> statement-breakpoint
CREATE TABLE `organizations` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`legal_name` text,
	`website` text,
	`domain` text,
	`logo_url` text,
	`sector` text,
	`country` text DEFAULT 'BE' NOT NULL,
	`city` text,
	`province` text,
	`latitude` real,
	`longitude` real,
	`description` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `organizations_slug_idx` ON `organizations` (`slug`);--> statement-breakpoint
CREATE INDEX `organizations_sector_idx` ON `organizations` (`sector`);--> statement-breakpoint
CREATE TABLE `raw_feed_items` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text NOT NULL,
	`external_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`content` text,
	`url` text NOT NULL,
	`canonical_url` text NOT NULL,
	`author` text,
	`published_at` integer,
	`discovered_at` integer DEFAULT (unixepoch()) NOT NULL,
	`image_url` text,
	`domain` text,
	`language` text,
	`country_code` text,
	`raw_payload` text,
	`normalized_title` text NOT NULL,
	`content_hash` text NOT NULL,
	`belgium_score` integer DEFAULT 0 NOT NULL,
	`score_reasons` text DEFAULT '[]' NOT NULL,
	`matched_keywords` text DEFAULT '[]' NOT NULL,
	`status` text DEFAULT 'NEW' NOT NULL,
	`possible_duplicate` integer DEFAULT false NOT NULL,
	`duplicate_of_id` text,
	`duplicate_reason` text,
	`incident_id` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`source_id`) REFERENCES `sources`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `raw_items_source_external_idx` ON `raw_feed_items` (`source_id`,`external_id`);--> statement-breakpoint
CREATE INDEX `raw_items_canonical_idx` ON `raw_feed_items` (`canonical_url`);--> statement-breakpoint
CREATE INDEX `raw_items_hash_idx` ON `raw_feed_items` (`content_hash`);--> statement-breakpoint
CREATE INDEX `raw_items_status_idx` ON `raw_feed_items` (`status`);--> statement-breakpoint
CREATE INDEX `raw_items_discovered_idx` ON `raw_feed_items` (`discovered_at`);--> statement-breakpoint
CREATE TABLE `sources` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`type` text NOT NULL,
	`connector` text NOT NULL,
	`base_url` text,
	`feed_url` text,
	`enabled` integer DEFAULT true NOT NULL,
	`poll_interval` integer DEFAULT 30 NOT NULL,
	`language` text,
	`country` text,
	`logo_url` text,
	`trust_level` text DEFAULT 'MEDIUM' NOT NULL,
	`config` text,
	`description` text,
	`consecutive_errors` integer DEFAULT 0 NOT NULL,
	`last_run_at` integer,
	`last_success_at` integer,
	`last_error_message` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sources_slug_idx` ON `sources` (`slug`);--> statement-breakpoint
CREATE INDEX `sources_enabled_idx` ON `sources` (`enabled`);--> statement-breakpoint
CREATE TABLE `tags` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tags_slug_idx` ON `tags` (`slug`);--> statement-breakpoint
CREATE TABLE `threat_actors` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`aliases` text DEFAULT '[]' NOT NULL,
	`description` text,
	`website` text,
	`external_references` text DEFAULT '[]' NOT NULL,
	`first_seen_at` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `threat_actors_slug_idx` ON `threat_actors` (`slug`);