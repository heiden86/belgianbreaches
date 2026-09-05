ALTER TABLE `incidents` ADD `redacted_at` integer;--> statement-breakpoint
ALTER TABLE `incidents` ADD `redaction_reason` text;--> statement-breakpoint
ALTER TABLE `incidents` ADD `redaction_note` text;