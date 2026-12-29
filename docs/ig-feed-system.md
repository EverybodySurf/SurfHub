# SurfHub Instagram feed system — curated embeds

Goal (Luis, 2026-12-28): a self-sustaining IG presence across three feeds —
**feelgood** (algorithm-tuned to feel good), **local** (Guadeloupe creatives
& businesses), **global** (WSL/pro surfers) — with human quality control.
No scraping in production, no API keys required.

## Model

1. **Sources registry** (`src/lib/curate/ig-sources.ts` + admin Sources UI →
   `sources.json` in Blob): accounts we curate from, tagged by feed/kind.
   Adding an account = one entry. `verified` marks handles a human confirmed.
2. **Ingest** (`src/lib/curate/ig-ingest.ts`): a post URL becomes a queue
   item — shortcode parsed, feed classified (`feed-classifier.ts`), auto-scored
   against feed criteria (`criteria.ts`: keywords, exclusions, credit,
   location), thumbnail refreshed at ingest via public oEmbed so cards never
   rely on expiring signed CDN URLs.
3. **Curation queue** (`queue.json` in Blob): pending → approved/rejected in
   admin. Only approved items reach `/api/feed`. This is the quality gate.
4. **Playback**: official `instagram.com/p/<code>/embed/` iframe in the
   existing modal (full-screen toggle included). Durable, ToS-clean.

## Discovery — finding hot/new accounts, self-sustaining

- Every ingested caption yields @mentions + #hashtags
  (`extractDiscoverySignals`). Mentions of accounts not in the registry, and
  posts under tracked hashtags (#surfingguadeloupe, #gwada, #soulsurfing,
  #wsl…), become **queue suggestions** — never auto-published.
- Approving a suggestion twice from the same account is the signal to promote
  it into the registry (admin Sources UI).
- Feelgood tuning lives in `criteria.ts` keywords/exclusions + sentiment
  threshold; adjust there, scores follow.

## Ingest workers (future, optional)

The queue accepts POSTs today (admin paste). A worker on Luis's VPS/laptop
(SurfSense/OpenClaw) can later POST candidate URLs from registry accounts and
tracked hashtags on a schedule — same endpoint, same quality gate. The old
in-request Playwright/Puppeteer scrapers were removed 2026-12: they cannot
run on Vercel and produced expiring thumbnails.

## Known limits

- oEmbed thumbnails can fail for private/removed posts → card is embed-only.
- Registry seed handles marked `verified: false` need a human check before
  any automated ingest trusts them.
