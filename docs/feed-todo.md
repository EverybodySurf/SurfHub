# SurfHub feed to-do

From Luis, 2026-12-28 (voice call, reviewing staging preview):

1. ~~**Feed order:**~~ DONE 2026-12-28 — Local first, then Global, then Feel Good last.**
   Local is the first feed visitors land on.
2. ~~**Mosaic grid layout**~~ DONE 2026-12-28 (MosaicFeedGrid) — for the feeds: one mixed grid instead of
   separate YouTube/Instagram blocks — landscape videos (YouTube style,
   Instagram landscape too) spanning wider, with Shorts/reels (tall 9:16)
   mingled in every few tiles. A nice mix of both.
   - Note: detect Shorts by duration (<60s); YouTube search doesn't label them.

Already done locally on staging, awaiting push:
- Dark-mode map tiles: CARTO (API-key gated) → filtered OSM tiles.
- YouTube thumbnails: mqdefault (320px) → sddefault (640px).

## Added 2026-12-28 (Luis, voice call)
- [x] Favicon: DONE 2026-12-28 — src/app/icon.svg (pink Waves on dark) + metadata icons in layout.tsx. Was: use the pink wave icon from the logo (left of the SurfHub wordmark) as the site favicon / app icon.
- [x] BUG: surf report / current conditions search returns an error on staging (Luis hit it 2026-12-28; searched spot name unclear from voice transcript — reproduce and fix). FIXED 2026-12-28: partial/accent-insensitive known-spot matching ("Havre" → Petit Havre), search errors now shown in UI instead of console-only, non-JSON error guard in actions.
- [x] Mosaic design pass: DONE 2026-12-28 — Pinterest masonry (CSS columns, varied aspect per tile, rounded-2xl, tight gaps). Was: explore a beautiful Pinterest-style masonry layout for the feeds (varied tile heights, tight rhythm) vs current grid; prototype options for Luis to pick.
