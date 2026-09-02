import { describe, expect, it } from 'vitest';

import { normalizeItem } from '@/lib/feeds/normalize';
import { parseDate, parseFeed } from '@/lib/feeds/normalize/rss';
import { parseOpenGraph } from '@/lib/media/opengraph';
import { sha256 } from '@/lib/utils/hash';
import { normalizeTitle, stripHtml, truncate } from '@/lib/utils/text';

const RSS = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>CCB News Feed</title>
    <item>
      <title>New communication for NIS2 essential entities
</title>
      <link>https://ccb.belgium.be/news/new-communication-nis2</link>
      <description>The CCB has issued a &lt;strong&gt;general&lt;/strong&gt; communication.</description>
      <guid isPermaLink="true">https://ccb.belgium.be/news/new-communication-nis2</guid>
      <pubDate>Thu, 20 Aug 2026 09:36:04 +0200</pubDate>
    </item>
  </channel>
</rss>`;

const ATOM = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Example</title>
  <entry>
    <id>tag:example.org,2026:1</id>
    <title>An Atom entry</title>
    <link rel="alternate" href="https://example.org/entry-1"/>
    <summary>Summary text</summary>
    <updated>2026-09-01T08:00:00Z</updated>
  </entry>
</feed>`;

describe('RSS / Atom normalisation', () => {
  it('parses RSS 2.0 and strips markup from the description', () => {
    const feed = parseFeed(RSS, 'https://ccb.belgium.be/news.xml');
    expect(feed.format).toBe('RSS 2.0');
    expect(feed.items).toHaveLength(1);

    const first = feed.items[0];
    expect(first?.title).toBe('New communication for NIS2 essential entities');
    expect(first?.description).toBe('The CCB has issued a general communication.');
    expect(first?.publishedAt?.toISOString()).toBe('2026-08-20T07:36:04.000Z');
  });

  it('parses Atom entries', () => {
    const feed = parseFeed(ATOM, 'https://example.org/feed');
    expect(feed.format).toBe('Atom 1.0');
    expect(feed.items[0]?.url).toBe('https://example.org/entry-1');
    expect(feed.items[0]?.externalId).toBe('tag:example.org,2026:1');
  });

  it('rejects a document that is not a feed', () => {
    expect(() => parseFeed('<html><body>hello</body></html>', 'https://example.org')).toThrow();
  });

  it('handles the two-digit years some Drupal feeds emit', () => {
    expect(parseDate('Tue, 01 Sep 26 17:13:22 +0200')?.getUTCFullYear()).toBe(2026);
    expect(parseDate('nonsense')).toBeNull();
  });

  it('produces a canonical URL, a domain and a stable hash', () => {
    const normalized = normalizeItem({
      externalId: 'x',
      url: 'https://www.example.org/story?utm_source=nl',
      title: 'Ransomware  claim  against  ACME',
      raw: {},
    });
    expect(normalized?.canonicalUrl).toBe('https://example.org/story');
    expect(normalized?.domain).toBe('example.org');
    expect(normalized?.normalizedTitle).toBe('ransomware claim against acme');
    expect(normalized?.contentHash).toBe(sha256('ransomware claim against acme'));
  });

  it('hashes an exact normalised title identically across different outlets', () => {
    const first = normalizeItem({
      externalId: 'a',
      url: 'https://outlet-a.example/story',
      title: 'Belgian hospital reports ransomware',
      raw: {},
    });
    const second = normalizeItem({
      externalId: 'b',
      url: 'https://outlet-b.example/another-story',
      title: 'Belgian hospital reports ransomware',
      raw: {},
    });
    expect(first?.contentHash).toBe(second?.contentHash);
  });

  it('drops an item whose URL is refused by the guard', () => {
    expect(normalizeItem({ externalId: 'x', url: 'http://127.0.0.1/x', title: 'x', raw: {} })).toBeNull();
  });
});

describe('text sanitisation', () => {
  it('removes script bodies rather than just tags', () => {
    expect(stripHtml('<p>Hello</p><script>alert(1)</script>')).toBe('Hello');
  });

  it('does not let double-encoded markup survive', () => {
    expect(stripHtml('&lt;script&gt;alert(1)&lt;/script&gt;')).not.toContain('<script>');
  });

  it('decodes entities and collapses whitespace', () => {
    expect(stripHtml('caf&eacute;   &amp;   bar')).toBe('café & bar');
  });

  it('normalises titles for comparison', () => {
    expect(normalizeTitle('Liège: Hôpital — attaque!')).toBe('liege hopital attaque');
  });

  it('truncates with an ellipsis', () => {
    expect(truncate('abcdefghij', 5)).toBe('abcd…');
    expect(truncate('abc', 5)).toBe('abc');
  });
});

describe('OpenGraph extraction', () => {
  it('reads og tags and resolves relative image URLs', () => {
    const html = `<html><head>
      <meta property="og:title" content="A story"/>
      <meta property="og:description" content="Something happened"/>
      <meta property="og:image" content="/img/hero.jpg"/>
      <meta property="og:site_name" content="Example"/>
      <link rel="icon" href="/favicon.ico"/>
    </head></html>`;
    const meta = parseOpenGraph(html, 'https://example.org/story');
    expect(meta.title).toBe('A story');
    expect(meta.image).toBe('https://example.org/img/hero.jpg');
    expect(meta.siteName).toBe('Example');
    expect(meta.favicon).toBe('https://example.org/favicon.ico');
  });

  it('refuses an image URL that points at a private address', () => {
    const html = '<meta property="og:image" content="http://169.254.169.254/x.png"/>';
    expect(parseOpenGraph(html, 'https://example.org/story').image).toBeNull();
  });
});
