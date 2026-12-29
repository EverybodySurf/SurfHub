'use client';

import { useState, useSyncExternalStore, type ReactNode } from 'react';
import type { FeedItem } from '@/hooks/use-feed';
import { isYoutubeItem, toYoutubePlayerProps } from '@/lib/youtube-utils';
import { YouTubePlayer } from '@/components/feeds/YouTubePlayer';
import { InstagramCard } from '@/components/feeds/InstagramCard';
import { ArticleModal } from '@/components/feeds/ArticleModal';
import { translate, useLanguage, type Lang } from '@/lib/i18n';

/**
 * Pinterest-style masonry feed (Luis, 2026-12-28): manual flex columns
 * with round-robin assignment — NOT CSS columns, whose balancing placed
 * the opening mini tile top-left and pushed the big vertical right.
 * Round-robin guarantees deterministic placement and Luis's left-to-right
 * reading: item 1 (medium tile) top-left, big vertical to its right, next tiles fill rightward
 * across the top row, then continue. Tight gaps, image-first, rounded
 * corners. One mixed wall instead of separate YouTube / Instagram blocks.
 *
 * Tile shapes (aspect varies deterministically per tile for the Pinterest
 * rhythm; crops stay gentle so landscape video is never awkwardly cut):
 * - Landscape video  → 16:9 or 3:2
 * - Short / reel     → 9:16, 3:4 or 4:5
 * - Photo / other    → 4:5, 1:1 or 3:4
 *
 * Shorts come from item.isShort, computed server-side in /api/feed from
 * video duration (<60s + #shorts tag, or <40s). Instagram reels are tall;
 * other Instagram posts are photo-shaped.
 */

type TileKind = 'landscape' | 'tall' | 'photo';

function tileKind(item: FeedItem): TileKind {
  if (isYoutubeItem(item)) return item.isShort ? 'tall' : 'landscape';
  if (isInstagramItem(item)) {
    return (item as any).type === 'video' || item.isShort ? 'tall' : 'photo';
  }
  return 'photo';
}

export function isInstagramItem(item: FeedItem): boolean {
  return (
    !item.id.startsWith('curated_') &&
    ((item as any).instagram || item.platform === 'instagram')
  );
}

// Rhythm (Luis, 2026-12-28 23:01): open with a medium-size tile
// top-left ("Monday 7:48" size), the big vertical ("Lohan Jewels"
// size) to its right, then the mini/tall/landscape rhythm continues.
// Sizes, not specific videos. With column flow this keeps every column
// mixed instead of one column collecting all the tall tiles. If a feed
// lacks a kind, mosaicOrder falls back to whatever remains, so the
// opening degrades gracefully (tileAspect still forces the sizes).
const PATTERN: TileKind[] = [
  'photo', 'tall', 'photo', 'landscape',
  'landscape', 'tall', 'photo', 'landscape',
  'tall', 'landscape', 'tall', 'photo',
];

/** Interleave items by tile kind following PATTERN, preserving order within each kind. */
export function mosaicOrder(items: FeedItem[]): FeedItem[] {
  const queues: Record<TileKind, FeedItem[]> = { landscape: [], tall: [], photo: [] };
  for (const item of items) queues[tileKind(item)].push(item);

  const ordered: FeedItem[] = [];
  let step = 0;
  while (queues.landscape.length || queues.tall.length || queues.photo.length) {
    const want = PATTERN[step++ % PATTERN.length];
    // Fall back to whatever remains if the wanted kind is exhausted.
    const kind = queues[want].length
      ? want
      : (['landscape', 'tall', 'photo'] as TileKind[]).find((k) => queues[k].length)!;
    ordered.push(queues[kind].shift()!);
  }
  return ordered;
}

/**
 * Varied aspect per tile — the Pinterest feel. Deterministic from the
 * item id + position so tiles don't reshuffle heights on re-render.
 */
const ASPECTS: Record<TileKind, string[]> = {
  landscape: ['aspect-video', 'aspect-[3/2]', 'aspect-video', 'aspect-[16/10]'],
  tall: ['aspect-[9/16]', 'aspect-[3/4]', 'aspect-[4/5]', 'aspect-[9/16]'],
  photo: ['aspect-[4/5]', 'aspect-square', 'aspect-[3/4]', 'aspect-[4/5]'],
};

