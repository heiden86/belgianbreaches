# BelgianBreaches

**Belgium Cyber Threat Monitor** — an independent platform that collects, qualifies and publishes
cyber incidents affecting Belgian organisations.

V1 prototype, built to the specification in [`CAHIER DES CHARGES.md`](./CAHIER%20DES%20CHARGES.md).
No artificial intelligence is used anywhere in the pipeline: collection, filtering, scoring and
deduplication are deterministic rule engines whose decisions can be explained line by line.

---

## 1. What it does

```
Public feeds  →  connectors  →  normalisation  →  Belgium filter  →  dedupe  →  RAW INBOX
                                                                                    ↓
                                                                          editor review
                                                                                    ↓
                                                            incident  →  publication  →  public site
```

The editorial backbone is the distinction the whole platform rests on:

| State | Meaning |
| --- | --- |
| `CLAIMED` / Revendiqué | A criminal group claims a compromise. Not verified. |
| `REPORTED` / Rapporté | Media, researchers or a vendor report it. |
| `CONFIRMED` / Confirmé | The organisation or an authority confirms it. |
| `DISPUTED` / Contesté | The victim or a credible source disputes the claim. |
| `RESOLVED` / Résolu | No longer active, or editorial follow-up closed. |

A ransomware-group claim is **never** promoted to `CONFIRMED` automatically. Items from a leak-site
aggregator are stamped `CLAIMED` by the connector and can only be changed by a human editor.

### Claim confidence — a second, independent axis

Verification status says what kind of statement a record rests on. It does not say how well a claim
holds up, and most claims stay at `CLAIMED` indefinitely because organisations are not obliged to
comment. `claimConfidence` (`LOW` / `MEDIUM` / `HIGH`) rates that, and three rules keep it honest:

- **It is derived, never typed in.** An editor ticks the facts they observed from the published grid
  in `src/config/claim-signals.ts`; each carries a fixed weight; `confidenceFor()` computes the level
  and is the only path to it, in the admin form and in the seed alike.
- **The grid is public.** Every incident page prints the signals that produced its rating and the net
  score, so the reader — and the organisation named — can check it. Aggregators that print
  "credible" without saying why are asking for trust this platform does not ask for.
- **No signals means *not assessed*, not `LOW`.** Leak-site listings are ingested automatically and
  most have never been read by a person. Rating those `LOW` would be a verdict nobody reached, so the
  column stays `NULL` and the statistics report the bucket as such.

A `HIGH` confidence claim is still a claim. Only an official source moves a record to `CONFIRMED`.

### Human impact and compromised data

`peopleImpacted` never travels without `peopleImpactedBasis` (`CLAIMED` / `CONFIRMED` / `ESTIMATED`),
and the statistics **refuse to sum across bases** — adding an attacker's own victim count to a
confirmed figure produces a headline nobody can defend. Exposed data is described through the curated
44-entry vocabulary in `src/config/data-types.ts`, which names a *kind* of data and never a value.

---

## 2. Quick start

```bash
npm install
cp .env.example .env.local     # then set ADMIN_PASSWORD and AUTH_SECRET
npm run db:seed                # regenerate the idempotent D1 seed migration

npm run dev                    # first run: provisions an empty local D1, then Ctrl-C
npm run db:local               # apply schema + seed to that local database
npm run dev                    # http://localhost:3000
```

> Sites applies `drizzle/*.sql` to the production D1 during deployment, but the
> local runtime starts empty — without `npm run db:local` every page returns 500.
> Stop the dev server before running it: miniflare holds the database file open.
> `npm run db:local -- --reset` rebuilds the local database from scratch.

Generate an `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then sign in at `http://localhost:3000/admin/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

To pull real data immediately:

```bash
npm run ingest -- --force
```

---

## 3. Architecture

