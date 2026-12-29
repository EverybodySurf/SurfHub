'use client';

// Homepage directory preview (Luis, 2026-12-29): hero images → map →
// directory → feed. Same one-door data + search as /directory, capped
// to a featured wall so the homepage stays fast; full directory lives
// at /directory.
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  categoryOrder, directoryCategories, directoryEntries, searchDirectory,
  type DirectoryCategory, type DirectoryEntry,
} from '@/lib/directory';
import { DirectoryCard } from './DirectoryCard';

const PREVIEW_LIMIT = 16;

/** Featured mix: round-robin across categories so beaches, cafés,
 *  rentals and stays all show on the wall, not just spots. */
function featuredEntries(limit: number): DirectoryEntry[] {
  const byCategory = categoryOrder.map((c) =>
    directoryEntries.filter((e) => e.category === c)
  );
  const out: DirectoryEntry[] = [];
  for (let round = 0; out.length < limit; round++) {
    let added = false;
    for (const list of byCategory) {
      if (list[round] && out.length < limit) { out.push(list[round]); added = true; }
    }
    if (!added) break;
  }
  return out;
}

export function HomeDirectorySection() {
  const [category, setCategory] = useState<DirectoryCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (category === 'all' && !query.trim()) return featuredEntries(PREVIEW_LIMIT);
    return searchDirectory(query, category).slice(0, PREVIEW_LIMIT);
  }, [query, category]);

  const total = useMemo(
    () => (category === 'all' && !query.trim()
      ? directoryEntries.length
      : searchDirectory(query, category).length),
    [query, category]
  );

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
      active ? 'bg-primary text-primary-foreground shadow' : 'bg-muted hover:bg-muted/70'
    }`;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-teal-500">
            The Directory
          </p>
          <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
            Places that pull you in
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
            Beaches, cafés, board rentals and stays around Guadeloupe&apos;s
            breaks — every place with its story. Tap one to dive in.
          </p>
        </div>
        <Link
          href="/directory"
          className="group flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow transition hover:bg-primary/90"
        >
          Explore the full directory
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="relative mt-6">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search beaches, cafés, rentals, areas… try “Moule” or “coffee”"
          aria-label="Search the directory"
          className="w-full rounded-full border bg-card py-3 pl-12 pr-11 text-base shadow-sm outline-none ring-primary/40 transition focus:ring-2"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            aria-label="Clear directory search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-muted p-1"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button className={chip(category === 'all')} onClick={() => setCategory('all')}>
          All · {directoryEntries.length}
        </button>
        {directoryCategories.map((c) => (
          <button key={c.id} className={chip(category === c.id)} onClick={() => setCategory(c.id)}>
            {c.label} · {c.count}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-muted/60 p-8 text-center">
          <p className="font-semibold">Nothing in our directory matches that yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a beach, an area like Le Moule, or a category — or clear the search.
          </p>
          <button
            onClick={() => { setQuery(''); setCategory('all'); }}
            className="mt-4 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Show everything
          </button>
        </div>
      ) : (
        <div className="mt-5 columns-2 gap-3 sm:gap-4 md:columns-3 xl:columns-4">
          {results.map((e) => <DirectoryCard key={e.slug} entry={e} />)}
        </div>
      )}

      <div className="mt-8 text-center">
        <Link
          href="/directory"
          className="group inline-flex items-center gap-1.5 rounded-full bg-muted px-5 py-2.5 text-sm font-semibold transition hover:bg-muted/70"
        >
          {total > results.length
            ? <>See all {total} places in the directory</>
            : <>Open the full directory</>}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
        <p className="mt-6 text-xs text-muted-foreground/70">
          Keep scrolling for the feed ↓
        </p>
      </div>
    </div>
  );
}
