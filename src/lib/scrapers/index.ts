/**
 * Feed source services — convenience exports.
 * Browser scrapers (Playwright/Puppeteer/CDP in-request) were removed in the
 * 2026-12 cleanup: they cannot run on Vercel serverless. Instagram/X content
 * now arrives via curated embeds + ingested data (docs/ig-feed-system.md).
 */

export { scrapeYouTube } from './youtube-scraper';

export * from './types';
