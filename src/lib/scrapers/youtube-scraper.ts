/**
 * YouTube Scraper Service
 *
 * Consolidates two previous implementations:
 * - scraper.ts (YouTube Data API + Puppeteer fallback)
 * - scraper-cdp.ts (YouTube Data API — pure HTTP)
 *
 * Strategy: YouTube Data API v3 only (no browser needed).
 */

import type { YouTubeVideo, ScrapeResult } from './types';

export async function scrapeYouTube(query: string = 'surf waves 2024', maxResults: number = 30, order: 'date' | 'relevance' = 'date'): Promise<ScrapeResult<YouTubeVideo>> {
  const scrapedAt = new Date().toISOString();

  // Official API only — headless browser scraping cannot run on Vercel
  // serverless and was removed in the 2026-12 cleanup.
  return scrapeYouTubeAPI(query, maxResults, scrapedAt, order);
}

/**
 * YouTube Data API v3 — pure HTTP, no browser needed
 */
async function scrapeYouTubeAPI(query: string, maxResults: number, scrapedAt: string, order: 'date' | 'relevance' = 'date'): Promise<ScrapeResult<YouTubeVideo>> {
  const API_KEY = process.env.YOUTUBE_API_KEY;

  if (!API_KEY) {
    console.log('⚠️ YouTube: no YOUTUBE_API_KEY');
    return { success: false, method: 'youtube-api', error: 'No API key', scrapedAt };
  }

  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=${maxResults}&order=${order}&key=${API_KEY}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      return { success: false, method: 'youtube-api', error: 'No results', scrapedAt };
    }

    return {
      success: true,
      method: 'youtube-api',
      items: data.items.map((item: any) => {
        const videoId = item.id.videoId;
        return {
          id: videoId,
          title: item.snippet.title,
          content: item.snippet.description?.slice(0, 100) || '',
          source: item.snippet.channelTitle,
          timestamp: item.snippet.publishedAt,
          hasValidTimestamp: true,
          platform: 'youtube' as const,
          image: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
          videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
          channelId: item.snippet.channelId,
          channelTitle: item.snippet.channelTitle,
        };
      }),
      scrapedAt,
    };
  } catch (error: any) {
    console.error('YouTube API error:', error.message);
    return { success: false, method: 'youtube-api', error: error.message, scrapedAt };
  }
}
