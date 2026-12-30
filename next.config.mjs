/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /**
   * Cap the static-generation workers.
   *
   * Prerendering queries the database, every worker opens its own connection
   * (the client holds max: 1), and Supabase's session pooler allows fifteen
   * clients in total. Next defaults to one worker per core -- eleven on this
   * machine -- which leaves no headroom at all.
   *
   * The ceiling is the pooler's, not Postgres's: Supavisor holds a client slot
   * per session and those slots do not appear in pg_stat_activity, so a build
   * killed part-way leaves slots held until they time out and a later build
   * fails against a limit nothing local can see or clear. The error surfaces
   * as `EMAXCONNSESSION ... max clients reached`, attributed to whichever page
   * was rendering when the budget ran out, which reads like a bug in that page
   * and is not one -- it moved from /nl/groups to /fr/map to /en/map across
   * three runs of identical code.
   *
   * Two is slower than it could be and survives a build sharing the pooler
   * with a dev server, a cron run, or the remains of an interrupted build.
   */
  experimental: {
    cpus: 2,
  },
  images: {
    // Remote media is referenced by URL only (never re-hosted). Any https host is
    // allowed because feed images come from arbitrary press domains; the loader
    // still proxies + re-encodes them, and lib/security/url-guard.ts vets URLs
    // before they are ever persisted.
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      /**
       * Raw collection: unreviewed criminal claims that name real
       * organisations. `noindex` in the page metadata asks search engines not
       * to list them, which is a different request from asking anyone not to
       * keep a copy -- and it only arrives once the HTML has been parsed.
       *
       * `noarchive` is the one that matters here. A snapshot holds the HTML as
       * served, so a claim captured by an archive outlives any withdrawal: the
       * record can come down on this site and the copy goes on naming the
       * organisation. Nothing on this server reaches that copy. The header
       * also travels where a meta tag does not, including to fetchers that
       * never render the page.
       */
      {
        source: '/:locale/live',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, noarchive, nosnippet' }],
      },
      {
        source: '/:locale/claims',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, noarchive, nosnippet' }],
      },
      {
        // The dashboard's own feed serves the same rows as JSON. robots.txt
        // disallows /api/, which a compliant crawler obeys and an archiver
        // fetching a linked URL does not.
        source: '/api/live/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, noarchive, nosnippet' }],
      },
      {
        source: '/api/live',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, noarchive, nosnippet' }],
      },
    ];
  },
};

export default nextConfig;
