import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';

import { mergeIntoIncident, removeRawItem, setRawItemStatus } from '@/app/admin/actions';
import { DuplicateWarning, ScoreBreakdown } from '@/components/admin/raw-feed-card';
import { Badge } from '@/components/ui/badge';
import { Button, Card, FactRow, SectionHeading } from '@/components/ui/primitives';
import { requireAdmin } from '@/lib/auth/guard';
import { getRawItem } from '@/lib/db/queries/raw-items';
import { listIncidents } from '@/lib/db/queries/incidents';
import { defaultVerificationFor, suggestedTypeFor } from '@/lib/editorial/promote';
import { formatDateTime } from '@/lib/utils/dates';
import { truncate } from '@/lib/utils/text';

import { PromoteForm, type PromoteDefaults } from './promote-form';

export const dynamic = 'force-dynamic';

export default async function RawItemPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin('/admin/inbox');
  const { id } = await params;

  const item = await getRawItem(id);
  if (!item) notFound();

  const recent = await listIncidents({}, { page: 1, perPage: 25 });

  const payload = item.rawPayload ?? {};
  const victim = typeof payload.victim === 'string' ? payload.victim : '';
  const group = typeof payload.group_name === 'string' ? payload.group_name : '';

  const defaults: PromoteDefaults = {
    rawItemId: item.id,
    title: item.title,
    shortDescription: truncate(item.description ?? item.title, 400),
    incidentType: suggestedTypeFor(item),
    verificationStatus: defaultVerificationFor(item),
    severity: 'UNKNOWN',
    organisationName: victim,
    threatActorName: group,
    city: '',
    province: '',
    attackDate: (item.publishedAt ?? item.discoveredAt).toISOString().slice(0, 10),
    claimOnly: item.source?.trustLevel === 'CRIMINAL_CLAIM',
  };

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-mist-500">
        <Link href="/admin/inbox" className="hover:text-mist-200">
          Raw inbox
        </Link>
        <span className="mx-2">/</span>
        <span className="text-mist-400">{item.id}</span>
      </nav>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Card className="p-5">
            <SectionHeading eyebrow="Promote" title="Create an incident from this item" />
            {item.incidentId ? (
              <p className="rounded border border-info-500/30 bg-info-500/[0.06] p-3 text-sm text-mist-200">
                This item is already linked to an incident.{' '}
                <Link
                  href={`/admin/incidents/${item.incidentId}`}
                  className="text-accent-500 hover:underline"
                >
                  Open it →
                </Link>
              </p>
            ) : (
              <PromoteForm defaults={defaults} />
            )}
          </Card>

          <Card className="p-5">
            <SectionHeading eyebrow="Alternative" title="Merge into an existing incident" />
            <form action={mergeIntoIncident} className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="rawItemId" value={item.id} />
              <label className="min-w-0 flex-1 space-y-1.5">
                <span className="label-xs block">Incident</span>
                <select
                  name="incidentId"
                  required
                  className="w-full rounded border border-white/10 bg-ink-850 px-3 py-2 text-sm text-mist-100"
                >
                  {recent.items.map((incident) => (
                    <option key={incident.id} value={incident.id}>
                      {truncate(incident.title, 70)}
                    </option>
                  ))}
                </select>
              </label>
              <Button type="submit">Attach as source</Button>
            </form>
            <p className="mt-3 text-xs text-mist-500">
              Use this when several outlets cover the same event: the item is added as an extra
              source instead of creating a second record.
            </p>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone={item.source?.trustLevel === 'CRIMINAL_CLAIM' ? 'critical' : 'neutral'}>
                {item.source?.name ?? 'Unknown source'}
              </Badge>
              <Badge tone="accent">{item.status}</Badge>
            </div>

            <h2 className="text-[15px] leading-snug text-mist-100">{item.title}</h2>
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt=""
                className="mt-3 aspect-[16/9] w-full rounded border border-white/10 object-cover"
              />
            ) : null}
            {item.description ?? item.content ? (
              <p className="mt-2 text-sm leading-relaxed text-mist-400">
                {item.description ?? item.content}
              </p>
            ) : null}

            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="mt-3 inline-flex items-center gap-1 text-xs text-accent-500 hover:underline"
            >
              Open source page <ExternalLink className="size-3" aria-hidden />
            </a>

            <div className="mt-4 border-t border-white/[0.06] pt-3">
              <ScoreBreakdown item={item} />
            </div>

            <div className="mt-3">
              <DuplicateWarning item={item} />
            </div>
          </Card>

          <Card className="p-4">
            <p className="label-xs mb-3">Metadata</p>
            <dl>
              <FactRow label="Domain">{item.domain ?? '—'}</FactRow>
              <FactRow label="Country">{item.countryCode ?? '—'}</FactRow>
              <FactRow label="Language">{item.language ?? '—'}</FactRow>
              <FactRow label="Published">{formatDateTime(item.publishedAt)}</FactRow>
              <FactRow label="Collected">{formatDateTime(item.discoveredAt)}</FactRow>
              <FactRow label="External id">
                <span className="numeric break-all text-xs">{truncate(item.externalId, 60)}</span>
              </FactRow>
              <FactRow label="Content hash">
                <span className="numeric text-xs">{item.contentHash.slice(0, 16)}…</span>
              </FactRow>
            </dl>
          </Card>

          {item.matchedKeywords.length > 0 ? (
            <Card className="p-4">
              <p className="label-xs mb-3">Matched keywords</p>
              <ul className="flex flex-wrap gap-1.5">
                {item.matchedKeywords.map((keyword) => (
                  <li key={keyword}>
                    <Badge tone="accent">{keyword}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card className="p-4">
            <p className="label-xs mb-3">Triage</p>
            <div className="flex flex-wrap gap-2">
              {(['REVIEWING', 'IGNORED', 'IRRELEVANT', 'NEW'] as const).map((status) => (
                <form key={status} action={setRawItemStatus}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="status" value={status} />
                  <button
                    type="submit"
                    className="rounded border border-white/10 px-2.5 py-1.5 text-xs text-mist-400 hover:border-white/25 hover:text-mist-100"
                  >
                    Mark {status.toLowerCase()}
                  </button>
                </form>
              ))}
            </div>
            <form action={removeRawItem} className="mt-3 border-t border-white/[0.06] pt-3">
              <input type="hidden" name="id" value={item.id} />
              <Button type="submit" variant="danger" className="text-xs">
                Delete item
              </Button>
            </form>
          </Card>
        </aside>
      </div>
    </>
  );
}
