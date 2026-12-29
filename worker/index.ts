import {
  DEFAULT_DEVICE_SIZES,
  DEFAULT_IMAGE_SIZES,
  handleImageOptimization,
} from 'vinext/server/image-optimization';
import handler from 'vinext/server/app-router-entry';

interface AssetFetcher {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetFetcher;
  DB: unknown;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

interface ScheduledEvent {
  cron: string;
  scheduledTime: number;
}

const worker = {
  /**
   * Scheduled collection (spec §35).
   *
   * The cron trigger is declared in vite.config.ts — and this platform has not
   * been firing it: production went three and a half months without a single
   * collection while the page said "EN DIRECT". Collection therefore also runs
   * off real traffic (see lib/feeds/auto-ingest.ts); this handler stays so the
   * site keeps collecting if the host ever starts honouring the schedule, and
   * both paths take the same lease so neither duplicates the other.
   *
   * Each source is additionally throttled by its own `pollInterval`, so a
   * frequent trigger does not hammer a slow feed — hence no `force` here.
   *
   * The ingestion pipeline is imported lazily so a request-path invocation never
   * pays for loading the connectors.
   */
  async scheduled(event: ScheduledEvent, _env: Env, ctx: ExecutionContext): Promise<void> {
    const { runOpportunisticIngestion } = await import('../src/lib/feeds/auto-ingest');
    const { log } = await import('../src/lib/feeds/logger');

    // Shares the lease with the traffic-driven path, so a cron that fires while
    // a visitor's refresh is still running steps aside instead of collecting
    // the same feeds twice.
    ctx.waitUntil(
      runOpportunisticIngestion()
        .then((result) => {
          log.info({
            event: 'scheduled_ingestion',
            cron: event.cron,
            ran: result.ran,
            skipped: result.skipped ?? null,
            sources: result.sources,
            created: result.created,
            duplicates: result.duplicates,
            failed: result.failed,
          });
        })
        .catch((error: unknown) => {
          log.error({
            event: 'scheduled_ingestion_failed',
            cron: event.cron,
            error: error instanceof Error ? error.message : String(error),
          });
        }),
    );
  },

  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/_vinext/image') {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(
        request,
        {
          fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
          transformImage: async (body, { width, format, quality }) => {
            const result = await env.IMAGES.input(body)
              .transform(width > 0 ? { width } : {})
              .output({ format, quality });
            return result.response();
          },
        },
        allowedWidths,
      );
    }
    return handler.fetch(request, env, ctx);
  },
};

export default worker;