function tileAspect(item: FeedItem, index: number): string {
  // Opening rhythm (Luis): medium first top-left (4:5), big vertical
  // second top-right (9:16), mini third — below the medium in the
  // left column on 2-col round-robin (square mini card).
  if (index === 0) return 'aspect-[4/5]';
  if (index === 1 && tileKind(item) === 'tall') return 'aspect-[9/16]';
  if (index === 1) return 'aspect-square';
  if (index === 2) return 'aspect-square';
  const options = ASPECTS[tileKind(item)];
  let hash = index;
  for (let i = 0; i < item.id.length; i++) hash += item.id.charCodeAt(i);
  return options[hash % options.length];
}

interface MosaicFeedGridProps {
  items: FeedItem[];
  /** Render a non-YouTube, non-Instagram item (curated cards etc.) as a photo tile. */
  renderOther?: (item: FeedItem) => ReactNode;
  /**
   * Group tiles under date headers — Today, Yesterday, then weekday/date
   * (Luis, 2026-12-28: "as you scroll show the date... group it by date").
   * Default on for feeds; search opts out so relevance order survives.
   */
  groupByDate?: boolean;
}

/** Day boundaries follow Guadeloupe time, wherever the visitor is. */
const FEED_TIME_ZONE = 'America/Guadeloupe';

const dayKeyFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: FEED_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function dayKey(date: Date): string {
  return dayKeyFormat.format(date); // YYYY-MM-DD in Guadeloupe time
}

function groupLabel(key: string, sample: Date, now: Date, lang: Lang = 'en'): string {
  if (key === dayKey(now)) return translate(lang, 'feed.today');
  if (key === dayKey(new Date(now.getTime() - 86_400_000))) return translate(lang, 'feed.yesterday');
  const sameYear =
    new Intl.DateTimeFormat('en-US', { timeZone: FEED_TIME_ZONE, year: 'numeric' }).format(sample) ===
    new Intl.DateTimeFormat('en-US', { timeZone: FEED_TIME_ZONE, year: 'numeric' }).format(now);
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    timeZone: FEED_TIME_ZONE,
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(sample);
}

export interface FeedDateGroup {
  key: string;
  label: string;
  items: FeedItem[];
  /** Newest / oldest publish dates in the group (dated groups only). */
  newestDate?: Date;
  oldestDate?: Date;
}

/**
 * Sort by publish date (newest first) and group by Guadeloupe calendar
 * day. Items with missing/invalid timestamps collect in a final
 * "Earlier" group, keeping their incoming order.
 */
export function groupFeedItemsByDate(items: FeedItem[], now = new Date(), lang: Lang = 'en'): FeedDateGroup[] {
  const dated: { item: FeedItem; date: Date }[] = [];
  const undated: FeedItem[] = [];
  for (const item of items) {
    const date = item.timestamp ? new Date(item.timestamp) : null;
    if (date && !Number.isNaN(date.getTime())) dated.push({ item, date });
    else undated.push(item);
  }
  dated.sort((a, b) => b.date.getTime() - a.date.getTime());

  const groups: FeedDateGroup[] = [];
  for (const { item, date } of dated) {
    const key = dayKey(date);
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.items.push(item);
      last.oldestDate = date;
    } else {
      groups.push({
        key,
        label: groupLabel(key, date, now, lang),
        items: [item],
        newestDate: date,
        oldestDate: date,
      });
    }
  }
  if (undated.length) groups.push({ key: 'earlier', label: translate(lang, 'feed.earlier'), items: undated });
  return groups;
}


/** Short date parts in Guadeloupe time, for range labels. */
function shortDateParts(date: Date, lang: Lang = 'en'): { month: string; day: string; year: string } {
  const parts = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    timeZone: FEED_TIME_ZONE,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return { month: get('month'), day: get('day'), year: get('year') };
}

