# Adding a source

Two paths, depending on whether the feed speaks a format the platform already understands.

## 1. An RSS or Atom feed — no code

1. Sign in and open `/admin/sources`.
2. Fill the **New source** form:

   | Field | Notes |
   | --- | --- |
   | Name | shown on `/sources` and in the inbox |
   | Type | `rss` |
   | Connector | `RSS / Atom` |
   | Feed URL | validated by the SSRF guard before it is stored |
   | Language / Country | applied to every item the source yields when the feed omits them |
   | Trust level | drives the default verification status of anything derived from it |
   | Poll interval | minutes; the cron respects it per source |

3. Press **Test connection**. A healthy feed returns:

   ```
   Connection successful
   Feed detected: RSS 2.0
   17 items available
   Latest: 02 SEP 2026 18:42 UTC
   ```

4. Save, then press **Sync now** to pull immediately.

### Trust level and verification

| Trust level | Default verification of a promoted item |
| --- | --- |
| `OFFICIAL` | `CONFIRMED` |
| `HIGH` / `MEDIUM` / `LOW` | `REPORTED` |
| `CRIMINAL_CLAIM` | `CLAIMED` — and the promote form warns before allowing `CONFIRMED` |

### Routing a source to the alerts stream

National advisories are warnings about products, not incidents affecting a named Belgian
organisation. Give the source a `config` of `{"stream": "alerts"}` (and optionally
`{"bypassBelgiumFilter": true}` so official Belgian advisories skip the relevance gate). Items then
appear on `/alerts` instead of competing for attention in the incident inbox.

`config` is a JSON column; set it in the seed definition (`src/config/sources.ts`) or directly in
the database. The admin form does not expose it yet.

## 2. A new format — one file

Implement `FeedConnector` from `src/types/feeds.ts`:

```ts
export interface FeedConnector {
  id: string;
  name: string;
  type: 'rss' | 'api' | 'json' | 'manual';
  testConnection(ctx: ConnectorContext): Promise<ConnectionResult>;
  fetchItems(ctx: ConnectorContext): Promise<RawFeedPayload[]>;
}
```

Rules the pipeline relies on:

- **Fetch only through `safeFetch`.** It applies the SSRF guard, the timeout, the redirect cap and
  the response-size ceiling. Never call `fetch` directly.
- **Return raw payloads, not database rows.** Normalisation, scoring, deduplication and persistence
  all happen downstream in `src/lib/feeds/ingest.ts`.
- **Read configuration from `ctx`**, not from `process.env` at module scope, so the source row stays
  authoritative and the admin can change it without a redeploy.
- **Throw on failure.** The ingest loop catches it, records the error against that source only, and
  continues with the others.
- **Never emit a link to stolen data.** If the upstream payload carries a leak-site URL, drop it —
  see the `post_url` handling in `connectors/ransomware-live.ts`.

Then register it:

```ts
// src/lib/feeds/connectors/index.ts
const REGISTRY = new Map<string, FeedConnector>([
  [rssConnector.id, rssConnector],
  [ransomwareLiveConnector.id, ransomwareLiveConnector],
  [myConnector.id, myConnector],          // ← here
  [manualConnector.id, manualConnector],
]);
```

Add it to the `CONNECTORS` list in `src/components/admin/source-forms.tsx` so it appears in the
dropdown, and — if it should exist on a fresh install — to `DEFAULT_SOURCES` in
`src/config/sources.ts`.

## 3. Tuning what gets through

If a new source floods the inbox with irrelevant items, tune the rules rather than the code:

- add exclusion terms to `FOREIGN_CONTEXT_KEYWORDS` in `src/config/belgium-keywords.ts`;
- add the organisations you care about to `INSTITUTION_KEYWORDS`;
- raise `BELGIUM_SCORE_THRESHOLD` in the environment;
- or disable the source and re-enable it once the rules are right.

Every change is visible immediately in the score breakdown on each inbox item, so you can see
exactly which rule fired.
