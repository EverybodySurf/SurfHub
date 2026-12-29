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

## Feature ideas — Luis, 2026-12-28 evening
- [ ] Crowdsourced board rentals: locals rent boards from their garage (~$10/day) for income; visitors avoid shop prices/board bags. Trust first: before/after photos, deposit hold, damage terms, two-way ratings. MVP: listings (photos, type/size, price, pickup near break, availability) + request flow, settle outside platform; payments/deposit later via a single payments module (one door). Seed with 10–20 boards from people Luis knows. Expand: contact local surf shops / rental places, notify them people are interested (demand signal / partnerships).
- [ ] Social surf guide (etiquette + stewardship), FR/EN: lineup rhythm — closest to peak has priority, no drop-ins/snaking, paddle wide, rotation, watch a set first, greet people; local priority explained with respect; spot respect — parking, dawn quiet, trash, reef-safe sunscreen, support local businesses, basic French greetings; safety — rips, reef, leash, limits. Short version per spot on map; bundle guide with every board rental. Spot-specific notes vetted by locals; never expose sensitive spots.
- [ ] Marketing / sharing plan to explore: SurfHub is Luis's love project/baby — share the build journey. Channels: Facebook (talk about it there), YouTube (Luis lives there — main channel), Instagram (learning the ropes), Reddit (barely uses it; his brother does — maybe jump in). Work out a sharing rhythm that feels like storytelling, not ads.
- [ ] Curation scoring candidate: Jev (TypeSafe AI, System One decision model) — typed yes/no (noul), choice, score with probabilities; ~$0.042/M input tokens, no output charge (est. cents/month at SurfHub scale). Use for feed assignment (local/global/feel-good), quality score, approval gating by confidence. Caveat: text-only, cannot judge thumbnails visually — pair with metadata signals (views, channel, duration) and/or a vision model for thumbnail quality. Test on real feed items before adopting; vendor benchmarks unaudited.

- Luis staging check 2026-12-28 evening (iPad): masonry smooth, looks good, "good job"; directory check in progress. Jev: possibility list only, wiring held off at Luis direction same evening.

## Directory redesign notes (Luis, 2026-12-28 evening brainstorm)
- Model: Airbnb-style directory for Guadeloupe first. Beautiful images that pull you in — beaches, restaurants, places we like — you click because it attracts you, you want to go.
- Image + story: every place gets a beautiful image AND its story — what it is, why it is what it is. Treated by the images, fed by the story.
- Category selection under that to refine (beaches, restaurants, shops, rentals, etc.).
- Include all the spots/sites we know in the directory.
- Fast search over our own directory data: someone with an issue or a quick question jumps in, searches, boom — quick answer from our data. We are creating a searchable database; that is the asset.
- Surf history fits in here too (stories layer).
- Reference directories discussed: Google Maps/Business, Yelp, TripAdvisor, Airbnb, AllTrails, Nomad List; surf: Surfline spot guides, Wannasurf, Magicseaweed. Winners = map + photos + trust/reviews + fresh info + claimable listings.

## Forum — open it up (Luis, 2026-12-28 evening)
- Forum is currently "Coming soon" — Luis wants to open it and invite people in, have some fun.
- Invite people to talk about board rentals, posts they saw, etc. Free voice — "speak your truth" in the forum.
- Seed topics to consider: board rentals, today's conditions, spot stories/history, etiquette/guide discussion, gear for sale/rent, meetups.
- Needs: low-friction posting, spam/abuse moderation, Luis admin delete/pin.

- PROMOTED staging → main/production 2026-12-28 evening per Luis approval (landing, map, Local/Global/Feel Good feeds feel good).
- Directory redesign DONE on staging 2026-12-28 evening (Luis approved starting): Airbnb-style masonry, 56 entries (22 beaches/spots + 34 amenities), image+story cards, category chips, instant accent-insensitive search with synonyms, /directory/[slug] detail pages with story/facts/nearby, low-key spots get no pin. Photo gaps: no real place photos in data — spots use illustrative hero surf imagery (labeled), amenities use designed gradient/icon placeholders; Luis to supply real photos. Awaiting Luis eyeball on staging before main.
- Social Surf Guide DONE on staging 2026-12-28 evening (Luis approved): /guide FR/EN toggle, lineup etiquette, local priority, stewardship, safety, short version hero, linked from header nav + spot detail pages. Brief documented-history intro with cited sources (Britannica, UH Manoa, Wave Safari, Que faire en Guadeloupe): Polynesian roots, Freeth 1907/Duke 1914-15, Karukera Surf Club 1985, Le Moule championships 1993/1995/1997, Ville de Surf label; framed as living archive for forum contributions. Expand history later. Awaiting Luis eyeball before main.
- Full-bleed feed thumbnails DONE on staging 2026-12-28 evening (Luis: every tile edge-to-edge like Lohan Jules): true-aspect YouTube variants (hq720 landscape / oar2 Shorts) replace 4:3 sddefault/hqdefault with baked-in black bars; Next/Image `sizes` keeps delivered bytes 640px-class; sddefault fallback zoom-crops bars out when a variant 404s. Awaiting Luis eyeball before main.
- Voice search DONE on staging 2026-12-28 evening: mic button in homepage search bar (Web Speech API, interim transcript, pulsing listening state, unsupported-browser disabled state, mic-denied message). "surf report <spot>" spoken/typed intent routes to /swell-forecaster?spot=<spot>, which prefills and auto-runs (accent-insensitive spot matching). Awaiting Luis eyeball before main.
- Directory detail visual-first DONE on staging 2026-12-28 evening (Luis: image ~3/4 of page, info ~1/4): /directory/[slug] hero is full-bleed 75svh with title/area/fact chips overlaid, story+facts+links compact below, nearby kept; photo-less amenities get a shorter gradient placeholder hero. Awaiting Luis eyeball before main.
- Forum MVP DONE on staging 2026-12-28 evening (Luis: open it up, speak your truth): /forum live with seeded pinned topics (board rentals, today's conditions, spot stories/history living archive tied to /guide, etiquette, gear sale/rent, meetups), threads+replies, name+message no account wall, Blob one-door storage (surfhub/forum.json via src/lib/forum.ts), honeypot/length/link/rate spam basics, header nav un-coming-sooned. Admin pin/delete built but gated by FORUM_ADMIN_KEY env var — Luis to set it in Vercel (Preview+Production) to enable; until then admin actions return 501. Known MVP limits: single-JSON read-modify-write race on simultaneous posts, in-memory rate limit per instance, no accounts/editing/notifications. Awaiting Luis eyeball before main.
- Feed date grouping DONE on staging 2026-12-28 late evening (Luis: show date as you scroll, group by date): Local/Global/Feel Good grouped Today / Yesterday / weekday-date / Earlier (undated last), Guadeloupe timezone boundaries, sticky date pill header per section, masonry size rhythm resets per day group. Search results keep relevance order (no grouping). Awaiting Luis eyeball before main.

- Homepage order (Luis 2026-12-29): hero images → map → directory preview (featured wall, chips/search, 16 cap) → feed. Directory pushes socials/feed down.
- Homepage guide teaser after directory (Luis 2026-12-29): hero → map → directory → guide teaser → feed.

- Homepage order (Luis 2026-12-29): hero → map → directory → guide → surf reports → forum → feed. Surf reports section live snapshot key spots; forum teaser latest threads.
