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
    ];
  },
};

export default nextConfig;