```
src/
 ├─ app/
 │   ├─ (public)/        homepage, incidents, organisations, groups, statistics, map,
 │   │                   alerts, sources, methodology, about, legal, report-error
 │   ├─ admin/           dashboard, inbox, incidents, organisations, groups, sources,
 │   │                   ingestion, audit, settings, login
 │   └─ api/             /api/search, /api/cron/ingest
 │
 ├─ components/          ui/ · incidents/ · charts/ · map/ · admin/ · layout/
 │
 ├─ lib/
 │   ├─ db/              schema.ts (Drizzle) · client.ts · filters.ts · queries/
 │   ├─ feeds/           connectors/ · normalize/ · filters/ · dedupe/ · scoring/ · ingest.ts
 │   ├─ security/        url-guard.ts · safe-fetch.ts · rate-limit.ts
 │   ├─ media/           opengraph.ts · image-priority.ts
 │   ├─ editorial/       promote.ts
 │   ├─ auth/            session.ts · guard.ts
 │   └─ utils/
 │
 ├─ config/              sources.ts · belgium-keywords.ts
 └─ types/

data/fixtures/           fictional demonstration dataset
drizzle/                 generated SQL migration
scripts/                 generate-d1-seed.ts · ingest.ts · smoke.ts
tests/                   unit + integration
docs/
```

**Stack:** Vinext / Next App Router (Server Components, Server Actions) · TypeScript strict ·
Tailwind CSS v4 · Drizzle ORM · Cloudflare D1 · Recharts · Zod · Lucide.

There is no second backend. Reads happen in Server Components, writes in Server Actions, and the
only route handlers are the search endpoint and the cron endpoint.

---

## 4. Database

The application uses the persistent **Cloudflare D1** database provisioned by Sites through the
logical `DB` binding declared in `.openai/hosting.json`. Queries stay behind the Drizzle data layer.

```bash
npm run db:generate   # generate a D1/SQLite schema migration from src/lib/db/schema.ts
npm run db:seed       # regenerate the seed migrations (idempotent inserts)
npm run db:local      # apply every checked-in migration to the local miniflare D1
```

Sites applies the checked-in migrations to the production D1 database during deployment, in the
order of `drizzle/meta/_journal.json`. Seed data that depends on a schema change therefore has to
sort *after* it: `0003` (columns and tables) is followed by `0004` (data vocabulary, impact figures),
and `0005` (claim columns) by `0006` (claim signals).

---

## 5. Sources

Configured in [`src/config/sources.ts`](./src/config/sources.ts), seeded into the database, then
editable at runtime from `/admin/sources`. No feed URL is ever hardcoded in business logic.

| Source | Type | Trust | Role |
| --- | --- | --- | --- |
| CCB News — `https://ccb.belgium.be/news.xml` | RSS | Official | national announcements, reports |
| CCB Advisories — `https://ccb.belgium.be/advisories.xml` | RSS | Official | vulnerability warnings → **alerts stream**, not incidents |
| Safeonweb — `https://safeonweb.be/en/rss.xml` | RSS | Official | phishing, fraud, leak warnings → alerts stream |
| ransomware.live — `https://api.ransomware.live/v2` | API | Criminal claim | BE victims only, always `CLAIMED` |
| BleepingComputer | RSS | High | specialised press, filtered by the scoring engine |
| Data News, RTBF Info | RSS | High | Belgian press, disabled by default until tuned |

The CCB advisories feed is also mirrored at `https://cert.be/en/rss`.

**Adding a source** takes no code: `/admin/sources` → fill the form → **Test connection** → save.
The test reports the detected format, the item count and the newest item date. Feed URLs pass the
SSRF guard before being stored.

**Adding a connector** takes one file: implement `FeedConnector` in
`src/lib/feeds/connectors/`, register it in `connectors/index.ts`, and select it on the source.

### ransomware.live and stolen data

The connector deliberately **drops `post_url`** — the leak-site address. The platform stores the
group, the victim, the sector and the dates, and links to the victim's own website. It never links
to, mirrors or republishes stolen data.

---

## 6. Belgium relevance scoring

Sources that do not state a country are graded by the rules in
[`src/config/belgium-keywords.ts`](./src/config/belgium-keywords.ts):

| Rule | Points |
| --- | --- |
| country code explicitly `BE` | +50 |
| Belgian domain (`.be`, `.brussels`, `.vlaanderen`) | +30 |
| Belgian city or region in the title | +25 |
| country name in the title | +20 |
| known Belgian organisation | +15 |
| Belgian city or region in the body | +12 |
| country name in the body | +10 |
| clearly foreign context (no hard evidence) | −25 |

Matching is diacritic-insensitive and word-boundary aware, so `Liege` matches `Liège` while
`Belgiumesque` matches nothing. The breakdown is rendered on every inbox item:

```
85/100  BELGIUM RELEVANCE
  +50  Country BE
  +20  "Belgium" in title
  +15  Known organisation "CCB"
```

