CREATE TABLE `alert_subscriptions` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`locale` text DEFAULT 'en' NOT NULL,
	`status` text DEFAULT 'PENDING' NOT NULL,
	`frequency` text DEFAULT 'DAILY' NOT NULL,
	`sectors` text DEFAULT '[]' NOT NULL,
	`incident_types` text DEFAULT '[]' NOT NULL,
	`confirmed_only` integer DEFAULT false NOT NULL,
	`confirm_token_hash` text,
	`confirmed_at` integer,
	`unsubscribed_at` integer,
	`last_sent_at` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `alert_subscriptions_email_idx` ON `alert_subscriptions` (`email`);--> statement-breakpoint
CREATE INDEX `alert_subscriptions_status_idx` ON `alert_subscriptions` (`status`);--> statement-breakpoint
CREATE INDEX `alert_subscriptions_confirm_idx` ON `alert_subscriptions` (`confirm_token_hash`);