/** "Dec 24 – 26", "Nov 30 – Dec 2", "Dec 26 – Today", "Yesterday – Today". */
function rangeLabel(oldest: Date, newest: Date, now: Date, lang: Lang = 'en'): string {
  const todayKey = dayKey(now);
  const yesterdayKey = dayKey(new Date(now.getTime() - 86_400_000));
  const today = translate(lang, 'feed.today');
  const yesterday = translate(lang, 'feed.yesterday');
  const newestName =
    dayKey(newest) === todayKey ? today : dayKey(newest) === yesterdayKey ? yesterday : null;
  const oldestName =
    dayKey(oldest) === yesterdayKey && newestName === today ? yesterday : null;
  if (oldestName && newestName) return `${oldestName} – ${newestName}`;

  const from = shortDateParts(oldest, lang);
  const to = shortDateParts(newest, lang);
  if (newestName) return `${from.month} ${from.day} – ${newestName}`;
  if (from.year !== to.year)
    return `${from.month} ${from.day}, ${from.year} – ${to.month} ${to.day}, ${to.year}`;
  if (from.month === to.month) return `${from.month} ${from.day} – ${to.day}`;
  return `${from.month} ${from.day} – ${to.month} ${to.day}`;
}

function combineGroups(groups: FeedDateGroup[], now: Date, lang: Lang = 'en'): FeedDateGroup {
  if (groups.length === 1) return groups[0];
  const newestDate = groups[0].newestDate;
  const oldestDate = groups[groups.length - 1].oldestDate;
  return {
    key: groups.map((group) => group.key).join('+'),
    label:
      newestDate && oldestDate ? rangeLabel(oldestDate, newestDate, now, lang) : groups[0].label,
    items: groups.flatMap((group) => group.items),
    newestDate,
    oldestDate,
  };
}

/**
 * Sparse days merge with their neighbours instead of stretching
 * (Luis, 2026-12-29: Local must keep the same masonry as Global /
 * Feel Good — vertical varied tiles, full width, no blank right
 * column, no full-horizontal banners). Consecutive day groups
 * accumulate until they hold at least `minItems` posts (the column
 * count, so every column gets a tile), then render under one
 * date-range header ("Dec 24 – 26"). A trailing sparse remainder
 * folds into the previous group. Only a feed whose dated total is
 * below `minItems` renders a small group — still fixed columns and
 * masonry-sized tiles, never stretched. The undated "Earlier" group
 * never merges into a dated header. Well-filled days (Global,
 * Feel Good) pass through untouched with their own Today / Yesterday
 * / weekday headers.
 */
export function mergeSparseDateGroups(
  groups: FeedDateGroup[],
  minItems: number,
  now = new Date(),
  lang: Lang = 'en',
): FeedDateGroup[] {
  const dated = groups.filter((group) => group.key !== 'earlier');
  const earlier = groups.filter((group) => group.key === 'earlier');

  const merged: FeedDateGroup[] = [];
  let buffer: FeedDateGroup[] = [];
  let bufferCount = 0;
  for (const group of dated) {
    buffer.push(group);
    bufferCount += group.items.length;
    if (bufferCount >= minItems) {
      merged.push(combineGroups(buffer, now, lang));
      buffer = [];
      bufferCount = 0;
    }
  }
  if (buffer.length) {
    if (merged.length) {
      merged[merged.length - 1] = combineGroups([merged[merged.length - 1], ...buffer], now, lang);
    } else {
      merged.push(combineGroups(buffer, now, lang));
    }
  }
  return [...merged, ...earlier];
}

/** Responsive column count matching the old CSS: 2 phone, 3 sm, 4 xl. */
function columnCountForWidth(width: number): number {
  if (width >= 1280) return 4;
  if (width >= 640) return 3;
  return 2;
}

