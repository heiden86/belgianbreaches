-- What the source itself would not claim.
--
-- Registers of this kind carry a line saying where the account stops: "the
-- cause has not been given", "there is no sign the data has been read". That
-- line is the most editorially valuable part of the record and the first thing
-- an aggregator drops, which is how a hedged report becomes a flat assertion
-- two hops downstream. It gets its own column so it travels with the record and
-- renders beside it, rather than being folded into prose where it reads as
-- commentary.
alter table "incidents" add column "source_caveat" text;
