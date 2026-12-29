'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  directoryCategories, directoryEntries, searchDirectory,
  type DirectoryCategory,
} from '@/lib/directory';
import { DirectoryCard } from './DirectoryCard';
import { useLanguage, type I18nKey } from '@/lib/i18n';

export function DirectoryExplorer() {
  const { t } = useLanguage();
  const [category, setCategory] = useState<DirectoryCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchDirectory(query, category), [query, category]);

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
      active ? 'bg-primary text-primary-foreground shadow' : 'bg-muted hover:bg-muted/70'
    }`;

  return (
    <>
      <div className="sticky top-16 z-30 -mx-4 bg-background/85 px-4 py-3 backdrop-blur-md">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('dir.searchPlaceholder')}
            aria-label={t('dir.searchAria')}
            className="w-full rounded-full border bg-card py-3 pl-12 pr-11 text-base shadow-sm outline-none ring-primary/40 transition focus:ring-2"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label={t('search.clear')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-muted p-1"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button className={chip(category === 'all')} onClick={() => setCategory('all')}>
            {t('dir.all')} · {directoryEntries.length}
          </button>
          {directoryCategories.map((c) => (
            <button key={c.id} className={chip(category === c.id)} onClick={() => setCategory(c.id)}>
              {t(`cat.${c.id}` as I18nKey)} · {c.count}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
        {results.length} {results.length === 1 ? t('dir.place') : t('dir.places')}
        {query ? <> {t('dir.forQuery', { q: query })}</> : null}
      </p>

      {results.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-muted/60 p-8 text-center">
          <p className="font-semibold">{t('dir.noMatch')}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('dir.noMatchHint')}
          </p>
          <button
            onClick={() => { setQuery(''); setCategory('all'); }}
            className="mt-4 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            {t('dir.showEverything')}
          </button>
        </div>
      ) : (
        <div className="mt-4 columns-2 gap-3 sm:gap-4 md:columns-3 xl:columns-4">
          {results.map((e) => <DirectoryCard key={e.slug} entry={e} />)}
        </div>
      )}
    </>
  );
}
