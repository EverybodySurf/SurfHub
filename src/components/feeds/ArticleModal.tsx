'use client';

import { useEffect, useCallback } from 'react';
import { X, ExternalLink } from 'lucide-react';
import type { FeedItem } from '@/hooks/use-feed';
import { useLanguage } from '@/lib/i18n';

/**
 * Near-fullscreen article modal (Luis, 2026-12-28): clicking a
 * news/curated tile pops the story up almost full screen — hero image
 * full-bleed on top, title, source, date, the description/body text
 * present in the item data, and a link to the original. No fabricated
 * body: only data the feed actually carries.
 */
export function ArticleModal({ item, onClose }: { item: FeedItem; onClose: () => void }) {
  const { lang, t } = useLanguage();
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose],
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [handleKeyDown]);

  const url =
    item.videoUrl ||
    (item as any).postUrl ||
    (item as any).url ||
    undefined;
  const source = item.source || item.channelTitle || (item as any).author;
  const date = item.timestamp
    ? new Date(item.timestamp).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : undefined;
  const body = item.content && item.content !== item.title ? item.content : '';

  return (
    <div
      className="fixed inset-0 z-[1300] flex items-center justify-center bg-black/90 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.title || 'Article'}
    >
      <div
        className="relative flex max-h-[95dvh] w-[95vw] max-w-4xl flex-col overflow-hidden rounded-2xl bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
          aria-label={t('article.close')}
        >
          <X className="h-6 w-6" />
        </button>

        <div className="overflow-y-auto">
          {item.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt={item.title || ''}
              className="h-[45dvh] w-full object-cover sm:h-[55dvh]"
            />
          )}
          <div className="mx-auto max-w-2xl px-5 py-6 sm:px-8 sm:py-8">
            {(source || date || item.type) && (
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {[source, date].filter(Boolean).join(' · ')}
              </p>
            )}
            <h2 className="text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
              {item.title}
            </h2>
            {body && (
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
                {body}
              </p>
            )}
            {item.location && (
              <p className="mt-4 text-sm text-muted-foreground">{item.location}</p>
            )}
            {url && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                {t('article.readOriginal')}
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
