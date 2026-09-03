import { sites } from '@openai/sites-vite-plugin';
import vinext from 'vinext';
import { defineConfig } from 'vite';

import hostingConfig from './.openai/hosting.json';

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID = '00000000-0000-4000-8000-000000000000';
const { d1, r2 } = hostingConfig;

/** Compatibility date the deployed Worker runs on. */
const COMPATIBILITY_DATE = '2026-08-01';

/**
 * `vite dev` runs the Worker on the `workerd` binary pinned by
 * @cloudflare/vite-plugin, which currently refuses any compatibility date newer
 * than 2026-05-22 and fails to start. The build and the deployed Worker are
 * unaffected — they never execute the local binary — so the production date is
 * kept and only the dev runtime is pinned back to what it can actually run.
 * Delete this once the pinned plugin ships a newer workerd.
 */
const DEV_COMPATIBILITY_DATE = '2026-05-22';

/**
 * Scheduled collection (spec §35). The worker's `scheduled` handler runs the
 * ingestion pipeline; every source is still gated by its own poll interval, so
 * a 30-minute trigger does not re-poll a hourly feed.
 */
const CRON_SCHEDULE = ['*/30 * * * *'];

const bindingConfig = (compatibilityDate: string) => ({
  main: './worker/index.ts',
  compatibility_flags: ['nodejs_compat'],
  compatibility_date: compatibilityDate,
  triggers: { crons: CRON_SCHEDULE },
  d1_databases: d1
    ? [{ binding: d1, database_name: 'belgianbreaches-local', database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID }]
    : [],
  r2_buckets: r2 ? [{ binding: r2, bucket_name: 'belgianbreaches-assets' }] : [],
});

export default defineConfig(async ({ command }) => {
  process.env.WRANGLER_WRITE_LOGS ??= 'false';
  process.env.WRANGLER_LOG_PATH ??= '.wrangler/logs';
  process.env.MINIFLARE_REGISTRY_PATH ??= '.wrangler/registry';

  const { cloudflare } = await import('@cloudflare/vite-plugin');
  return {
    plugins: [
      vinext(),
      sites(),
      cloudflare({
        viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
        config: bindingConfig(
          command === 'serve' ? DEV_COMPATIBILITY_DATE : COMPATIBILITY_DATE,
        ),
      }),
    ],
  };
});
