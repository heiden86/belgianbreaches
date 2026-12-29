CREATE TABLE `runtime_locks` (
	`key` text PRIMARY KEY NOT NULL,
	`lease_until` integer DEFAULT 0 NOT NULL,
	`last_run_at` integer,
	`last_result` text
);

--> statement-breakpoint
-- The single row the ingestion lease lives on. Created here so the claim can be
-- one guarded UPDATE: an upsert-then-claim would race with itself.
INSERT OR IGNORE INTO `runtime_locks` (`key`, `lease_until`, `last_run_at`, `last_result`)
VALUES ('ingest', 0, NULL, NULL);
