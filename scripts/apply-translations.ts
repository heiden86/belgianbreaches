/**
 * Load the hand-written French and Dutch of the imported register into the
 * incidents' `translations` column.
 *
 * The register publishes in English and the readers are Belgian, so a French
 * page carried French chrome around an English account of what happened. The
 * translations live in data/translations/fm-register.json rather than in the
 * database alone: they are editorial text, they were written by hand, and a
 * reviewer should be able to read them in a diff rather than in a migration.
 *
 * What is translated by hand, and what is composed here:
 *
 *   - summaries  — every one written out, keyed by the last eight characters
 *                  of the incident id.
 *   - caveats    — written out once per distinct English caveat and reused,
 *                  because fifty records carry the same CCB sentence.
 *   - descriptions — composed. Every description in this register is the
 *                  summary verbatim, optionally followed by a blank line and
 *                  labelled facts ("Attacker: Qilin; Customers hit: Bol").
 *                  Translating them by hand would mean writing each summary
 *                  twice and inviting the two copies to drift.
 *
 * Proper nouns are left exactly as the register wrote them. The one exception
 * is the "X municipality" pattern, which is half-translated English rather
 * than a name: it becomes "commune de X" and "gemeente X". Anything else —
 * company names, intermunicipal bodies, attacker handles — stays verbatim,
 * because guessing at sixty Belgian place names is how a register starts
 * saying things its sources did not.
 *
 * Idempotent: run it as often as you like. It only writes rows whose stored
 * translation differs from what the file now says.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { eq, isNotNull } from 'drizzle-orm';

import { getDb } from '../src/lib/db/client';
import { incidents } from '../src/lib/db/schema';
import { sourceFingerprint } from '../src/lib/editorial/localize';

interface Pair {
  fr: string;
  nl: string;
  /**
   * Fingerprint of the English this pair was translated from. Enforced, not
   * advisory: if the record's text has moved on, the translation is stale and
   * is not written. Established once with --adopt; after that a mismatch is a
   * record somebody edited, and it needs a human, not a re-stamp.
   */
  source?: string;
}
interface Doc {
  labels: Record<string, Record<string, string>>;
  terms: Record<string, Record<string, string>>;
  places: Record<string, Record<string, string>>;
  caveats: Record<string, Pair>;
  summaries: Record<string, Pair>;
}

const LOCALES = ['fr', 'nl'] as const;
type Loc = (typeof LOCALES)[number];

const FILE = resolve(process.cwd(), 'data/translations/fm-register.json');
const doc: Doc = JSON.parse(readFileSync(FILE, 'utf8'));

/** Record the current English as each translation's source. First run only. */
const ADOPT = process.argv.includes('--adopt');

/**
 * Turn the English scaffolding around a proper noun into the reader's, without
 * touching the noun itself.
 *
 * Three things happen here, and nothing else:
 *   - "Aalter municipality" and "City of Ieper" are English constructions, not
 *     names, so they become "commune d'Aalter" and "ville d'Ypres".
 *   - A handful of Flemish municipalities have a current French name that a
 *     francophone reader expects: Ieper is Ypres, Temse is Tamise. Only
 *     established, still-used forms are mapped; archaic ones are not, and the
 *     Dutch side maps nothing because the register already wrote Dutch names.
 *     Without this the composed lists said "Ieper" while the summary above
 *     them said "Ypres", in the same record.
 *   - Parentheses that describe rather than name ("learning platform") are
 *     translated; parentheses holding a product ("Canvas") are left alone.
 */
function frenchName(name: string): string {
  return doc.places.fr?.[name] ?? name;
}

function placeNames(text: string, locale: Loc): string {
  let out = text;

  out = out.replace(/\b([A-Z][^,;()]*?) municipality\b/g, (_m, name: string) => {
    if (locale === 'nl') return `gemeente ${name}`;
    const fr = frenchName(name);
    return /^[AEIOUYÉÈÊ]/i.test(fr) ? `commune d'${fr}` : `commune de ${fr}`;
  });

  out = out.replace(/\bCity of ([^,;()]+)/g, (_m, name: string) => {
    if (locale === 'nl') return `stad ${name}`;
    const fr = frenchName(name);
    return /^[AEIOUYÉÈÊ]/i.test(fr) ? `ville d'${fr}` : `ville de ${fr}`;
  });

  out = out.replace(/\(([^)]+)\)/g, (match, inner: string) => {
    const term = doc.terms[locale]?.[inner];
    return term ? `(${term})` : match;
  });

  return out;
}

/**
 * The labelled tail of a description, translated label by label.
 * Returns null when the tail holds a label this script does not know, so an
 * unrecognised one surfaces as a warning instead of being served in English.
 */
function translateTail(tail: string, locale: Loc): string | null {
  const parts = tail.split('; ');
  const out: string[] = [];
  for (const part of parts) {
    const at = part.indexOf(': ');
    if (at === -1) return null;
    const label = part.slice(0, at);
    const value = part.slice(at + 2);
    const translated = doc.labels[locale]?.[label];
    if (!translated) return null;
    const separator = locale === 'fr' ? ' : ' : ': ';
    out.push(`${translated}${separator}${placeNames(value, locale)}`);
  }
  return out.join(' ; ');
}

