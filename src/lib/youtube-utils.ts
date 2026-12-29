/**
 * Shared YouTube utilities for feed components.
 * Extracted to avoid duplication across GoodVibesFeed, GuadeloupeFeed, GlobalSurfFeed.
 */

import type { FeedItem } from '@/hooks/use-feed';

/**
 * Extract YouTube video ID from various URL formats.
 *
 * @example
 *   extractYoutubeId('https://youtu.be/okE2130c4Xw')          → 'okE2130c4Xw'
 *   extractYoutubeId('https://www.youtube.com/watch?v=dQw4w9') → 'dQw4w9'
 *   extractYoutubeId('https://www.youtube.com/embed/abc123')   → 'abc123'
 */
export function extractYoutubeId(url: string): string | null {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([a-zA-Z0-9_-]+)/
  );
  return match ? match[1] : null;
}

/**
 * Extract video ID from any platform URL (YouTube, Instagram, TikTok).
 * Used in GuadeloupeFeed for multi-platform embeds.
 */
export function extractVideoId(url: string, videoType: string): string | null {
  if (videoType === 'youtube') {
    return extractYoutubeId(url);
  }
  if (videoType === 'instagram') {
    const match = url.match(/instagram\.com\/(?:p|reel)\/([a-zA-Z0-9_-]+)/);
    return match ? match[1] : null;
  }
  if (videoType === 'tiktok') {
    const match = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
    return match ? match[1] : null;
  }
  return null;
}

/**
 * Check if a feed item is a YouTube video with a playable URL.
 */
export function isYoutubeItem(item: FeedItem): boolean {
  return item.platform === 'youtube' && !!item.videoUrl;
}

/**
 * Full-bleed thumbnail URL (Luis, 2026-12-28: every tile edge-to-edge,
 * like the Lohan Jules tile — no bars, no gaps).
 *
 * The old sddefault/hqdefault variants are 4:3 canvases with the real
 * frame letterboxed (landscape) or pillarboxed (Shorts) inside black
 * bars, so object-cover alone left bars visible on medium/square/
 * 3:2 tiles. The true-aspect variants have no baked-in bars:
 * - Landscape → hq720 (1280×720, true 16:9)
 * - Short     → oar2 (true 9:16 portrait)
 * Next/Image resizes them to the tile via `sizes`, so delivered bytes
 * stay in the 640px class despite the larger source. Missing variants
 * 404, and YouTubePlayer falls back to sddefault with a CSS zoom-crop
 * that pushes the bars out of frame.
 */
export function youtubeThumbnailUrl(videoId: string, isShort?: boolean): string {
  return isShort
    ? `https://i.ytimg.com/vi/${videoId}/oar2.jpg`
    : `https://i.ytimg.com/vi/${videoId}/hq720.jpg`;
}

/** Always-available 4:3 fallback; needs the bar-crop zoom in the tile. */
export function youtubeThumbnailFallbackUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`;
}

const YT_THUMBNAIL_RE = /i\.ytimg\.com\/vi\/[a-zA-Z0-9_-]+\/(?:sddefault|hqdefault|mqdefault|maxresdefault|hq720|oar2|oardefault|default)\.jpg/;

/**
 * Map a FeedItem to YouTubePlayer props.
 * Returns null if the item isn't a valid YouTube video.
 */
export function toYoutubePlayerProps(item: FeedItem): {
  videoId: string;
  title: string;
  channelTitle: string;
  channelId: string;
  thumbnail: string;
  isShort?: boolean;
} | null {
  if (!isYoutubeItem(item) || !item.videoUrl) return null;

  const videoId = extractYoutubeId(item.videoUrl);
  if (!videoId) return null;

  return {
    videoId,
    title: item.title || item.content || '',
    channelTitle: (item as any).channelTitle || item.source || 'YouTube',
    channelId: (item as any).channelId || '',
    // Swap stock ytimg variants for the true-aspect full-bleed one;
    // keep a genuinely custom (non-ytimg) image as supplied.
    thumbnail:
      item.image && !YT_THUMBNAIL_RE.test(item.image)
        ? item.image
        : youtubeThumbnailUrl(videoId, item.isShort),
    isShort: item.isShort,
  };
}
