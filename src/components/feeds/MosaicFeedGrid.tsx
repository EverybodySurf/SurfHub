'use client';

import type { ReactNode } from 'react';
import type { FeedItem } from '@/hooks/use-feed';
import { isYoutubeItem, toYoutubePlayerProps } from '@/lib/youtube-utils';
import { YouTubePlayer } from '@/components/feeds/YouTubePlayer';
import { InstagramCard } from '@/components/feeds/InstagramCard';

/**
 * Pinterest-style masonry feed (Luis, 2026-12-28): true masonry via CSS
 * columns — tiles flow down each column at varied heights, tight gaps,
 * image-first with rounded corners. One mixed wall instead of separate
 * YouTube / Instagram blocks.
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

// Rhythm (Luis, 2026-12-28 evening): open with the bigger vertical
// top-left, a mini tile right under it, then the vertical rhythm
// continues mixed with landscape anchors and photos. With column flow
// this keeps every column mixed instead of one column collecting all
// the tall tiles. If a feed has no tall item, mosaicOrder falls back
// to whatever remains, so the opening degrades gracefully.
const PATTERN: TileKind[] = [
  'tall', 'photo', 'tall', 'landscape',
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
  // Opening rhythm: hero vertical at full 9:16, mini tile under it.
  if (index === 0 && tileKind(item) === 'tall') return 'aspect-[9/16]';
  if (index === 1) return 'aspect-square';
  const options = ASPECTS[tileKind(item)];
  let hash = index;
  for (let i = 0; i < item.id.length; i++) hash += item.id.charCodeAt(i);
  return options[hash % options.length];
}

interface MosaicFeedGridProps {
  items: FeedItem[];
  /** Render a non-YouTube, non-Instagram item (curated cards etc.) as a photo tile. */
  renderOther?: (item: FeedItem) => ReactNode;
}

export function MosaicFeedGrid({ items, renderOther }: MosaicFeedGridProps) {
  const ordered = mosaicOrder(items);
  if (ordered.length === 0) return null;

  return (
    <div className="columns-2 sm:columns-3 xl:columns-4 gap-2.5 sm:gap-3 [column-fill:_balance]">
      {ordered.map((item, index) => {
        const aspect = tileAspect(item, index);
        const tileClass = 'mb-2.5 sm:mb-3 break-inside-avoid';

        if (isYoutubeItem(item)) {
          const props = toYoutubePlayerProps(item);
          if (!props) return null;
          return (
            <div key={item.id} className={tileClass}>
              <YouTubePlayer {...props} aspectClass={aspect} />
            </div>
          );
        }
        if (isInstagramItem(item)) {
          return (
            <div key={item.id} className={tileClass}>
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
        if (!renderOther) return null;
        return (
          <div key={item.id} className={`${tileClass} ${aspect} [&>*]:h-full [&>*]:min-h-0`}>
            {renderOther(item)}
          </div>
        );
      })}
    </div>
  );
}
