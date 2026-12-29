import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * A guard the running tests cannot provide.
 *
 * These suites run on PGlite, which serialises a JS Date happily. Production
 * runs on postgres.js, which does not: a Date that reaches it without a type
 * throws ERR_INVALID_ARG_TYPE. So a query can pass every test here and fail on
 * the first production request, which is exactly what happened to /groups,
 * /statistics and the live feed.
 *
 * drizzle types a Date correctly only when it has the column to read a mapper
 * off. Two shapes defeat that, and both type-check cleanly:
 *   - a Date interpolated into a hand-written sql`` fragment
 *   - gte/lte given a SQL expression instead of a column
 *
 * filters.ts exports timestamp(), atOrAfter() and atOrBefore() for these. The
 * check is on source text because no runtime here can tell the difference.
 */
const QUERY_DIR = join(process.cwd(), 'src/lib/db/queries');
const FEED_DIR = join(process.cwd(), 'src/lib/feeds');

const sources = [QUERY_DIR, FEED_DIR].flatMap((dir) =>
  readdirSync(dir)
    .filter((name) => name.endsWith('.ts'))
    .map((name) => ({ name, text: readFileSync(join(dir, name), 'utf8') })),
);

describe('date parameters reaching the driver', () => {
  it('reads the query modules', () => {
    expect(sources.length).toBeGreaterThan(10);
  });

  it.each(sources)('$name compares expressions through atOrAfter/atOrBefore', ({ text }) => {
    // The rule is about what the operand IS, not how it is spelled: drizzle can
    // only type the value when the left side is a real column. An earlier
    // version of this check looked for a call -- gte(incidentDate(), …) -- and
    // sailed past gte(claimDate, …), where the same expression sits in a
    // variable. So the operand must look like table.column; anything else is an
    // expression and belongs in atOrAfter/atOrBefore.
    const offenders = [...text.matchAll(/\b(?:gte|lte|lt|gt)\(\s*([^,)]+),/g)]
      .map((match) => (match[1] ?? "").trim())
      .filter((operand) => !/^\w+\.\w+$/.test(operand));
    expect(offenders).toEqual([]);
  });

  it.each(sources)('$name passes no bare Date into a raw fragment', ({ text }) => {
    // Any ${…} holding something date-shaped inside a sql`` template must go
    // through timestamp(); the names below are the ones this codebase uses.
    const offenders =
      text.match(
        /\$\{(?!timestamp\()[^}]*\b(?:recentStart|previousStart|yearStart|trackingStart|cutoff|since\(|from\b|to\b)[^}]*\}/g,
      ) ?? [];
    expect(offenders).toEqual([]);
  });
});
