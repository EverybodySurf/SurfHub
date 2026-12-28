/**
 * Instagram ingest helpers for the curated-embeds model.
 *
 * No scraping, no API key: a post enters the curation queue by URL
 * (admin paste, discovery suggestion, or future ingest worker), gets
 * classified + auto-scored, and only reaches the feed after approval.
 * Playback is the official embed iframe; thumbnails are refreshed at
 * ingest via oEmbed so cards never depend on expiring signed CDN URLs
 * captured weeks earlier.
 */
import { classifyFeed } from '../feed-classifier';
import { scoreContent, type FeedType, type PendingItem } from './criteria';

const IG_URL = /instagram\.com\/(p|reel|reels)\/([A-Za-z0-9_-]+)/;

export function parseInstagramUrl(url: string): { shortcode: string; isReel: boolean } | null {
  const m = url.match(IG_URL);
  return m ? { shortcode: m[2], isReel: m[1] !== 'p' } : null;
}

export const instagramEmbedUrl = (shortcode: string) =>
  `https://www.instagram.com/p/${shortcode}/embed/`;

/** Fresh thumbnail via public oEmbed; null when unavailable (card falls back to embed-only). */
export async function fetchInstagramThumbnail(url: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://api.instagram.com/oembed/?url=${encodeURIComponent(url)}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.thumbnail_url === 'string' ? data.thumbnail_url : null;
  } catch {
    return null;
  }
}

/** Extract @mentions and #hashtags — raw material for source discovery. */
export function extractDiscoverySignals(text: string): { mentions: string[]; hashtags: string[] } {
  const mentions = Array.from(text.matchAll(/@([A-Za-z0-9_.]+)/g), (m) => m[1].toLowerCase());
  const hashtags = Array.from(text.matchAll(/#([A-Za-z0-9_]+)/g), (m) => m[1].toLowerCase());
  return { mentions: [...new Set(mentions)], hashtags: [...new Set(hashtags)] };
}

/** Build a queue-ready PendingItem from an IG post URL + known metadata. */
export async function buildIgQueueItem(input: {
  url: string;
  title?: string;
  content?: string;
  creator?: string;
  location?: string;
  feed?: FeedType;
}): Promise<PendingItem | null> {
  const parsed = parseInstagramUrl(input.url);
  if (!parsed) return null;
  const feed =
    input.feed ??
    classifyFeed(input.content ?? '', input.creator ?? '', input.title ?? '');
  const item: PendingItem = {
    id: `ig-${parsed.shortcode}`,
    source: 'instagram',
    url: input.url,
    title: input.title ?? '',
    content: input.content ?? '',
    creator: input.creator,
    location: input.location,
    feed,
    type: parsed.isReel ? 'reel' : 'photo',
    image: (await fetchInstagramThumbnail(input.url)) ?? undefined,
    videoUrl: parsed.isReel ? instagramEmbedUrl(parsed.shortcode) : undefined,
    videoType: 'instagram',
    autoScore: 0,
    status: 'pending',
    submittedAt: new Date().toISOString(),
  };
  item.autoScore = scoreContent(item, feed);
  return item;
}
