# Demonstration fixtures

Everything in this folder is **fictional**.

The organisations, incidents, ransomware claims and feed items below were
invented for the BelgianBreaches prototype so the product can be demonstrated
end to end when the live sources are unreachable (spec §47).

Guarantees:

- every fixture incident is written to the database with `isFixture = true`;
- the admin incident table and the public incident page both render a
  `DEMO DATA` marker for those rows;
- organisation names are deliberately generic ("Meridiaan Logistics NV") and do
  not correspond to real Belgian companies, hospitals or administrations;
- no fixture links to a real leak site, and no fixture contains stolen data.

`npm run db:seed` loads these files. `npm run db:seed -- --real-only` seeds the
source catalogue and the threat-actor reference data without the fictional
incidents.
