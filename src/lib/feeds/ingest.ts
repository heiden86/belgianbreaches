import {
  completeIngestionRun,
  getSourceById,
  listDueSources,
  listSources,
  recordSourceOutcome,
  startIngestionRun,
} from '@/lib/db/queries/sources';
import {
  findExistingExternalIds,
  insertRawItems,
  recentItemsForDedupe,
  type RawItemInput,
} from '@/lib/db/queries/raw-items';
import { buildContext, getConnector } from '@/lib/feeds/connectors';
import { detectDuplicate, toCandidate, type DedupeCandidate } from '@/lib/feeds/dedupe';
import { log } from '@/lib/feeds/logger';
import { normalizeAll } from '@/lib/feeds/normalize';
import { isBelgiumCandidate, scoreBelgiumRelevance } from '@/lib/feeds/scoring/belgium-score';
import { fetchOpenGraph, openGraphEnabled } from '@/lib/media/opengraph';
import { randomId } from '@/lib/utils/hash';
import type { IngestionStatus, NormalizedFeedItem, Source } from '@/types';

/**
 * The ingestion pipeline (spec §7, §8, §35, §36).
 *
 *   connector → normalise → Belgium filter → dedupe → RAW INBOX
 *
 * Each source is polled independently inside its own try/catch: one failing
 * feed records an error and never stops the others.
 */

export interface SourceIngestResult {
  sourceId: string;
  sourceSlug: string;
  status: IngestionStatus;
  fetched: number;
  created: number;
  duplicates: number;
  filtered: number;
  errors: number;
  errorMessage: string | null;
  durationMs: number;
}

export interface IngestOptions {
  /** Poll every enabled source instead of only those past their interval. */
  force?: boolean;
  /** Run the whole pipeline but write nothing (used by `npm run ingest:test`). */
  dryRun?: boolean;
  /** Restrict the run to one source slug. */
  onlySlug?: string;
  /** Skip OpenGraph enrichment even when it is enabled by env. */
  skipEnrichment?: boolean;
}

export async function runIngestion(options: IngestOptions = {}): Promise<SourceIngestResult[]> {
  const sources = options.onlySlug
    ? (await listSources()).filter((s) => s.slug === options.onlySlug)
    : options.force
      ? (await listSources({ enabledOnly: true })).filter((s) => s.connector !== 'manual')
      : await listDueSources();

  const results: SourceIngestResult[] = [];
  for (const source of sources) {
    results.push(await ingestSource(source, options));
  }

  log.info({
    event: 'ingestion_cycle',
    sources: results.length,
    created: results.reduce((sum, r) => sum + r.created, 0),
    duplicates: results.reduce((sum, r) => sum + r.duplicates, 0),
    errors: results.filter((r) => r.status === 'ERROR').length,
    dryRun: Boolean(options.dryRun),
  });

  return results;
}

export async function ingestSourceById(
  sourceId: string,
  options: IngestOptions = {},
): Promise<SourceIngestResult> {
  const source = await getSourceById(sourceId);
  if (!source) throw new Error(`Unknown source ${sourceId}`);
  return ingestSource(source, options);
}

