'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

import type { SearchResult } from '@/lib/db/queries/search';
import { cn } from '@/lib/utils/cn';
import { getDictionary, localePath, type Locale } from '@/i18n';

/**
 * ⌘K / Ctrl-K command palette (spec §29).
 *
 * The only stateful client component on the public site: it fetches results
 * from /api/search on a debounce and keeps everything else server-rendered.
 */
export function SearchCommand({ locale }: { locale: Locale }) {
  const router = useRouter();
  const t = getDictionary(locale);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else {
      setQuery('');
      setResults([]);
      setActive(0);
    }
  }, [open]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : { results: [] }))
        .then((data: { results?: SearchResult[] }) => {
          setResults(data.results ?? []);
          setActive(0);
        })
        .catch(() => undefined)
        .finally(() => setLoading(false));
    }, 180);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  // The search API returns application paths without a language prefix, so
  // the palette adds the one the reader is currently in.
  const go = (href: string) => {
    setOpen(false);
    router.push(localePath(locale, href));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-mist-500 transition-colors hover:border-white/20 hover:text-mist-300"
        aria-label={t.search.open}
      >
        <Search className="size-3.5" aria-hidden />
        <span className="hidden sm:inline">{t.search.buttonLabel}</span>
        <kbd className="hidden rounded border border-white/10 px-1 font-mono text-[10px] sm:inline">
          ⌘K
        </kbd>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-4 pt-[12vh] backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={t.search.dialogLabel}
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-xl overflow-hidden rounded-lg border border-white/12 bg-ink-900 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4">
              <Search className="size-4 text-mist-500" aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    setActive((i) => Math.min(i + 1, results.length - 1));
                  }
                  if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    setActive((i) => Math.max(i - 1, 0));
                  }
                  if (event.key === 'Enter') {
                    const target = results[active];
                    if (target) go(target.href);
                  }
                }}
                placeholder={t.search.placeholder}
                className="w-full bg-transparent py-4 text-sm text-mist-100 outline-none placeholder:text-mist-500"
                aria-label={t.search.queryLabel}
              />
            </div>

            <ul className="max-h-[50vh] overflow-y-auto py-2" role="listbox">
              {results.map((result, index) => (
                <li key={`${result.kind}-${result.href}-${index}`}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => go(result.href)}
                    className={cn(
                      'flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left',
                      index === active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.04]',
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-mist-100">{result.title}</span>
                      {result.subtitle ? (
                        <span className="block truncate text-xs text-mist-500">
                          {result.subtitle}
                        </span>
                      ) : null}
                    </span>
                    <span className="label-xs shrink-0">{result.kind}</span>
                  </button>
                </li>
              ))}

              {results.length === 0 ? (
                <li className="px-4 py-6 text-center text-sm text-mist-500">
                  {loading
                    ? t.search.searching
                    : query.trim().length < 2
                      ? t.search.typeTwoChars
                      : t.search.noResult}
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
