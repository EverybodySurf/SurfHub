'use client';

import type { ReactNode } from 'react';
import type { FeedItem } from '@/hooks/use-feed';
import { isYoutubeItem, toYoutubePlayerProps } from '@/lib/youtube-utils';
import { YouTubePlayer } from '@/components/feeds/YouTubePlayer';
import { InstagramCard } from '@/components/feeds/InstagramCard';

/**
 * Mosaic feed grid (Luis, 2026-12-28): one mixed grid instead of separate
 * YouTube / Instagram blocks.
 *
 * Tile shapes (4-col grid on sm+, 2-col on mobile, dense flow):
 * - Landscape video  → 2 cols wide, 16:9 (full width on mobile)
 * - Short / reel     → 1 col, tall 9:16, mingled every few tiles
 * - Photo / other    → 1 col, square
 *
 * Shorts come from item.isShort, computed server-side in /api/feed from
 * video duration (<60s + #shorts tag, or <40s). Instagram reels are tall;
 * other Instagram posts are square.
 */

type TileKind = 'landscape' | 'tall' | 'square';

function tileKind(item: FeedItem): TileKind {
  if (isYoutubeItem(item)) return item.isShort ? 'tall' : 'landscape';
  if (isInstagramItem(item)) {
    return (item as any).type === 'video' || item.isShort ? 'tall' : 'square';
  }
  return 'square';
}

export function isInstagramItem(item: FeedItem): boolean {
  return (
    !item.id.startsWith('curated_') &&
    ((item as any).instagram || item.platform === 'instagram')
  );
}

// Rhythm: landscape anchors, a tall tile every few, a square to break it up.
const PATTERN: TileKind[] = [
  'landscape', 'tall', 'landscape', 'square',
  'tall', 'landscape', 'landscape', 'tall',
  'square', 'landscape', 'tall', 'landscape',
];

/** Interleave items by tile kind following PATTERN, preserving order within each kind. */
export function mosaicOrder(items: FeedItem[]): FeedItem[] {
  const queues: Record<TileKind, FeedItem[]> = { landscape: [], tall: [], square: [] };
  for (const item of items) queues[tileKind(item)].push(item);

  const ordered: FeedItem[] = [];
  let step = 0;
  while (queues.landscape.length || queues.tall.length || queues.square.length) {
    const want = PATTERN[step++ % PATTERN.length];
    // Fall back to whatever remains if the wanted kind is exhausted.
    const kind = queues[want].length
      ? want
      : (['landscape', 'tall', 'square'] as TileKind[]).find((k) => queues[k].length)!;
    ordered.push(queues[kind].shift()!);
  }
  return ordered;
}

interface MosaicFeedGridProps {
  items: FeedItem[];
  /** Render a non-YouTube, non-Instagram item (curated cards etc.) as a square tile. */
  renderOther?: (item: FeedItem) => ReactNode;
}

export function MosaicFeedGrid({ items, renderOther }: MosaicFeedGridProps) {
  const ordered = mosaicOrder(items);
  if (ordered.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 grid-flow-dense">
      {ordered.map((item) => {
        if (isYoutubeItem(item)) {
          const props = toYoutubePlayerProps(item);
          if (!props) return null;
          return <YouTubePlayer key={item.id} {...props} />;
        }
        if (isInstagramItem(item)) {
          return (
            <InstagramCard
              key={item.id}
              title={item.title || item.content || ''}
              content={item.content || ''}
              image={item.image || ''}
              source={(item as any).source}
              postUrl={(item as any).postUrl}
              type={(item as any).type}
              variant={tileKind(item) === 'tall' ? 'tall' : 'square'}
            />
          );
        }
        if (!renderOther) return null;
        return (
          <div key={item.id} className="col-span-1 aspect-square [&>*]:h-full [&>*]:min-h-0">
            {renderOther(item)}
          </div>
        );
      })}
    </div>
  );
}
