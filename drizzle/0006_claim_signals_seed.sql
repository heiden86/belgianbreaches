UPDATE "incidents" SET "claim_signals" = '["sample-published"]', "claim_confidence" = 'MEDIUM' WHERE "id" = 'inc_fb43f3daa93011c56a03d4bc';
--> statement-breakpoint
UPDATE "incidents" SET "claim_signals" = '["authority-referenced","independent-reporting"]', "claim_confidence" = 'HIGH' WHERE "id" = 'inc_961fa977821f4379cf9406ac';
--> statement-breakpoint
UPDATE "incidents" SET "claim_signals" = '["independent-reporting","victim-service-disrupted"]', "claim_confidence" = 'HIGH' WHERE "id" = 'inc_9c8a7c047f71b5b540792246';
--> statement-breakpoint
UPDATE "incidents" SET "claim_signals" = '["organisation-denies","recycled-data","no-evidence-published"]', "claim_confidence" = 'LOW' WHERE "id" = 'inc_0e8038dd5d1e20eb438dc6c5';
--> statement-breakpoint
UPDATE "incidents" SET "claim_signals" = '["independent-reporting"]', "claim_confidence" = 'MEDIUM' WHERE "id" = 'inc_9c19377209ecd8893b515c19';
