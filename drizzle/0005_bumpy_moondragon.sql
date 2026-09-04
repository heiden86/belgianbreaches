ALTER TABLE `incidents` ADD `claim_confidence` text;--> statement-breakpoint
ALTER TABLE `incidents` ADD `claim_signals` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
CREATE INDEX `incidents_claim_confidence_idx` ON `incidents` (`claim_confidence`);