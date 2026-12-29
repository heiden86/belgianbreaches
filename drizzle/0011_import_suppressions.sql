-- Imported records an editor has deleted outright.
--
-- Deletion from the admin is a hard delete, and an importer keyed on an
-- upstream id cannot tell "never seen" from "deleted on purpose": the record it
-- is about to create looks new either way. So deletion writes a tombstone here
-- and the importer reads it before inserting. Without this, removing an
-- imported record buys a few hours until the next run puts it back.
--
-- Keyed on the incident id the importer derives from the upstream id, which is
-- stable across runs, so the tombstone keeps matching long after the row is gone.
create table if not exists "import_suppressions" (
  "incident_id" text primary key,
  "source_id" text,
  "reason" text,
  "created_at" timestamp with time zone default now() not null
);