/**
 * Serialise with sorted keys, so "has this changed" means what it says.
 *
 * Postgres stores jsonb with its own key order, so an object read back is
 * rarely byte-identical to the one written even when nothing about it differs.
 * Comparing raw JSON.stringify made every run rewrite all 193 rows and report
 * them as updated, which is both churn and a lie in the output.
 */
function stable(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`).join(',')}}`;
}

async function main(): Promise<void> {
  const db = await getDb();
  const rows = await db
    .select({
      id: incidents.id,
      status: incidents.status,
      shortDescription: incidents.shortDescription,
      description: incidents.description,
      sourceCaveat: incidents.sourceCaveat,
      translations: incidents.translations,
    })
    .from(incidents)
    .where(isNotNull(incidents.importFingerprint));

  let written = 0;
  let unchanged = 0;
  let adopted = 0;
  const missingSummary: string[] = [];
  const missingCaveat = new Set<string>();
  const unknownTail: string[] = [];
  const withdrawn: string[] = [];
  const drifted: string[] = [];

  for (const row of rows) {
    // A record an editor withdrew or has not published keeps its own text.
    // Writing translations onto it would be the same mistake the importer was
    // taught not to make: a second write path quietly going round the first.
    if (row.status !== 'PUBLISHED') {
      withdrawn.push(row.id);
      continue;
    }

    const key = row.id.slice(-8);
    const summary = doc.summaries[key];
    if (!summary) {
      missingSummary.push(row.id);
      continue;
    }

    const fingerprint = sourceFingerprint([
      row.shortDescription,
      row.description,
      row.sourceCaveat,
    ]);
    if (!summary.source) {
      if (!ADOPT) {
        drifted.push(`${row.id}: no recorded source (run once with --adopt)`);
        continue;
      }
      summary.source = fingerprint;
      adopted += 1;
    } else if (summary.source !== fingerprint) {
      // The English changed after this translation was written. Re-stamping it
      // would serve a reader the figure an editor had already corrected.
      drifted.push(`${row.id}: source text changed since translation`);
      continue;
    }

    const next: Record<string, Record<string, string>> = {};
    for (const locale of LOCALES) {
      const entry: Record<string, string> = { shortDescription: summary[locale] };

      if (row.sourceCaveat) {
        const caveat = doc.caveats[row.sourceCaveat];
        if (caveat) entry.sourceCaveat = caveat[locale];
        else missingCaveat.add(row.sourceCaveat);
      }

      if (row.description) {
        if (row.description === row.shortDescription) {
          entry.description = summary[locale];
        } else if (row.description.startsWith(`${row.shortDescription}\n\n`)) {
          const tail = row.description.slice(row.shortDescription.length + 2);
          const translatedTail = translateTail(tail, locale);
          if (translatedTail === null) unknownTail.push(`${row.id}: ${tail.slice(0, 60)}`);
          else entry.description = `${summary[locale]}\n\n${translatedTail}`;
        } else {
          // The description is not the summary plus a labelled tail, so there
          // is nothing to compose from. Leaving it out means the reader gets
          // the English, which is worse than French but better than a guess.
          unknownTail.push(`${row.id}: shape not recognised`);
        }
      }

      entry.source = fingerprint;
      next[locale] = entry;
    }

    const merged = { ...(row.translations ?? {}), ...next };
    if (stable(merged) === stable(row.translations ?? {})) {
      unchanged += 1;
      continue;
    }
    await db.update(incidents).set({ translations: merged }).where(eq(incidents.id, row.id));
    written += 1;
  }

  if (adopted > 0) {
    writeFileSync(FILE, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
    console.log(`[i18n] recorded the source text of ${adopted} translation(s) — commit the file`);
  }

  console.log(`[i18n] ${rows.length} imported records`);
  console.log(`[i18n] ${written} updated, ${unchanged} already current`);
  if (withdrawn.length > 0) {
    console.log(`[i18n] ${withdrawn.length} record(s) skipped: withdrawn or unpublished`);
  }
  if (drifted.length > 0) {
    console.log(`[i18n] ${drifted.length} translation(s) held back — the record was edited:`);
    for (const d of drifted.slice(0, 10)) console.log(`         ${d}`);
  }
  if (missingSummary.length > 0) {
    console.log(`[i18n] ${missingSummary.length} record(s) with no summary translation:`);
    for (const id of missingSummary.slice(0, 10)) console.log(`         ${id}`);
  }
  if (missingCaveat.size > 0) {
    console.log(`[i18n] ${missingCaveat.size} caveat(s) with no translation:`);
    for (const c of [...missingCaveat].slice(0, 10)) console.log(`         ${c.slice(0, 80)}`);
  }
  if (unknownTail.length > 0) {
    console.log(`[i18n] ${unknownTail.length} description(s) left in English:`);
    for (const u of unknownTail.slice(0, 10)) console.log(`         ${u}`);
  }
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
