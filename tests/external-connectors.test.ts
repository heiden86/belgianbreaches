import { describe, expect, it } from 'vitest';

import { filterDataBreaches } from '@/lib/feeds/connectors/databreaches';
import { hasExplicitBelgiumEvidence } from '@/lib/feeds/connectors/external-source-utils';
import { mapHibp, parseHibp } from '@/lib/feeds/connectors/hibp';
import { mapLeakix, parseLeakix } from '@/lib/feeds/connectors/leakix';
import { mapRansomfeed, parseRansomfeed } from '@/lib/feeds/connectors/ransomfeed';
import { mapVysion, parseVysion } from '@/lib/feeds/connectors/vysion';
import { mapCirclManifest, parseCirclManifest } from '@/lib/feeds/connectors/circl-misp';
import type { ConnectorContext, RawFeedPayload, TrustLevel } from '@/types';

function context(trustLevel: TrustLevel = 'HIGH'): ConnectorContext {
  return { sourceId: 'src_test', feedUrl: null, trustLevel, config: { since: '2025-01-01' } };
}

describe('external source Belgium and date gates', () => {
  it('requires explicit Belgian evidence for global catalogues', () => {
    expect(hasExplicitBelgiumEvidence({ title: 'Breach at example.be', domain: 'example.be' })).toBe(true);
    expect(hasExplicitBelgiumEvidence({ title: 'Incident in Brussels' })).toBe(true);
    expect(hasExplicitBelgiumEvidence({ title: 'Incident in Paris' })).toBe(false);
  });

  it('keeps only Belgian Ransomfeed claims since 2025', () => {
    const records = parseRansomfeed(JSON.stringify([
      { id: 1, date: '2025-04-02 12:00:00', victim: 'Acme BE', gang: 'group', country: 'Belgium', website: 'acme.be' },
      { id: 2, date: '2024-04-02 12:00:00', victim: 'Old BE', gang: 'group', country: 'Belgium' },
      { id: 3, date: '2026-04-02 12:00:00', victim: 'Acme FR', gang: 'group', country: 'France' },
    ]));
    const items = mapRansomfeed(records, context('CRIMINAL_CLAIM'));
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ externalId: '1', countryCode: 'BE', suggestedIncidentType: 'RANSOMWARE' });
    expect(items[0]?.raw).not.toHaveProperty('fortibleed_leak');
  });

  it('filters the HIBP catalogue by breach date and Belgian target evidence', () => {
    const breaches = parseHibp(JSON.stringify([
      { Name: 'Belgian2025', Title: 'Belgian Shop', Domain: 'shop.be', BreachDate: '2025-03-01', DataClasses: ['Email addresses'] },
      { Name: 'Foreign2025', Title: 'Foreign Shop', Domain: 'shop.fr', BreachDate: '2025-03-01', DataClasses: [] },
      { Name: 'Belgian2024', Title: 'Old Belgian Shop', Domain: 'old.be', BreachDate: '2024-03-01', DataClasses: [] },
    ]));
    const items = mapHibp(breaches, context());
    expect(items).toHaveLength(1);
    expect(items[0]?.raw).toMatchObject({ breach_name: 'Belgian2025', data_classes: ['Email addresses'] });
  });

  it('filters DataBreaches RSS items without treating the publisher as the target', () => {
    const items: RawFeedPayload[] = [
      { externalId: 'be', url: 'https://databreaches.net/belgium', title: 'Belgian authority reports a breach', publishedAt: new Date('2025-06-01'), raw: {} },
      { externalId: 'fr', url: 'https://databreaches.net/france', title: 'French authority reports a breach', publishedAt: new Date('2025-06-01'), raw: {} },
    ];
    expect(filterDataBreaches(items, context()).map((item) => item.externalId)).toEqual(['be']);
  });

  it('redacts affected hosts and IPs from LeakIX output', () => {
    const events = parseLeakix(JSON.stringify([{ event_source: 'OpenPlugin', event_fingerprint: 'abc', ip: '203.0.113.1', host: 'vulnerable.example.be', summary: 'secret', time: '2025-05-01T10:00:00Z', geoip: { country_iso_code: 'BE', country_name: 'Belgium' }, leak: { severity: 'high', dataset: { files: 4 } } }]));
    const [item] = mapLeakix(events, context('MEDIUM'));
    expect(item?.url).not.toContain('vulnerable.example.be');
    expect(JSON.stringify(item?.raw)).not.toContain('203.0.113.1');
    expect(JSON.stringify(item?.raw)).not.toContain('secret');
  });

  it('never stores Vysion darknet URLs or extracted page text', () => {
    const victims = parseVysion(JSON.stringify({ data: { total: 1, hits: [{ page: { id: 'v1', detectionDate: '2025-07-01T10:00:00Z', url: { url: 'http://hidden.onion' }, text: 'stolen data' }, ransomwareGroup: 'group', companyName: 'Belgian Co', companyLink: 'https://company.be', country: 'BE', industry: 'Retail' }] }, error: null }));
    const [item] = mapVysion(victims, context('CRIMINAL_CLAIM'));
    expect(item?.url).toBe('https://company.be/');
    expect(JSON.stringify(item?.raw)).not.toContain('.onion');
    expect(JSON.stringify(item?.raw)).not.toContain('stolen data');
  });

  it('routes only Belgian CIRCL MISP events since 2025 to alerts', () => {
    const manifest = parseCirclManifest(JSON.stringify({
      be: { info: 'Cyber campaign affecting Brussels organisations', date: '2025-02-01', Orgc: { name: 'CIRCL' }, Tag: [{ name: 'type:OSINT' }] },
      foreign: { info: 'Cyber campaign affecting Madrid', date: '2025-02-01' },
      old: { info: 'Cyber campaign affecting Belgium', date: '2024-02-01' },
    }));
    const items = mapCirclManifest(manifest, context());
    expect(items).toHaveLength(1);
    expect(items[0]?.raw).toMatchObject({ stream: 'alerts', event_uuid: 'be' });
  });
});
