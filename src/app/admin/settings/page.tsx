import { Card, FactRow, SectionHeading } from '@/components/ui/primitives';
import { Badge } from '@/components/ui/badge';
import { requireAdmin } from '@/lib/auth/guard';
import { getDriver } from '@/lib/db/client';
import { belgiumScoreThreshold } from '@/lib/feeds/scoring/belgium-score';
import { SIMILARITY_THRESHOLD } from '@/lib/feeds/dedupe';
import { DEGRADED_ERROR_THRESHOLD } from '@/lib/db/queries/sources';
import { openGraphEnabled } from '@/lib/media/opengraph';
import { listConnectors } from '@/lib/feeds/connectors';

export const dynamic = 'force-dynamic';

/**
 * Runtime configuration, read-only.
 *
 * Secrets are deliberately never rendered — only whether they are set. Changing
 * any of these values is an environment change, not a database write, so the
 * page shows what the running process actually sees.
 */
export default async function SettingsPage() {
  const session = await requireAdmin('/admin/settings');
  const driver = await getDriver();

  const env = (key: string): boolean => Boolean(process.env[key]?.trim());

  return (
    <>
      <header className="mb-5">
        <p className="label-xs mb-2">Configuration</p>
        <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Settings</h1>
        <p className="mt-2 max-w-2xl text-sm text-mist-400">
          Read-only view of the running configuration. Values come from environment variables; no
          secret is ever displayed.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionHeading eyebrow="Runtime" title="Environment" />
          <dl>
            <FactRow label="Session user">{session.userId}</FactRow>
            <FactRow label="Node env">{process.env.NODE_ENV}</FactRow>
            <FactRow label="Database driver">
              <Badge tone="success">{driver}</Badge>
            </FactRow>
            <FactRow label="AUTH_SECRET">
              <SetBadge set={env('AUTH_SECRET')} />
            </FactRow>
            <FactRow label="ADMIN_PASSWORD">
              <SetBadge set={env('ADMIN_PASSWORD')} />
            </FactRow>
            <FactRow label="CRON_SECRET">
              <SetBadge set={env('CRON_SECRET')} />
            </FactRow>
            <FactRow label="RANSOMWARE_API_TOKEN">
              <SetBadge set={env('RANSOMWARE_API_TOKEN')} optional />
            </FactRow>
          </dl>
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Pipeline" title="Collection parameters" />
          <dl>
            <FactRow label="Belgium score threshold">{belgiumScoreThreshold()}/100</FactRow>
            <FactRow label="Title similarity threshold">
              {Math.round(SIMILARITY_THRESHOLD * 100)}%
            </FactRow>
            <FactRow label="Degraded after">{DEGRADED_ERROR_THRESHOLD} consecutive errors</FactRow>
            <FactRow label="Fetch timeout">{process.env.FEED_TIMEOUT_MS ?? '15000'} ms</FactRow>
            <FactRow label="Max response size">
              {Number(process.env.FEED_MAX_BYTES ?? 5_242_880) / 1024 / 1024} MB
            </FactRow>
            <FactRow label="OpenGraph enrichment">
              <Badge tone={openGraphEnabled() ? 'success' : 'neutral'}>
                {openGraphEnabled() ? 'Enabled' : 'Disabled'}
              </Badge>
            </FactRow>
          </dl>
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Extensibility" title="Registered connectors" />
          <ul className="space-y-2">
            {listConnectors().map((connector) => (
              <li
                key={connector.id}
                className="flex items-center justify-between border-b border-white/[0.06] pb-2 last:border-0"
              >
                <span className="text-sm text-mist-200">{connector.name}</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-mist-500">
                  {connector.id} · {connector.type}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <SectionHeading eyebrow="Scheduling" title="Automated collection" />
          <p className="text-sm leading-relaxed text-mist-400">
            The platform depends on no particular scheduler. Point any of Vercel Cron, GitHub
            Actions, systemd or plain curl at the protected endpoint:
          </p>
          <pre className="mt-3 overflow-x-auto rounded border border-white/10 bg-ink-850 p-3 font-mono text-[11px] leading-relaxed text-mist-300">
{`curl -X POST \\
  -H "Authorization: Bearer $CRON_SECRET" \\
  https://your-host/api/cron/ingest`}
          </pre>
          <p className="mt-3 text-xs text-mist-500">
            Recommended interval for the prototype: 30 minutes. Each source is additionally
            throttled by its own poll interval.
          </p>
        </Card>
      </div>
    </>
  );
}

function SetBadge({ set, optional }: { set: boolean; optional?: boolean }) {
  if (set) return <Badge tone="success">Set</Badge>;
  return <Badge tone={optional ? 'neutral' : 'warning'}>{optional ? 'Not set' : 'Missing'}</Badge>;
}
