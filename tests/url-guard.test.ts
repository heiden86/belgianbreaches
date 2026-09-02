import { describe, expect, it } from 'vitest';

import {
  canonicalizeUrl,
  checkUrl,
  extractDomain,
  isPrivateNetworkAddress,
  isSafeUrl,
} from '@/lib/security/url-guard';

describe('URL guard (SSRF)', () => {
  it('accepts ordinary public https URLs', () => {
    expect(isSafeUrl('https://ccb.belgium.be/news.xml')).toBe(true);
    expect(isSafeUrl('http://example.org/feed')).toBe(true);
  });

  it('blocks non-http protocols', () => {
    for (const url of ['file:///etc/passwd', 'ftp://example.org', 'javascript:alert(1)', 'data:text/html,x']) {
      expect(isSafeUrl(url)).toBe(false);
    }
  });

  it('blocks loopback and private ranges', () => {
    for (const url of [
      'http://localhost/feed',
      'http://127.0.0.1:8080/',
      'http://10.0.0.5/',
      'http://192.168.1.1/',
      'http://172.16.4.4/',
      'http://169.254.169.254/latest/meta-data/',
      'http://0.0.0.0/',
    ]) {
      expect(isSafeUrl(url)).toBe(false);
    }
  });

  it('blocks credentials embedded in the URL', () => {
    expect(isSafeUrl('https://user:pass@example.org/feed')).toBe(false);
  });

  it('blocks internal TLDs and raw IPv6', () => {
    expect(isSafeUrl('http://service.internal/feed')).toBe(false);
    expect(isSafeUrl('http://printer.local/')).toBe(false);
    expect(isSafeUrl('http://[::1]/')).toBe(false);
  });

  it('reports why a URL was refused', () => {
    expect(checkUrl('http://127.0.0.1/').reason).toBe('private ipv4 range');
  });
});

describe('resolved address guard', () => {
  it.each([
    '10.0.0.1',
    '100.64.0.1',
    '127.0.0.1',
    '169.254.1.2',
    '172.20.1.2',
    '192.168.1.2',
    '::1',
    'fd00::1',
    'fe80::1',
  ])('blocks private or special address %s', (address) => {
    expect(isPrivateNetworkAddress(address)).toBe(true);
  });

  it.each(['8.8.8.8', '1.1.1.1', '2606:4700:4700::1111'])(
    'allows public address %s',
    (address) => {
      expect(isPrivateNetworkAddress(address)).toBe(false);
    },
  );
});

describe('URL canonicalisation', () => {
  it('strips tracking parameters, fragments and www', () => {
    expect(canonicalizeUrl('https://www.example.org/a?utm_source=x&id=2#frag')).toBe(
      'https://example.org/a?id=2',
    );
  });

  it('sorts query parameters so ordering does not defeat dedupe', () => {
    expect(canonicalizeUrl('https://example.org/a?b=2&a=1')).toBe(
      canonicalizeUrl('https://example.org/a?a=1&b=2'),
    );
  });

  it('normalises scheme and host casing', () => {
    expect(canonicalizeUrl('http://Example.ORG/Path')).toBe('https://example.org/Path');
  });

  it('extracts the registrable host', () => {
    expect(extractDomain('https://www.ccb.belgium.be/news.xml')).toBe('ccb.belgium.be');
    expect(extractDomain('not a url')).toBeNull();
  });
});