function subscribeToResize(onChange: () => void): () => void {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

function useColumnCount(): number {
  return useSyncExternalStore(
    subscribeToResize,
    () => columnCountForWidth(window.innerWidth),
    () => 2,
  );
}

/**
 * Round-robin distribution: item i goes to column i % columnCount, so
 * the top row reads left-to-right in feed order (item 1 top-left) and
 * each column stacks downward from there. Deterministic — no browser
 * column balancing can reshuffle the opening.
 */
export function distributeRoundRobin<T>(items: T[], columnCount: number): T[][] {
  const columns: T[][] = Array.from({ length: columnCount }, () => []);
  items.forEach((item, index) => columns[index % columnCount].push(item));
  return columns;
}

export function MosaicFeedGrid({ items, renderOther, groupByDate = true }: MosaicFeedGridProps) {
  // Article/news tiles open a near-fullscreen article modal on click
  // (Luis, 2026-12-28 — "Sunrise Glass" tile did nothing). Videos and
  // Instagram keep their own modals.
  const [article, setArticle] = useState<FeedItem | null>(null);
  const { lang, t } = useLanguage();
  const columnCount = useColumnCount();
  if (items.length === 0) return null;

  // Date sections (Today / Yesterday / weekday-date / merged sparse
  // ranges / Earlier). Fixed column count and the masonry size rhythm
  // reset per group, so each section opens with the medium → big
  // vertical → mini sequence and fills the full width. Ungrouped
  // (search) is one section with no header.
  const groups: FeedDateGroup[] = groupByDate
    ? mergeSparseDateGroups(groupFeedItemsByDate(items, new Date(), lang), columnCount, new Date(), lang)
    : [{ key: 'all', label: '', items }];
  // A lone undated group (fallback content) gets no "Earlier" header.
  const showHeaders = groupByDate && !(groups.length === 1 && groups[0].key === 'earlier');

  const renderTile = ({ item, index }: { item: FeedItem; index: number }) => {
    const aspect = tileAspect(item, index);

    if (isYoutubeItem(item)) {
      const props = toYoutubePlayerProps(item);
      if (!props) return null;
      return (
        <div key={item.id}>
          <YouTubePlayer {...props} aspectClass={aspect} />
        </div>
      );
    }
    if (isInstagramItem(item)) {
      return (
        <div key={item.id}>
          <InstagramCard
            title={item.title || item.content || ''}
            content={item.content || ''}
            image={item.image || ''}
            source={(item as any).source}
            postUrl={(item as any).postUrl}
            type={(item as any).type}
            aspectClass={aspect}
          />
        </div>
      );
    }
    return (
      <div
        key={item.id}
        className={`${aspect} cursor-pointer [&>*]:h-full [&>*]:min-h-0`}
        onClick={(e) => {
          // Inner links (e.g. "Read →") keep their own behavior.
          if ((e.target as HTMLElement).closest('a')) return;
          setArticle(item);
        }}
        role="button"
        tabIndex={0}
        aria-label={item.title || t('feed.openArticle')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setArticle(item);
          }
        }}
      >
        {renderOther ? (
          renderOther(item)
        ) : (
          <div className="relative overflow-hidden rounded-2xl bg-card">
            {item.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.image}
                alt={item.title || ''}
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <p className="absolute bottom-3 left-3 right-3 line-clamp-2 text-xs font-medium text-white">
              {item.title}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div className="flex flex-col gap-8">
        {groups.map((group) => {
          const indexed = mosaicOrder(group.items).map((item, index) => ({ item, index }));
          const columns = distributeRoundRobin(indexed, columnCount);
          return (
            <section key={group.key} aria-label={group.label || undefined}>
              {showHeaders && (
                <div className="sticky top-2 z-20 mb-3 flex items-center gap-3">
                  <h3 className="flex items-baseline gap-2 rounded-full bg-background/85 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-foreground shadow-sm ring-1 ring-border/60 backdrop-blur">
                    {group.label}
                    <span className="font-normal normal-case tracking-normal text-muted-foreground">
                      {group.items.length} {group.items.length === 1 ? t('feed.post') : t('feed.posts')}
                    </span>
                  </h3>
                  <div className="h-px flex-1 bg-border/70" />
                </div>
              )}
              <div className="flex items-start gap-2.5 sm:gap-3">
                {columns.map((column, columnIndex) => (
                  <div key={columnIndex} className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-3">
                    {column.map(renderTile)}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      {article && <ArticleModal item={article} onClose={() => setArticle(null)} />}
    </>
  );
}
