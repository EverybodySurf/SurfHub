'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';

import { GoodVibesFeed } from '@/components/feeds/GoodVibesFeed';
import { GuadeloupeFeed } from '@/components/feeds/GuadeloupeFeed';
import { GlobalSurfFeed } from '@/components/feeds/GlobalSurfFeed';
import SurfMapSection from '@/components/surf-map/SurfMapSection';
import { HeroCollageSlot } from '@/components/hero/HeroCollageSlot';
import { MapPin, X, Loader2, ChevronDown } from 'lucide-react';
import { MosaicFeedGrid } from '@/components/feeds/MosaicFeedGrid';
import { VoiceSearchButton } from '@/components/search/VoiceSearchButton';
import { ReportStatus, type ReportStatusState } from '@/components/search/ReportStatus';
import { HomeDirectorySection } from '@/components/directory/HomeDirectorySection';
import { HomeGuideTeaser } from '@/components/guide/HomeGuideTeaser';
import { HomeSurfReports } from '@/components/home/HomeSurfReports';
import { HomeForumTeaser } from '@/components/home/HomeForumTeaser';
import { CommunityCallout } from '@/components/home/CommunityCallout';
import type { FeedItem } from '@/hooks/use-feed';
import { useLanguage } from '@/lib/i18n';

import type { CardSize } from '@/data/hero-collage-data';
import { heroSets, pickHeroSet } from '@/data/hero-sets';

type FeedType = 'feelgood' | 'local' | 'global';

/**
 * "surf report <spot>" intent (Luis, 2026-12-28): spoken or typed
 * queries starting with "surf report" route to the swell forecaster
 * for that spot instead of video search. Returns the spot (possibly
 * empty), or null when the query isn't a surf-report intent.
 */
function parseSurfReportIntent(query: string): string | null {
  const match = query
    .trim()
    .match(/^(?:surf\s+reports?|rapport(?:\s+de)?\s+surf|m[ée]t[ée]o\s+surf|informe(?:\s+de)?\s+surf|relat[óo]rio(?:\s+de)?\s+surf|surfbericht|bollettino\s+surf|surfrapport)\b[\s:,\-]*(?:for\s+|at\s+|in\s+|pour\s+|à\s+|para\s+|per\s+|für\s+|voor\s+)?(.*)$/i);
  return match ? match[1].trim() : null;
}
import { shuffleArray, generateCollageLayout } from '@/lib/surf-map/image-utils';

