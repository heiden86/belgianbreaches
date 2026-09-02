# Editorial workflow

The rule that governs everything below: **collection is automatic, publication is not.**
Nothing reaches the public site without a human decision.

## 1. Triage — `/admin/inbox`

Each card shows the title, the source, the collection time, the extracted text, the domain, the
country when known, the keywords that fired, the deterministic Belgium score with its full
breakdown, and a duplicate warning when one applies.

Filters: status, source, and “possible duplicates”. The default view is untreated items
(`NEW` + `REVIEWING`).

Actions:

| Action | Effect |
| --- | --- |
| **Review** | opens the item and the promote form |
| **Ignore** | `IGNORED` — not relevant right now, kept for reference |
| **Not relevant** | `IRRELEVANT` — permanently out of scope |
| **Delete** | removes the row entirely (audited) |

Reading the score before anything else is the fastest filter: an item at 100/100 with
`+50 Country BE` is about Belgium beyond doubt; one at 25/100 with a single `cityInTitle` hit needs
a look at the actual article.

## 2. Promotion — raw item → incident

Open an item and complete the form. It arrives pre-filled from the payload:

- **Type** is guessed from the source and from vocabulary in the text.
- **Verification** is set from the source's trust level and is the field to think hardest about.
- **Organisation** and **Threat actor** are created if they do not already exist — check the
  spelling against `/admin/organisations` first so you do not fork an entity.
- **City / province / coordinates** put the incident on the map. Leaving them empty is fine; the
  incident simply will not appear on `/map`.

Leave **Publish immediately** unchecked to create a draft and finish the write-up in
`/admin/incidents/[id]`.

### The one rule that must not bend

An item from a leak-site aggregator arrives as `CLAIMED`. Do not set it to `CONFIRMED` because the
claim looks convincing, because the group is usually accurate, or because other outlets repeated
it. `CONFIRMED` requires the organisation, an authority or another official source to have
confirmed the incident — and that source must be attached to the record.

If the organisation denies it, use `DISPUTED` and attach the denial.

## 3. Merging — several outlets, one event

When two or three articles cover the same event, do not create two incidents. Open the second item
and use **Merge into an existing incident**: it is attached as an additional source and marked
`MERGED`. The incident's source count rises, which is exactly the signal a reader uses to judge how
well corroborated a record is.

Levels 4 and 5 of the deduplicator pre-flag these for you — look for the **Possible duplicate**
warning and its **Compare** link.

## 4. Editing — `/admin/incidents/[id]`

Everything is revisable: title, summary, type, verification, severity, organisation, actor,
location, dates, claimed volume, impacted services, tags, publication state.

Sources are managed on the same page. Add one with its title, URL, confidence level and publication
date. The URL passes the SSRF guard, so `file://`, loopback and private addresses are refused.

Publishing is `Publication state → PUBLISHED`. `publishedAt` is stamped on first publication and
preserved afterwards, so re-editing a published record does not reorder the feed.

## 5. Corrections

Reports submitted through the public `/report-error` form land in the audit log with
`action = error_report`, the incident slug, the category and the message. Review `/admin/audit`
regularly.

When a report is valid:

1. correct the record, or set it to `DISPUTED` and attach the contesting source;
2. if the claim turns out to be false, archive or delete the incident;
3. the change is written to the audit log automatically.

## 6. What never gets published

- exfiltrated files, dumps, credentials, personal data from a breach;
- leak-site addresses or any link that eases access to stolen data;
- screenshots taken from criminal infrastructure;
- an organisation presented as compromised solely because it is named in a general article.

## 7. Daily rhythm

1. `/admin` — check for **SOURCE DEGRADED** and the number of items waiting.
2. `/admin/inbox` — triage newest first; ignore or reject aggressively, the score does most of the work.
3. Promote what matters; draft first when the story is still moving.
4. `/admin/inbox?duplicates=1` — resolve flagged duplicates by merging.
5. `/admin/audit` — read incoming error reports.