Items below `BELGIUM_SCORE_THRESHOLD` (default 25) never reach the inbox. A high score makes an item
a **candidate**, not an incident.

---

## 7. Deduplication

Five levels ([`src/lib/feeds/dedupe/index.ts`](./src/lib/feeds/dedupe/index.ts)):

| Level | Signal | Effect |
| --- | --- | --- |
| 1 | source + external id | discard |
| 2 | canonical URL | discard |
| 3 | normalised-title hash | discard |
| 4 | shared subject words within 3 days | flag `possibleDuplicate` |
| 5 | headline similarity ≥ 60 % | flag `possibleDuplicate` |

Levels 4 and 5 never discard anything: the inbox shows a **Compare** link and merging is a human
decision. "Merge into an existing incident" attaches the item as an additional source rather than
creating a second record.

---

## 8. Scheduled collection

```bash
POST /api/cron/ingest        # Authorization: Bearer $CRON_SECRET   (or ?secret=)
POST /api/cron/ingest?force=1
```

`GET` is accepted too, for schedulers that only issue GET. Recommended interval: **30 minutes**.
Each source is additionally throttled by its own `pollInterval`, so a frequent cron does not
hammer a slow feed.

The worker also exports a `scheduled` handler, and vite.config.ts declares a
30-minute cron trigger, so a Cloudflare deployment collects on its own without
any external scheduler. The HTTP endpoint remains available for platforms that
do not honour the trigger, and for manual runs:

<details>
<summary>Vercel Cron — <code>vercel.json</code></summary>

```json
{ "crons": [{ "path": "/api/cron/ingest", "schedule": "*/30 * * * *" }] }
```
</details>

<details>
<summary>GitHub Actions</summary>

```yaml
on:
  schedule: [{ cron: '*/30 * * * *' }]
jobs:
  ingest:
    runs-on: ubuntu-latest
    steps:
      - run: curl -fsS -X POST -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}" ${{ secrets.SITE_URL }}/api/cron/ingest
```
</details>

<details>
<summary>Manually</summary>

```bash
npm run ingest                    # sources that are due
npm run ingest -- --force         # every enabled source now
npm run ingest:test               # full pipeline, writes nothing
npm run ingest -- --url=https://your-host   # against a deployed instance
```

These drive the endpoint rather than running the pipeline in Node: the database
is reached through the Cloudflare `DB` binding, which only exists inside the
Workers runtime. A server therefore has to be running — `npm run dev` locally.
`CRON_SECRET` is read from `.env.local`.
</details>

A visitor opening a page never triggers collection: public pages are cached and revalidated on a
timer (5–15 minutes depending on the route).

---

## 9. Error handling

Every source is polled in its own `try/catch`. A failure records the message, the HTTP status and
the time on both the run and the source; the other sources keep going. After three consecutive
failures a source is shown as **SOURCE DEGRADED** on the admin dashboard and on the public
`/sources` page.

---

## 10. Security

| Concern | Measure |
| --- | --- |
| SSRF | `lib/security/url-guard.ts` + `safe-fetch.ts` — http/https only, no credentials, no loopback / private / link-local / metadata addresses; named hosts are resolved and checked before every request and redirect |
| Hostile feeds | `lib/security/safe-fetch.ts` — hard timeout, redirect cap, response truncated at `FEED_MAX_BYTES` |
| XSS | feeds are never stored as HTML. `stripHtml` removes every tag (script/style bodies included) and runs twice so double-encoded payloads cannot survive |
| Input validation | Zod on every server action and route handler; unknown enum values are dropped, not passed to SQL |
| SQL injection | Drizzle parameterised queries only |
| Admin access | signed HttpOnly session cookie, `requireAdmin()` re-checked in every page and action, no token reaches the browser |
| Brute force | rate limits on login, search, the cron endpoint and the public error-report form |
| Secrets | environment variables only; `/admin/settings` shows whether a secret is set, never its value |
| Cron | constant-time secret comparison |
| Headers | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` |

The resolved-address check closes the common hostname-to-private-network SSRF path. Connectors also
read bounded, sanitised text only and never execute content returned by a source.

---

## 11. Content policy

The platform does not, and must not:

- host dumps, archives or exfiltrated files;
- publish passwords, credentials or personal data taken from a breach;
- distribute ransomware samples;
- automatically download files from criminal infrastructure;
- publish leak-site addresses or any link facilitating access to stolen data.

Media follow a priority ladder — source image → OpenGraph → organisation logo → favicon →
generated CSS visual. Images are **referenced by URL, never re-hosted**, and no screenshot is taken
from a leak site.

---

## 12. Demonstration data

[`data/fixtures/`](./data/fixtures/) holds a fictional dataset — 15 incidents, 10 organisations,
5 groups, 20 inbox items — so the product is demonstrable when the live sources are unreachable.
Every fixture incident is stored with `isFixture = true` and rendered with a `DEMO DATA` marker.
Their Belgium scores and duplicate flags are produced by the **real** engines at seed time, so the
numbers shown in the admin are genuine output rather than invented values.

Threat-actor names (Qilin, LockBit, Akira, Cl0p, Black Basta) are real, publicly documented brands
used as reference data; the claims attached to them in the fixtures are fictional.

---

## 13. Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | development server |
| `npm run build` / `npm start` | production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit`, strict |
| `npm test` | unit + integration (Vitest) |
| `npm run test:smoke` | boots the dev server and checks 19 routes |
| `npm run db:generate` / `db:seed` | D1 schema and seed migrations |
| `npm run db:local` | apply those migrations to the local dev database |
| `npm run ingest` / `ingest:test` | collection |