export default function HomePage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [activeFeed, setActiveFeed] = useState<FeedType>('local');
  const [scrollY, setScrollY] = useState(0);
  const [layout, setLayout] = useState(generateCollageLayout());
  const [isHovered, setIsHovered] = useState<number | null>(null);
  
  const heroRef = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLElement>(null);
  const guideRef = useRef<HTMLElement>(null);
  const feedRef = useRef<HTMLElement>(null);
  
  // Instant paint: pre-cached local WebP sets, rotated between visits.
  // No external API is awaited; pool refresh happens in the background
  // via /api/hero/fetch (admin) and is re-cached into sets.
  const [heroSet] = useState(() => heroSets[0]);
  const [activeHeroSet, setActiveHeroSet] = useState(heroSet);
  useEffect(() => { setActiveHeroSet(pickHeroSet()); }, []);

  const heroCollageItems = activeHeroSet.map((img, i) => ({
    id: `hero-set-${i}`,
    image: img.file,
    title: img.photographer,
    content: img.alt,
    type: 'photo' as const,
    feed: 'feelgood' as FeedType,
    size: 'square' as CardSize,
  }));


  // Homepage video search — same /api/feed door (?q=), results replace
  // the feed tabs in the same mosaic grid while a query is active.
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [searchItems, setSearchItems] = useState<FeedItem[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [reportStatus, setReportStatus] = useState<ReportStatusState | null>(null);
  const [mapOverlayOpen, setMapOverlayOpen] = useState(false);

  // Submit a query (Enter or voice final): "surf report <spot>" routes
  // to the forecaster; anything else is a video search.
  const submitQuery = useCallback((raw: string) => {
    const q = raw.trim();
    if (!q) return;
    const spot = parseSurfReportIntent(q);
    if (spot !== null) {
      // Feedback node before navigating (Luis, 2026-12-30).
      setReportStatus({ phase: 'loading', spot: spot || q, query: q });
      setTimeout(() => {
        router.push(spot ? `/swell-forecaster?spot=${encodeURIComponent(spot)}` : '/swell-forecaster');
      }, 650);
      return;
    }
    setActiveQuery(q);
  }, [router]);

  // Debounced search-as-you-type (Enter submits immediately via form).
  // Paused while voice is listening (interim transcript fills the box)
  // and for surf-report intent (Enter/mic-final routes to forecaster).
  useEffect(() => {
    const q = searchInput.trim();
    if (!q) { setActiveQuery(''); return; }
    if (q.length < 3 || voiceListening) return;
    if (parseSurfReportIntent(q) !== null) return;
    const t = setTimeout(() => setActiveQuery(q), 700);
    return () => clearTimeout(t);
  }, [searchInput, voiceListening]);

  useEffect(() => {
    if (!activeQuery) { setSearchItems([]); setSearchError(null); return; }
    let cancelled = false;
    setSearchLoading(true);
    setSearchError(null);
    fetch(`/api/feed?q=${encodeURIComponent(activeQuery)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`API responded with ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        setSearchItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch((e) => {
        if (cancelled) return;
        setSearchError(e instanceof Error ? e.message : 'Search failed');
        setSearchItems([]);
      })
      .finally(() => { if (!cancelled) setSearchLoading(false); });
    return () => { cancelled = true; };
  }, [activeQuery]);

  const clearSearch = () => { setSearchInput(''); setActiveQuery(''); };

  const titleOffset = scrollY * 0.3;
  const collageOffset = scrollY * 0.15;
  
  return (
    <div className="min-h-screen bg-background snap-y snap-mandatory overflow-y-auto" style={{ scrollBehavior: 'smooth' }}>
      
      {/* ═══════════════════════════════════════════════════════════════
          HERO — Dense Overlapping Collage (20 slots, full coverage)
          ═══════════════════════════════════════════════════════════════ */}
      <section ref={heroRef} id="hero-section" className="relative h-screen overflow-hidden bg-black snap-start">
        
        {/* Base background gradient layer */}
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-gray-900 via-black to-gray-800" />
        
        {/* Collage grid — EXPLICIT placement, full coverage, NO gaps */}
        <div 
          className="absolute inset-0 z-1 grid grid-cols-12 grid-rows-10 gap-0 h-full"
          style={{ transform: `translateY(${collageOffset}px)` }}
        >
          {/* COLUMN 1-4 — Left side anchors */}
          <div className="col-[1_/_5] row-[1_/_11] h-full w-full">
            <HeroCollageSlot item={heroCollageItems[0]} index={0} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[0]} scale={layout.scaleVariations[0]} isHovered={isHovered === 0} onHover={setIsHovered} styleOverrides={{ zIndex: 5 }} />
          </div>
          <div className="col-[1_/_3] row-[1_/_6] h-full w-full">
            <HeroCollageSlot item={heroCollageItems[1]} index={1} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[1]} scale={layout.scaleVariations[1]} isHovered={isHovered === 1} onHover={setIsHovered} styleOverrides={{ zIndex: 10 }} />
          </div>
          
          {/* COLUMN 5-8 — Center coverage */}
          <div className="col-[5_/_9] row-[1_/_6] h-full w-full">
            <HeroCollageSlot item={heroCollageItems[2]} index={2} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[2]} scale={layout.scaleVariations[2]} isHovered={isHovered === 2} onHover={setIsHovered} styleOverrides={{ zIndex: 15 }} />
          </div>
          <div className="col-[5_/_9] row-[5_/_8] h-full w-full">
            <HeroCollageSlot item={heroCollageItems[3]} index={3} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[3]} scale={layout.scaleVariations[3]} isHovered={isHovered === 3} onHover={setIsHovered} styleOverrides={{ zIndex: 20 }} />
          </div>
          <div className="col-[5_/_9] row-[7_/_11] h-full w-full">
            <HeroCollageSlot item={heroCollageItems[4]} index={4} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[4]} scale={layout.scaleVariations[4]} isHovered={isHovered === 4} onHover={setIsHovered} styleOverrides={{ zIndex: 25 }} />
          </div>
          
          {/* COLUMN 9-12 — Right side, full coverage */}
          <div className="col-[11_/_13] row-[1_/_11] h-full w-full">
            <HeroCollageSlot item={heroCollageItems[5]} index={5} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[5]} scale={layout.scaleVariations[5]} isHovered={isHovered === 5} onHover={setIsHovered} styleOverrides={{ zIndex: 8 }} />
          </div>
          <div className="col-[9_/_12] row-[1_/_6] h-full w-full">
            <HeroCollageSlot item={heroCollageItems[6]} index={6} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[6]} scale={layout.scaleVariations[6]} isHovered={isHovered === 6} onHover={setIsHovered} styleOverrides={{ zIndex: 12 }} />
          </div>
          <div className="col-[9_/_12] row-[5_/_8] h-full w-full">
            <HeroCollageSlot item={heroCollageItems[7]} index={7} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[7]} scale={layout.scaleVariations[7]} isHovered={isHovered === 7} onHover={setIsHovered} styleOverrides={{ zIndex: 18 }} />
          </div>
          <div className="col-[9_/_12] row-[7_/_11] h-full w-full">
            <HeroCollageSlot item={heroCollageItems[8]} index={8} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[8]} scale={layout.scaleVariations[8]} isHovered={isHovered === 8} onHover={setIsHovered} styleOverrides={{ zIndex: 22 }} />
          </div>
          <div className="col-[9_/_13] row-[1_/_4] h-full w-full">
            <HeroCollageSlot item={heroCollageItems[9]} index={9} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[9]} scale={layout.scaleVariations[9]} isHovered={isHovered === 9} onHover={setIsHovered} styleOverrides={{ zIndex: 28 }} />
          </div>
          
          {/* FILLER SLOTS (10) */}
          <div className="hidden md:block col-[3_/_5] row-[3_/_5] h-full w-full"><HeroCollageSlot item={heroCollageItems[10]} index={10} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[10]} scale={layout.scaleVariations[10]} isHovered={isHovered === 10} onHover={setIsHovered} styleOverrides={{ zIndex: 30 }} /></div>
          <div className="hidden md:block col-[4_/_6] row-[4_/_6] h-full w-full"><HeroCollageSlot item={heroCollageItems[11]} index={11} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[11]} scale={layout.scaleVariations[11]} isHovered={isHovered === 11} onHover={setIsHovered} styleOverrides={{ zIndex: 32 }} /></div>
          <div className="hidden md:block col-[6_/_8] row-[3_/_4] h-full w-full"><HeroCollageSlot item={heroCollageItems[12]} index={12} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[12]} scale={layout.scaleVariations[12]} isHovered={isHovered === 12} onHover={setIsHovered} styleOverrides={{ zIndex: 34 }} /></div>
          <div className="hidden md:block col-[7_/_9] row-[4_/_5] h-full w-full"><HeroCollageSlot item={heroCollageItems[13]} index={13} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[13]} scale={layout.scaleVariations[13]} isHovered={isHovered === 13} onHover={setIsHovered} styleOverrides={{ zIndex: 36 }} /></div>
          <div className="hidden md:block col-[8_/_10] row-[2_/_4] h-full w-full"><HeroCollageSlot item={heroCollageItems[14]} index={14} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[14]} scale={layout.scaleVariations[14]} isHovered={isHovered === 14} onHover={setIsHovered} styleOverrides={{ zIndex: 38 }} /></div>
          <div className="hidden md:block col-[10_/_12] row-[3_/_5] h-full w-full"><HeroCollageSlot item={heroCollageItems[15]} index={15} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[15]} scale={layout.scaleVariations[15]} isHovered={isHovered === 15} onHover={setIsHovered} styleOverrides={{ zIndex: 40 }} /></div>
          <div className="hidden md:block col-[3_/_4] row-[6_/_8] h-full w-full"><HeroCollageSlot item={heroCollageItems[16]} index={16} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[16]} scale={layout.scaleVariations[16]} isHovered={isHovered === 16} onHover={setIsHovered} styleOverrides={{ zIndex: 42 }} /></div>
          <div className="hidden md:block col-[8_/_9] row-[6_/_8] h-full w-full"><HeroCollageSlot item={heroCollageItems[17]} index={17} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[17]} scale={layout.scaleVariations[17]} isHovered={isHovered === 17} onHover={setIsHovered} styleOverrides={{ zIndex: 44 }} /></div>
          <div className="hidden md:block col-[1_/_3] row-[8_/_10] h-full w-full"><HeroCollageSlot item={heroCollageItems[18]} index={18} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[18]} scale={layout.scaleVariations[18]} isHovered={isHovered === 18} onHover={setIsHovered} styleOverrides={{ zIndex: 46 }} /></div>
          <div className="hidden md:block col-[6_/_7] row-[6_/_7] h-full w-full"><HeroCollageSlot item={heroCollageItems[19]} index={19} className="relative overflow-hidden h-full w-full" opacity={layout.opacities[19]} scale={layout.scaleVariations[19]} isHovered={isHovered === 19} onHover={setIsHovered} styleOverrides={{ zIndex: 48 }} /></div>
        </div>
        
        {/* Light gradient overlay for title readability */}
        <div className="absolute inset-0 z-20 bg-gradient-to-b from-black/20 via-black/10 to-black/25" />
        
        {/* Title overlay */}
        <div className="relative z-30 h-screen flex flex-col items-center justify-center px-8 md:px-12">
          <div className="flex flex-col items-center -mt-12">
            <div 
              className="flex flex-col items-start mb-4"
              style={{ transform: `translateY(${titleOffset}px)` }}
            >
              <span 
                className="text-[1.8rem] md:text-[2.5rem] font-black tracking-[-0.01em] bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent"
              >
                SurfHub
              </span>
              <h1 className="text-5xl md:text-7xl lg:text-9xl font-black tracking-[-0.08em] text-white leading-none">
                Guadeloupe
              </h1>
            </div>
            <p 
              className="text-base md:text-lg lg:text-xl text-white/90 max-w-md mx-auto mb-6 text-center px-8 md:px-12 font-medium drop-shadow-lg"
              style={{ transform: `translateY(${titleOffset * 0.7}px)` }}
            >
              {t('home.tagline')}
            </p>
          </div>
          
          {/* Scroll down cue */}
          <button 
            onClick={() => {
              mapRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 group flex flex-col items-center gap-3 text-white/40 hover:text-white/70 transition-colors"
          >
            <span className="text-xs tracking-wider text-white/80 font-medium drop-shadow-lg transition-colors">
              {t('home.scrollCue')}
            </span>
            <svg
              className="h-8 w-8 text-white/40 group-hover:text-white/70 animate-bounce transition-colors"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          MAP — Full-viewport section, the main attraction
          ═══════════════════════════════════════════════════════════════ */}
      <section 
        ref={mapRef}
        id="surf-map-section" 
        className="relative h-screen overflow-hidden snap-start bg-background"
      >
        {/* Map label floating top-center */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/30 backdrop-blur-sm border border-white/10">
            <MapPin className="h-3 w-3 text-cyan-400" />
            <span className="text-[10px] uppercase tracking-widest text-white/70 font-medium">{t('home.exploreMap')}</span>
          </div>
        </div>
        
        {/* Bottom storytelling pill (Luis, 2026-12-29, options 1+2):
            cooperative gestures + first-touch hint handle map escape, so
            no top chevron; this pill stays as the doorway into the
            surf guide (directory last, Luis 2026-12-29). 30% opaque / 70% see-through, clear of Safari's
            bottom bar. z above Leaflet panes/controls (≤1100), below
            header (1200) and modals. */}
        <button
          onClick={() => guideRef.current?.scrollIntoView({ behavior: 'smooth' })}
          aria-label={t('guide.teaserTitle')}
          style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 4.5rem)' }}
          className={`absolute left-1/2 z-[1120] flex min-h-11 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-black/30 py-2 pl-4 pr-3 text-white shadow-md backdrop-blur-[2px] transition-all duration-300 hover:bg-black/50 ${mapOverlayOpen ? 'pointer-events-none translate-y-2 opacity-0' : 'opacity-100'}`}
          aria-hidden={mapOverlayOpen}
          tabIndex={mapOverlayOpen ? -1 : 0}
        >
          <span className="text-[11px] font-medium tracking-wider [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
            {t('guide.teaserTitle')}
          </span>
          <ChevronDown className="h-5 w-5 animate-bounce drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
        </button>

        <div className="h-full w-full pt-0">
          <SurfMapSection onOverlayOpenChange={setMapOverlayOpen} />
        </div>
      </section>
      
      {/* ═══════════════════════════════════════════════════════════════
          SURF GUIDE TEASER — after the map, above directory
          (Luis, 2026-12-29): hero → map → guide → directory → …
          ═══════════════════════════════════════════════════════════════ */}
      <section ref={guideRef} id="guide-section" className="bg-background px-4 py-14 snap-start md:px-8 lg:px-12">
        <HomeGuideTeaser />
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SURF REPORTS — after guide, before forum (Luis, 2026-12-29):
          hero → map → guide → surf reports → forum → feed → directory last
          ═══════════════════════════════════════════════════════════════ */}
      <section id="surf-reports-section" className="bg-background px-4 pb-14 snap-start md:px-8 lg:px-12">
        <HomeSurfReports />
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FORUM TEASER — after surf reports, before the feed
          ═══════════════════════════════════════════════════════════════ */}
      <section id="forum-section" className="bg-background px-4 pb-14 snap-start md:px-8 lg:px-12">
        <HomeForumTeaser />
        {/* Spot/event/story invite lives with the forum (Luis, 2026-12-30) */}
        <CommunityCallout variant="forum" />
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SEARCH + TOGGLE
          ═══════════════════════════════════════════════════════════════ */}
      <section ref={feedRef} id="feed-section" className="py-8 px-4 md:px-8 lg:px-12 bg-background snap-start">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Search bar */}
          <form
            className="relative"
            onSubmit={(e) => {
              e.preventDefault();
              submitQuery(searchInput);
            }}
          >
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={voiceListening ? t('search.listening') : t('search.placeholder')}
              aria-label={t('search.aria')}
              className="w-full h-12 pl-11 pr-24 rounded-2xl bg-muted/60 border-0 outline-none text-sm text-foreground placeholder:text-muted-foreground/60 transition-all focus:bg-muted/80 focus:ring-2 focus:ring-teal-400/50 focus:ring-inset"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {searchLoading && (
                <Loader2 className="h-4 w-4 text-muted-foreground/60 animate-spin" />
              )}
              {!searchLoading && searchInput && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label={t('search.clear')}
                  className="p-1.5 rounded-full text-muted-foreground/70 hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <VoiceSearchButton
                onTranscript={(text) => { setSearchInput(text); setVoiceError(null); }}
                onFinalTranscript={(text) => { setSearchInput(text); submitQuery(text); }}
                onListeningChange={(l) => { setVoiceListening(l); setReportStatus((prev) => l ? { phase: 'listening' } : prev?.phase === 'listening' ? null : prev); }}
                onError={setVoiceError}
              />
            </div>
          </form>
          <ReportStatus status={reportStatus} />
          {voiceError ? (
            <p className="text-xs text-red-500/90 px-1" role="alert">{voiceError}</p>
          ) : parseSurfReportIntent(searchInput) !== null ? (
            <p className="text-xs text-muted-foreground px-1">
              {parseSurfReportIntent(searchInput)
                ? t('search.pressEnterReportFor', { spot: parseSurfReportIntent(searchInput) ?? '' })
                : t('search.pressEnterReport')}
            </p>
          ) : null}

          {/* Feed toggle pills (hidden while search results are showing) */}
          {!activeQuery && (
          <div className="flex items-center justify-center relative px-3 py-1.5 rounded-full bg-white/10 dark:bg-black/20 backdrop-blur-md border border-white/15 dark:border-white/8">
            
            <div 
              className="absolute h-5 w-18 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300"
              style={{
                transform: `translateX(${
                  activeFeed === 'local' ? '-48px'
                  : activeFeed === 'global' ? '0px'
                  : '48px'
                })`,
              }}
            />
            
            {(['local', 'global', 'feelgood'] as FeedType[]).map((feed) => (
              <button
                key={feed}
                onClick={() => setActiveFeed(feed)}
                className={`relative z-10 px-5 py-1 rounded-full text-xs tracking-wide uppercase transition-colors ${
                  activeFeed === feed
                    ? 'text-foreground font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {feed === 'feelgood' && t('feed.feelGood')}
                {feed === 'local' && t('feed.local')}
                {feed === 'global' && t('feed.global')}
              </button>
            ))}
          </div>
          )}
        </div>
      </section>
      
      {/* ═══════════════════════════════════════════════════════════════
          FEED GRID
          ═══════════════════════════════════════════════════════════════ */}
      <section className="min-h-screen pb-20 px-4 md:px-8 lg:px-12 bg-background snap-start">
        <div className="max-w-6xl mx-auto">
          {activeQuery ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm text-muted-foreground">
                  {searchLoading
                    ? t('search.searchingFor', { q: activeQuery })
                    : t('search.resultsFor', { count: searchItems.length, q: activeQuery })}
                </h2>
                <button
                  onClick={clearSearch}
                  className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors font-medium"
                >
                  <X className="h-3.5 w-3.5" /> {t('search.clear')}
                </button>
              </div>
              {searchLoading ? (
                <div className="flex items-center justify-center gap-2 py-20 text-muted-foreground text-sm">
                  <Loader2 className="h-5 w-5 animate-spin" /> {t('search.searchingVideos')}
                </div>
              ) : searchError ? (
                <p className="text-center py-20 text-sm text-muted-foreground">
                  {t('search.error', { error: searchError })}
                </p>
              ) : searchItems.length === 0 ? (
                <p className="text-center py-20 text-sm text-muted-foreground">
                  {t('search.noResults', { q: activeQuery })}
                </p>
              ) : (
                <MosaicFeedGrid items={searchItems} groupByDate={false} />
              )}
            </div>
          ) : (
            <>
              {activeFeed === 'feelgood' && <GoodVibesFeed />}
              {activeFeed === 'local' && <GuadeloupeFeed />}
              {activeFeed === 'global' && <GlobalSurfFeed />}
            </>
          )}
        </div>
        
        {/* Feed-specific creator invite (Luis, 2026-12-30) */}
        {!activeQuery && <CommunityCallout variant="feed" />}

        <div className="mt-10 text-center">
          <p className="text-xs text-muted-foreground opacity-40">
            {t('feed.curated')}
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          DIRECTORY — LAST (Luis, 2026-12-29): the map already is the
          directory; this section is the marketing double-down for
          companies after the site has shown its value.
          hero → map → guide → surf reports → forum → feed → directory
          ═══════════════════════════════════════════════════════════════ */}
      <section id="directory-section" className="bg-background px-4 py-14 snap-start md:px-8 lg:px-12">
        <HomeDirectorySection />
      </section>
    </div>
  );
}
