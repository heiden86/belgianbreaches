-- The single row the ingestion lease lives on. Created here so claiming it can
-- be one guarded UPDATE: an upsert-then-claim would race with itself.
--
-- lease_until and last_run_at are plain unix seconds, not timestamps: the lease
-- arithmetic in lib/feeds/ingest-lease.ts works in seconds and is shared with
-- the scheduled path, so it stays in one unit across both.
INSERT INTO "runtime_locks" ("key", "lease_until", "owner", "last_run_at", "last_result")
VALUES ('ingest', 0, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
