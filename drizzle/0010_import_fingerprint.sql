-- Fingerprint of the text an importer last wrote onto a record.
--
-- A register that refreshes daily has to be able to carry upstream corrections
-- without overwriting an editor who rewrote the same fields by hand. Comparing
-- the record's current text against this fingerprint answers the only question
-- that matters on a re-run: has anybody touched it since we wrote it? When the
-- answer is yes, the importer leaves the record alone and says so.
alter table "incidents" add column "import_fingerprint" text;