---

## 14. Tests

- **Unit** — RSS/Atom normalisation, HTML sanitisation, URL canonicalisation and the SSRF guard,
  hashing, the Belgium scoring rules, all five deduplication levels, OpenGraph extraction, and the
  claim-confidence grid (thresholds, unknown slugs, the not-assessed case), and the i18n layer
  (locale paths, Accept-Language negotiation, dictionary completeness and shape), and the sector
  vocabulary (alias folding, no alias claimed twice, unknown slugs matching nothing), the APD
  parser against a verbatim markup fixture, and the alert layer (HMAC tokens, digest filtering,
  the first-digest window), the NIS2 mapping (every sector decided about, in all three
  languages), the regulator matcher (accents, legal forms, word boundaries, pseudonymised
  decisions), the withdrawn state and the cross-border rules (country codes, when a record
  counts as cross-border, and the refusal to record ownership without a source).
- **Integration** — a real isolated D1-compatible SQLite database: raw item → scoring → dedupe → inbox → promotion →
  publication → statistics → merging a second outlet into an existing incident.
- **Smoke** — boots the production build and asserts status and content on the homepage, the
  listings, the feeds, the 404 path, that `/admin` is protected and that the cron endpoint rejects
  a bad secret. It also exercises combined incident filters and a custom statistics period.

```bash
npm test && npm run build && npm run test:smoke
```

> **Known flake.** On Windows the integration test's vitest worker exits mid-file roughly one run in
> three, reported as `Worker exited unexpectedly` with no assertion failing. It was measured at 5/10
> before any of the recent work, so it is not a regression, and it always dies at the same point —
> after the statistics test, entering the merge test. Neither disposing miniflare, serialising the
> files nor the `threads` pool removed it (the last one traded the crash for a hung process). Re-run
> the suite; a run that reports `79 passed (79)` is a real pass.

---

## 15. Deployment