export async function ingestSource(
  source: Source,
  options: IngestOptions = {},
): Promise<SourceIngestResult> {
  const started = Date.now();
  const run = options.dryRun ? null : await startIngestionRun(source.id);

  const base: SourceIngestResult = {
    sourceId: source.id,
    sourceSlug: source.slug,
    status: 'SUCCESS',
    fetched: 0,
    created: 0,
    duplicates: 0,
    filtered: 0,
    errors: 0,
    errorMessage: null,
    durationMs: 0,
  };

  try {
    const connector = getConnector(source.connector);
    if (!connector) throw new Error(`No connector registered for "${source.connector}"`);

    const payloads = await connector.fetchItems(buildContext(source));
    base.fetched = payloads.length;

    const normalized = normalizeAll(payloads);
    const candidates = (await recentItemsForDedupe()).map(toCandidate);
    const seenExternalIds = await findExistingExternalIds(
      source.id,
      normalized.map((item) => item.externalId),
    );

    const bypassFilter = source.config?.bypassBelgiumFilter === true;
    const toInsert: RawItemInput[] = [];
    const enrichment = { budget: enrichmentBudget(source, options) };

    for (const item of normalized) {
      if (seenExternalIds.has(item.externalId)) {
        base.duplicates += 1;
        continue;
      }

      const scored = scoreBelgiumRelevance({
        title: item.title,
        description: item.description,
        content: item.content,
        domain: item.domain,
        countryCode: item.countryCode,
      });

      if (!bypassFilter && !isBelgiumCandidate(scored.score)) {
        base.filtered += 1;
        continue;
      }

      const verdict = detectDuplicate({ ...item, sourceId: source.id }, candidates);
      if (verdict.isDuplicate) {
        base.duplicates += 1;
        continue;
      }

      const row = await buildRow(source, item, scored, verdict, options, enrichment);
      toInsert.push(row);
      candidates.push(rowToCandidate(row));
    }

    if (!options.dryRun && toInsert.length > 0) {
      const created = await insertRawItems(toInsert);
      base.created = created.length;
      base.duplicates += toInsert.length - created.length;
    } else if (options.dryRun) {
      base.created = toInsert.length;
    }

    base.durationMs = Date.now() - started;
    if (!options.dryRun) {
      await recordSourceOutcome(source.id, { ok: true });
      if (run) {
        await completeIngestionRun(run.id, {
          status: 'SUCCESS',
          itemsFetched: base.fetched,
          itemsCreated: base.created,
          duplicates: base.duplicates,
          errors: 0,
          durationMs: base.durationMs,
        });
      }
    }

    log.info({
      event: 'feed_ingestion',
      source: source.slug,
      duration: base.durationMs,
      fetched: base.fetched,
      created: base.created,
      duplicates: base.duplicates,
      filtered: base.filtered,
    });

    return base;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    base.status = 'ERROR';
    base.errors = 1;
    base.errorMessage = message;
    base.durationMs = Date.now() - started;

    if (!options.dryRun) {
      await recordSourceOutcome(source.id, { ok: false, errorMessage: message });
      if (run) {
        await completeIngestionRun(run.id, {
          status: 'ERROR',
          itemsFetched: base.fetched,
          itemsCreated: 0,
          duplicates: base.duplicates,
          errors: 1,
          errorMessage: message,
          durationMs: base.durationMs,
        });
      }
    }

    log.error({ event: 'feed_ingestion_failed', source: source.slug, error: message });
    return base;
  }
}

/**
 * How many OpenGraph lookups a single source run may perform.
 *
 * Enrichment costs one HTTP request per item, so an unbounded budget turns a
 * 170-item feed into a multi-minute run — well past what a cron invocation can
 * afford. Leak-site aggregators get a budget of zero on top of that: their
 * "page" is the victim's own website, and probing it is both slow and not
 * something this platform should be doing.
 */
function enrichmentBudget(source: Source, options: IngestOptions): number {
  if (options.skipEnrichment || options.dryRun || !openGraphEnabled()) return 0;
  if (source.trustLevel === 'CRIMINAL_CLAIM') return 0;
  const configured = Number(process.env.FEED_ENRICHMENT_BUDGET);
  return Number.isFinite(configured) && configured >= 0 ? configured : 25;
}

async function buildRow(
  source: Source,
  item: NormalizedFeedItem,
  scored: ReturnType<typeof scoreBelgiumRelevance>,
  verdict: ReturnType<typeof detectDuplicate>,
  options: IngestOptions,
  enrichment: { budget: number },
): Promise<RawItemInput> {
  let imageUrl = item.imageUrl ?? null;

  // Best-effort only: a slow or hostile page must never fail the whole item,
  // so failures fall through with a null image.
  if (!imageUrl && enrichment.budget > 0) {
    enrichment.budget -= 1;
    try {
      const og = await fetchOpenGraph(item.url);
      imageUrl = og.image ?? og.favicon;
    } catch {
      imageUrl = null;
    }
  }

  return {
    id: randomId('raw'),
    sourceId: source.id,
    externalId: item.externalId,
    title: item.title,
    description: item.description ?? null,
    content: item.content ?? null,
    url: item.url,
    canonicalUrl: item.canonicalUrl,
    author: item.author ?? null,
    publishedAt: item.publishedAt ?? null,
    discoveredAt: new Date(),
    imageUrl,
    domain: item.domain,
    language: item.language ?? source.language,
    countryCode: item.countryCode ?? null,
    rawPayload: item.raw,
    normalizedTitle: item.normalizedTitle,
    contentHash: item.contentHash,
    belgiumScore: scored.score,
    scoreReasons: scored.reasons,
    matchedKeywords: scored.matchedKeywords,
    status: 'NEW',
    possibleDuplicate: verdict.possibleDuplicate,
    duplicateOfId: verdict.duplicateOfId,
    duplicateReason: verdict.reason,
    incidentId: null,
  };
}

function rowToCandidate(row: RawItemInput): DedupeCandidate {
  return {
    id: row.id,
    sourceId: row.sourceId,
    externalId: row.externalId,
    canonicalUrl: row.canonicalUrl,
    contentHash: row.contentHash,
    normalizedTitle: row.normalizedTitle,
    publishedAt: row.publishedAt,
    discoveredAt: row.discoveredAt,
  };
}
