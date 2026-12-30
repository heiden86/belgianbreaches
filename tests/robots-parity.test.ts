import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { LOCALES } from '@/i18n/config';
import robots from '@/app/robots';

/**
 * Every page that asks not to be indexed must also be disallowed outright.
 *
 * The two are different requests and the site needs both: `noindex` reaches a
 * crawler only after it has fetched and parsed the page, and speaks only to
 * listing it in results. The disallow stops the fetch.
 *
 * It keys on the shared NOT_INDEXED constant, which is why both pages now use
 * it: /live spelled the same rule as an inline literal and this check walked
 * straight past it, finding one page where there were two.
 *
 * This exists because the pairing broke in exactly the way a comment cannot
 * prevent. The console moved from /claims to /live, robots.ts went on naming
 * /claims, and /live sat noindex-without-disallow for days -- the half-measure
 * that file's own comment warns against. A rename is what breaks this, so the
 * check reads the routes off disk rather than restating the list.
 */

const PUBLIC_PAGES = join(process.cwd(), 'src', 'app', '(public)', '[locale]');

function noindexRoutes(): string[] {
  return readdirSync(PUBLIC_PAGES, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => {
      const file = join(PUBLIC_PAGES, entry.name, 'page.tsx');
      try {
        return /NOT_INDEXED/.test(readFileSync(file, 'utf8'));
      } catch {
        return false;
      }
    })
    .map((entry) => entry.name);
}

describe('robots.txt and page metadata agree', () => {
  const routes = noindexRoutes();

  it('finds the pages that ask not to be indexed', () => {
    // A guard on the guard: if this ever reads zero, the check above has
    // stopped looking at anything and would pass for the wrong reason.
    expect(routes.length).toBeGreaterThan(0);
  });

  it.each(routes)('disallows /%s in every locale', (route) => {
    const rules = robots().rules;
    const disallowed = new Set(
      (Array.isArray(rules) ? rules : [rules]).flatMap((rule) => {
        const list = rule.disallow ?? [];
        return Array.isArray(list) ? list : [list];
      }),
    );
    for (const locale of LOCALES) {
      expect(disallowed).toContain(`/${locale}/${route}`);
    }
  });
});