1. Set `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `CRON_SECRET` in Sites environment variables.
2. Regenerate the seed migration with `npm run db:seed` when fixture data changes.
3. Verify with `npm test && npm run typecheck && npm run build`.
4. Save and deploy the built version with Sites; Sites provisions D1 and applies the migrations.
5. Point a scheduler at `POST /api/cron/ingest` every 30 minutes.

---

## 16. Limitations of this version

- `npm run start` does not work: `vinext start` runs the build under plain Node,
  where the Cloudflare `DB` binding does not exist. There is no local production
  preview either — `wrangler dev` needs a newer `workerd` than the one pinned by
  @cloudflare/vite-plugin. Use `npm run dev`, and Sites for anything real.
- The `headers()` block in next.config.mjs is compiled into the built worker but
  is not applied by the dev server, so security headers are absent locally and
  present in production.
- D1 rejects statements with more than 100 bound parameters. Bulk reads and
  writes are chunked and pages are capped at 90 rows; keep that ceiling in mind
  when adding a query that binds a list.
- Single editor role; `editor` exists in the session type but is not yet differentiated from `admin`.
- Rate limiting is process-local, so it does not span multiple instances.
- The map is a schematic projection, not a tiled basemap — no map provider is configured.
- Sector, city and province are editorial attributions and may be approximate.
- Severity is chosen by hand; there is no automatic scoring of impact.
- The interface is English-only. The code is structured for FR/NL/EN (all labels live in
  `src/types/labels.ts`) but no translation layer is wired up.
- OpenGraph enrichment is capped per run and skipped entirely for leak-site sources.

---

## 17. Languages

The public site is published in **French, Dutch and English**. Belgium has three official
languages, and a platform that names Belgian organisations cannot reasonably address them in one.

Each language has its own path prefix — `/fr/incidents`, `/nl/incidents`, `/en/incidents` — rather
than a cookie or a query flag, so that a record can be linked and cited in the language it was read
in, search engines can cross-reference the three versions with `hreflang`, and **ISR keeps working**
because the locale is part of the cache key. A cookie-driven UI would serve whichever language
rendered first to everyone who hit the cache.

```
src/i18n/config.ts            locales, path helpers, Accept-Language negotiation
src/i18n/dictionaries/*.ts    en.ts is the source of truth; fr.ts and nl.ts are typed against it
src/i18n/vocabulary.ts        the domain vocabulary (claimed / reported / confirmed …)
src/i18n/metadata.ts          canonical + hreflang per page
src/middleware.ts             negotiates and redirects unprefixed paths
```

Three properties are enforced rather than hoped for:

- **A missing translation is a compile error.** `Dictionary` is derived from `en.ts`, and `fr.ts`
  and `nl.ts` are annotated with it. A test also fails on any empty string and on any shape
  divergence, because TypeScript cannot see a translator's leftover placeholder.
- **The locale is a prop, never ambient state.** This runs on Workers, where one isolate serves many
  requests at once; a request-scoped store that turned out not to be request-scoped would serve one
  visitor's language to another, and nothing would throw.
- **The domain vocabulary is separate from interface copy.** "Revendiqué" and "geclaimd" must mean
  exactly what "claimed" means — a record cannot read as more or less certain depending on the
  language chosen.

Negotiation order is: the `NEXT_LOCALE` cookie the switcher writes, then `Accept-Language`, then
English as a neutral fallback. Unprefixed paths redirect with **307**, not 308: the mapping depends
on who is asking and must not be cached as permanent.

**Not translated, by design:** incident titles and descriptions are editorial content written by an
editor in the language of the source, and are shown as written rather than machine-translated. The
admin is English-only — one newsroom, one working language.

**Known gap:** `<html lang>` stays at the fallback value. The root layout sits above the `[locale]`
segment and cannot read it, and reaching for `headers()` there would opt every page out of ISR.
`lang` is set instead on the content wrapper, which is valid HTML and governs the whole subtree for
assistive technology; search engines get the mapping from the `hreflang` alternates each page
declares. Fixing it properly needs multiple root layouts.

---

## 18. The raw claims stream

`/{locale}/claims` publishes leak-site listings that **no editor has reviewed**, as collected.

Publishing them is a deliberate editorial decision: the listings are already public on the
attackers' own infrastructure, so withholding them protects nobody and leaves the people whose data
may be involved with no way to know. Presenting them as raw, labelled, unreviewed claims — rather
than dressing them up as incidents — is the honest middle.

The guardrails live in `src/lib/db/queries/claims.ts` rather than in the page, so they cannot be
lost in a redesign:

- only sources whose trust level is `CRIMINAL_CLAIM`;
- only `NEW` and `REVIEWING` — an item an editor marked `IGNORED` was reviewed and rejected, and
  republishing it as an open claim would misrepresent a decision that was actually made;
- flagged duplicates excluded, so the same accusation is not counted twice;
- **no outbound link and no description**. The row's `url` points at the named organisation's own
  site, which is a non-sequitur beside an unverified accusation; the aggregator's `description` is
  sometimes the group's post text and sometimes the victim's own marketing copy scraped from their
  homepage, with nothing to distinguish the two. The leak-site address is dropped at ingestion and
  never stored at all.

The page sends `noindex` **and** is disallowed in `robots.txt`, and it is absent from the sitemap.
The reasoning is asymmetric: an organisation wrongly named in an unreviewed claim carries the cost
in search results for years, while a reader who wants the stream reaches it from the homepage or the
methodology. Publication is the transparent choice; indexation would be a careless one.

A "reviewed" section lists claims that became incidents, so the stream reads as a queue with an
outlet rather than a dumping ground.

---

## 19. Sectors

`/{locale}/sectors` and `/{locale}/sectors/{slug}`: which parts of the Belgian economy appear in
the records, and what is claimed against each.

`organizations.sector` is free text and had already drifted before these pages existed — the
database holds `Legal services` and `Professional services` where the vocabulary declares one
`Legal & Professional services`, and the ransomware.live connector supplies its own wording again.
Harmless while a sector was a filter chip; **not** harmless once a sector is a URL and a page
claiming to show every incident in it, because two spellings silently become two half-empty pages.

`src/config/sectors.ts` gives each sector a stable slug, its three labels and the aliases seen in
real data. `sectorFromLabel()` folds a stored value onto a slug, `labelsForSector()` expands a slug
back to every spelling for the SQL `in (…)`. Nothing is rewritten in the database: an alias list is
reversible, a migration that guesses is not.

`?sector=` accepts a slug **or** a stored label and resolves both through the vocabulary, so a link
built from either form returns the whole sector. An unrecognised value still falls back to an exact
match, so an editor's new wording filters to itself rather than to nothing. A sector with no
published incident 404s instead of rendering an empty page that would read as "nothing happens
here".

---

## 20. What to do after a breach

`/{locale}/after-a-breach` is the only page here that tells a reader to *do* something, which
changes what it owes them.

Two things are load-bearing:

- **The scope note comes first.** Most records on this platform are claims. Someone arriving from an
  incident page has to be told plainly that a claim about an organisation is not evidence their own
  data moved — sending people to block cards over an unverified listing would be its own harm.
- **Every number was read off the official source, not recalled.** `src/config/breach-response.ts`
  records which source and when, and the page prints that verification date. An emergency number
  that has silently changed is worse than no number.

Verified against Safeonweb/CCB, checkdoc.be, my.police.be and the APD on 2026-09-05: Fraud Stop /
Card Stop **078 170 170**; Docstop **00800 2123 2123** with **+32 2 488 2123** as the fallback when
the freephone is unreachable; `fraud.safeonweb.be` for reporting a scam; Police on Web
(`my.police.be`) for a non-urgent declaration, Belgian eID required, with a dedicated phishing form;
101 / 112 for emergencies; and the APD's three routes — information request, mediation, complaint —
noting that since 1 March 2026 a complaint may be handled as mediation first.

`suspicious@safeonweb.be` is deliberately **absent**. It is widely repeated online and may well
still work, but it is not on the CCB's current pages, and this file does not publish a channel it
could not confirm.

---

## 21. The regulator stream

`/{locale}/regulator` carries decisions of the Belgian Data Protection Authority.

The authority publishes no feed. It does expose the JSON endpoint its own search
page uses — `/citoyen/chercher.json`, advertised in the page as
`data-ajax-search-form` — which answers with `cache-control: max-age=600, public`
and carries `load_more_path` for pagination. Its `html_results` field is a
rendered fragment rather than structured data, so `connectors/apd.ts` parses it,
and `tests/apd.test.ts` holds a verbatim slice of that markup so a redesign on
their side fails a test instead of quietly emptying the page. Their robots.txt
allows this (`Disallow: /_` only) and asks for a five-second crawl delay; the
source polls every six hours.

**These are not incidents**, and the code says so in three places: the source is
configured with `stream: 'regulator'` rather than `alerts`, the connector sets
`suggestedIncidentType: null` so no type-based promotion shortcut can pick it up,
and the page leads with a note explaining that a decision is an enforcement
outcome — often years later, frequently about something that was never a breach.

---

## 22. Email alerts

`/{locale}/watchlist`, with `/confirm` and `/unsubscribe` beside it.

A platform about data protection cannot have a careless signup, so:

- **Double opt-in.** A row is `PENDING` and nothing but the confirmation is ever
  sent to it. The confirmation token is stored as a SHA-256 hash and cleared on
  use, so a link leaked from a mailbox cannot be replayed.
- **The unsubscribe token is derived, not stored.** Every digest has to carry a
  working link months after confirmation, so a stored random token would have to
  sit in the clear — a working "unsubscribe anyone" capability in any dump. It is
  an HMAC of the row id under `AUTH_SECRET` instead, verified in constant time,
  and nothing about it is in the database.
- **The form is not an oracle.** It never reveals whether an address is already
  subscribed, and a filled honeypot gets the same answer a person would.
- **Minimal data, with an expiry.** Address, language, preferences. No name, no
  IP, no tracking pixel. Unconfirmed rows are deleted after fourteen days;
  unsubscribed rows are kept so a re-subscription must go through opt-in again.
- **Every message carries RFC 8058 one-click unsubscribe**, and acting on GET is
  safe because the token is an HMAC.

Delivery goes through a provider's HTTPS API — Workers cannot open an SMTP
socket. Resend is implemented; swapping it means one object with the same shape.
**With no provider configured the mailer reports failure rather than succeeding**,
the form is disabled with a notice, and `/api/cron/alerts` returns
`mailerConfigured: false`. A no-op that returned ok would log "sent 40 emails" on
a system that sent none.

The filter that decides who gets told what lives in `lib/alerts/filter.ts`, apart
from the database and the mailer, so it can be tested without booting either —
a bug there sends person A a record that only matched person B's filters.

```bash
curl -X POST -H "Authorization: Bearer $CRON_SECRET" \
     "https://your-host/api/cron/alerts?frequency=DAILY"
```

---

## 23. The editorial trail

Records gain dated follow-up entries — `UPDATE`, `CORRECTION`, `CLARIFICATION`,
`RESPONSE` — rendered on the incident page under the summary.

A correction is **not** an edit. Silently rewriting a page that named an
organisation erases the fact that it was described wrongly for a while, so a
correction is appended and the original text stays where it was. `RESPONSE`
carries the organisation's own words and is toned differently, so a reader can
tell who is speaking without reading to the end.

The newest entry also drives `dateModified` in the page's structured data, so a
syndicated copy shows the record actually moved.

---

## 24. NIS2

`/{locale}/nis2`, plus a note on every incident and sector page whose sector is
listed in an annex of Directive (EU) 2022/2555.

The tag is about the **sector**, and every label says so. It cannot be about the
organisation: scope is decided per entity by the size-cap rule (Article 2 §1
with Recommendation 2003/361/EC) plus a set of exceptions that catch small
entities anyway, and Belgium's register of entities registered with the CCB is
not public. We know the sector we recorded. We do not know an organisation's
headcount, its turnover, or whether the CCB has it on a list — so the caveat
travels with the badge rather than living one click away.

`coverage` carries the second problem. Annex II "Manufacturing" is not all
manufacturing but a handful of named divisions; Annex II "Research" is research
organisations and, by Recital 36, explicitly not education as such. `PARTIAL`
says the annex names sub-activities narrower than the sector we store, and the
page prints which ones.

Sectors that are **not** in an annex are listed too, each with its reason, and
`tests/nis2.test.ts` fails if any sector appears in neither list. A sector
nobody looked at must not be able to answer "not covered by NIS2" — that answer
is a claim, and an accidental one is exactly the kind this platform cannot make.

The page also carries what Belgium added: transposition by the law of 26 April
2024, in force since 18 October 2024, the CCB as national authority, and the
24 h / 72 h / one-month reporting clock — which is itself part of why a public
record can appear long before an organisation says anything.

---

## 25. Regulator publications on a record

Records can carry decisions of the Data Protection Authority, attached by an
editor. Three properties matter more than the feature:

- **Nothing is inferred.** `lib/editorial/regulator-match.ts` proposes
  candidates by matching the organisation's name — with and without its legal
  form, accent-folded, on word boundaries so "Acme" never matches "Acmecorp" —
  and stops there. Names under four characters are dropped, because a
  three-letter acronym appears inside ordinary legal prose often enough to
  suggest a link for nearly every record.
- **The relation is part of the claim.** `SAME_ORGANISATION` is the default and
  the honest reading of a name match: a data-protection decision is usually
  about a marketing list or a refused access request, not about the breach we
  recorded. `SAME_CASE` is a separate, deliberate assertion. There is no
  "notified" relation, because Article 33 notifications are not published and
  nothing in a public feed could support that claim.
- **Absence means nothing, and the page says so.** Run against the live corpus,
  the matcher returned **0 suggestions across 15 organisations and 24 real
  publications** — the authority pseudonymises almost everything it publishes.
  That is why the back office also offers a plain manual attach: a panel that
  only offered suggestions would be a feature that never fires.

---

## 26. Withdrawing a record

`REDACTED` is a publication status, and it is not deletion.

A record that named an organisation and turned out to be wrong, or that a court
told us to take down, cannot simply vanish: the page has been linked, quoted and
cached, and a 404 tells a reader arriving from one of those links only that we
would rather they had not come. So the URL survives and answers **200** with a
tombstone that gives the reason, the date, and a public note.

What it stops being is findable. Every query on this platform filters
`status = 'PUBLISHED'`, so a withdrawn record leaves listings, statistics,
search, the map, the sitemap, the feed and the mail digests at once, without any
of them needing to know the state exists. Verified locally: 200 on its own
address, 404 on a genuinely missing one, `noindex, nofollow`, and the
organisation's name absent from the tombstone, the listing, the home page, the
sitemap, the RSS feed, the map, the statistics and the search API.

Three details are deliberate:

- **The reason is required.** `REDACTED` is unreachable from the status
  dropdown — `EDITABLE_INCIDENT_STATUSES` excludes it and the save schema
  rejects it — so the only path is the action that demands a reason and a note.
  A tombstone that announces a withdrawal and declines to explain it reads
  exactly like a withdrawal made to please whoever complained loudest.
- **No withdrawn content is shown.** Not the title, not the summary, not the
  organisation, not the sources, and not the editorial trail: the trail is our
  own words *about* the record and can restate precisely what was taken down.
  It stays in the database, where accountability lives.
- **Restoring lands in DRAFT.** Putting text back on the public site in one
  click, when somebody judged it wrong enough to remove, is not a thing this
  admin can do.

---

## 27. Cross-border ownership

`/{locale}/cross-border`, plus a note on any record whose organisation belongs
to a group outside Belgium.

Belgium is a small open economy: many of its largest employers are subsidiaries
of a French, Dutch, German or Luxembourgish group. That changes what a record
means. An extortion group lists the brand it recognises, not the legal entity it
breached — so a listing naming a group with a Belgian arm is not evidence that
Belgian data was taken, and a listing naming the Belgian entity is not evidence
that the rest of the group was spared.

So a record carries `entityScope`, a separate axis from the verification status:

| value | meaning |
| --- | --- |
| `BELGIAN_ENTITY` | the source named the Belgian entity itself |
| `GROUP` | the source named the group, or an entity of it abroad |
| *null* | nobody has decided |

Null is a real answer, not an absence — the label reads "not decided", it gets
its own grey bar in the chart, and the admin dropdown defaults to it. Guessing
between a subsidiary and its group is precisely the assumption the field exists
to stop.

**Ownership is never inferred.** `organizations.parentName` comes with a
country and a source URL or it is refused: `resolveParent()` in
`lib/editorial/cross-border.ts` returns `SOURCE_REQUIRED`, `COUNTRY_REQUIRED`,
`COUNTRY_INVALID` or `SOURCE_REJECTED` rather than saving a claim about who owns
a named company on nothing but an editor's memory. Removing the parent clears
the country and the source with it, so the database never describes a group the
record no longer names. The rule lives outside the server action so it is tested
without an admin session.

Country names come from `Intl.DisplayNames` rather than a hand-kept table —
three hundred names, three times, going stale — wrapped so a runtime without
region data degrades to the bare code instead of throwing mid-render. Verified
on workerd: the French page reads "Pays-Bas", the Dutch one "Nederland".

The page says what its own counts are not. Ownership is recorded by hand, only
for organisations somebody looked up, so the figures describe the records where
the question was asked — not Belgian industry. A record with no parent is
usually a record nobody has checked yet, and the page says so rather than
letting the reader infer an independent company.

---

## 28. Roadmap

**V1.1** — email / Telegram / Discord / webhook notifications, shared
rate-limit store.
**V1.2** — user accounts, watchlists, followed organisations.
**V1.3** — public API.
**V2** — AI for classification, entity extraction, summarisation, correlation, better duplicate
detection and translation.
**V3** — enriched threat intelligence, automated reports, enterprise API, scoring, personalised
alerting.

The architecture is prepared for these — connectors are pluggable, the editorial state machine is
explicit, and every figure is computed from the database — but none of them are implemented.

---

## 29. Editorial commitment

BelgianBreaches documents incidents, their sources and their verification status. It does not
republish stolen data. Corrections are handled by a human editor through
[`/report-error`](http://localhost:3000/report-error) and every editorial change is written to an
audit log.
