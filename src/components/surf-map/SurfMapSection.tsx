'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { SurfSpot, guadeloupeSurfSpots } from '@/data/surf-spots-guadeloupe';
import { Amenity, guadeloupeAmenities } from '@/data/amenities-guadeloupe';
import { Search, X, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { amenityTypeLabels, amenityFilterIcons } from './map-constants';
import { SpotDetailCard } from './SpotDetailCard';
import { AmenityDetailCard } from './AmenityDetailCard';
import { SpotListPanel } from './SpotListPanel';

const UnifiedMap = dynamic(() => import('@/components/surf-map/UnifiedMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-muted/30">
      <div className="text-center animate-pulse">
        <p className="text-xs text-muted-foreground">Loading map...</p>
      </div>
    </div>
  ),
});

type ViewMode = 'all' | 'spots' | 'amenities';

export default function SurfMapSection({ onOverlayOpenChange }: {
  /** Lets the homepage fade the "Places that pull you in" pill out
      while the filter sheet / detail panel is open (Luis, 2026-12-29). */
  onOverlayOpenChange?: (open: boolean) => void;
} = {}) {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set());
  const [selectedSpot, setSelectedSpot] = useState<SurfSpot | null>(null);
  const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'spots' | 'amenities'>('spots');
  const [menuOpen, setMenuOpen] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  const overlayOpen = menuOpen || !!selectedSpot || !!selectedAmenity;
  useEffect(() => { onOverlayOpenChange?.(overlayOpen); }, [overlayOpen, onOverlayOpenChange]);

  // Escape closes filter sheet / detail panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      setSelectedSpot(null);
      setSelectedAmenity(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const spots = guadeloupeSurfSpots;
  const amenities = guadeloupeAmenities;

  const amenityTypes = useMemo(() => Array.from(new Set(amenities.map((a) => a.type))).sort(), [amenities]);

  const filteredSpots = useMemo(() => {
    if (viewMode === 'amenities') return [];
    if (!searchQuery) return spots;
    const q = searchQuery.toLowerCase();
    return spots.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.beachName?.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.difficulty.toLowerCase().includes(q) ||
        s.waveType.toLowerCase().includes(q) ||
        s.location.region.toLowerCase().includes(q),
    );
  }, [spots, searchQuery, viewMode]);

  const filteredAmenities = useMemo(() => {
    if (viewMode === 'spots' && selectedTypes.size === 0) return [];
    let list = amenities;
    if (selectedTypes.size > 0) list = list.filter((a) => selectedTypes.has(a.type));
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter((a) =>
        [a.name, a.type, a.address, a.notes].some((f) => f?.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [amenities, searchQuery, viewMode, selectedTypes]);

  const visibleSpotIds = useMemo(() => {
    if (viewMode === 'amenities') return selectedAmenity ? new Set([selectedAmenity.spotId]) : new Set();
    if (viewMode === 'all' && selectedTypes.size > 0) return new Set();
    return new Set(filteredSpots.map((s) => s.id));
  }, [filteredSpots, viewMode, selectedAmenity, selectedTypes]);

  const visibleAmenityIds = useMemo(() => {
    if (viewMode === 'spots') {
      if (selectedTypes.size > 0) return new Set(filteredAmenities.map((a) => a.id));
      if (selectedSpot) return new Set(amenities.filter((a) => a.spotId === selectedSpot.id).map((a) => a.id));
      return new Set();
    }
    return new Set(filteredAmenities.map((a) => a.id));
  }, [filteredAmenities, viewMode, selectedSpot, amenities, selectedTypes]);

  const parentSpot = useMemo(
    () => (selectedAmenity ? spots.find((s) => s.id === selectedAmenity.spotId) : null),
    [selectedAmenity, spots],
  );

  const hasActiveFilters = viewMode !== 'all' || selectedTypes.size > 0 || searchQuery.length > 0;

  const handleSpotSelect = (spot: SurfSpot) => { setSelectedSpot(spot); setSelectedAmenity(null); setSidebarTab('spots'); };
  const handleAmenitySelect = (amenity: Amenity) => { setSelectedAmenity(amenity); setSelectedSpot(null); setSidebarTab('amenities'); };
  const clearSelection = () => { setSelectedSpot(null); setSelectedAmenity(null); };
  const clearAllFilters = () => { setSearchQuery(''); setViewMode('all'); setSelectedTypes(new Set()); };

  return (
    <div ref={sectionRef} className="h-full w-full flex flex-col bg-background overflow-hidden">
      {/* Filter Sheet */}
      {menuOpen && <FilterSheet
        searchQuery={searchQuery} onSearchChange={setSearchQuery}
        viewMode={viewMode} onViewModeChange={(m: ViewMode) => { setViewMode(m); clearSelection(); }}
        selectedTypes={selectedTypes} onTypesChange={setSelectedTypes}
        amenityTypes={amenityTypes}
        onClose={() => setMenuOpen(false)}
        onClearAll={clearAllFilters}
      />}

      {/* Map + Details */}
      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative">
          {/* FAB — anchored to map container bottom-right, like zoom buttons.
              Hidden while the sheet is open (Luis, 2026-12-29): the sheet's
              chevron is the collapse affordance, no big blue X competing.
              When collapsed it returns as the obvious way back in, with a
              badge when filters are active. */}
          <div className={cn(
            'absolute bottom-24 sm:bottom-16 right-4 z-[1050] flex flex-row items-center gap-3 transition-all duration-300',
            menuOpen ? 'pointer-events-none translate-y-3 opacity-0' : 'translate-y-0 opacity-100',
          )}>
            {hasActiveFilters && (
              <button onClick={clearAllFilters}
                className="bg-gradient-to-br from-emerald-300/60 via-teal-300/60 to-cyan-400/60 backdrop-blur-md border border-white/40 text-white [text-shadow:0_1px_2px_rgba(0,70,70,0.55)] text-xs font-medium px-3 py-1.5 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_14px_rgba(8,120,110,0.35)] hover:from-emerald-300/75 hover:via-teal-300/75 hover:to-cyan-400/75 transition-all active:scale-95"
              >
                Clear filters
              </button>
            )}
            <button onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-label="Open map filters"
              className="relative h-14 w-14 rounded-full bg-gradient-to-br from-emerald-300/60 via-teal-300/60 to-cyan-400/60 hover:from-emerald-300/75 hover:via-teal-300/75 hover:to-cyan-400/75 backdrop-blur-md border border-white/40 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_24px_rgba(8,80,90,0.40)] flex items-center justify-center active:scale-95 transition-all shrink-0"
            >
              <SlidersHorizontal className="h-6 w-6 [filter:drop-shadow(0_1px_2px_rgba(0,60,60,0.55))]" />
              {hasActiveFilters && (
                <span aria-hidden className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-pink-500" />
              )}
            </button>
          </div>
          {mounted ? (
            <UnifiedMap
              spots={spots} amenities={amenities}
              selectedSpot={selectedSpot} selectedAmenity={selectedAmenity}
              onSpotSelect={handleSpotSelect} onAmenitySelect={handleAmenitySelect}
              visibleSpotIds={visibleSpotIds} visibleAmenityIds={visibleAmenityIds}
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-muted/30">
              <div className="text-center animate-pulse">
                <p className="text-sm text-muted-foreground">Loading map...</p>
              </div>
            </div>
          )}
        </div>

        {/* Detail backdrop */}
        {(selectedSpot || selectedAmenity) && (
          <div className="fixed inset-0 top-0 z-[1130] bg-black/20 backdrop-blur-[1px]" onClick={clearSelection} />
        )}

        {/* Detail panel */}
        <aside className={cn(
          'fixed right-0 top-16 bottom-0 z-[1140] w-full sm:w-96 bg-card/95 backdrop-blur-lg border-l border-border shadow-2xl overflow-y-auto transition-transform duration-300',
          selectedSpot || selectedAmenity ? 'translate-x-0' : 'translate-x-full pointer-events-none',
        )}>
          {selectedSpot && (
            <SpotDetailCard spot={selectedSpot} amenities={amenities} onAmenitySelect={handleAmenitySelect} onClose={clearSelection} />
          )}
          {selectedAmenity && !selectedSpot && (
            <AmenityDetailCard amenity={selectedAmenity} parentSpot={parentSpot} onSpotSelect={handleSpotSelect} onClose={clearSelection} />
          )}
          {!selectedSpot && !selectedAmenity && (
            <SpotListPanel
              spots={filteredSpots} amenities={filteredAmenities}
              sidebarTab={sidebarTab} onTabChange={setSidebarTab}
              onSpotSelect={handleSpotSelect} onAmenitySelect={handleAmenitySelect}
            />
          )}
        </aside>
      </main>
    </div>
  );
}

// ═══ Filter Sheet (extracted inline) ═══

interface FilterSheetProps {
  searchQuery: string;
  onSearchChange: (v: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (m: ViewMode) => void;
  selectedTypes: Set<string>;
  onTypesChange: (t: Set<string>) => void;
  amenityTypes: string[];
  onClose: () => void;
  onClearAll: () => void;
}

function FilterSheet({
  searchQuery, onSearchChange,
  viewMode, onViewModeChange,
  selectedTypes, onTypesChange,
  amenityTypes,
  onClose, onClearAll,
}: FilterSheetProps) {
  // Smooth drag (Luis, 2026-12-29): transform-only, written straight to
  // the DOM node inside rAF — no React state per move, so no re-render
  // or layout thrash. No transition while dragging; on release, snap by
  // velocity/distance with a spring-ish ease. Collapse methods
  // (Luis, 2026-12-29): click-off backdrop, chevron click, drag-down
  // flick — chevron means collapse, filters stay on; no X/cancel.
  const sheetRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; lastY: number; lastT: number; velocity: number; offset: number; raf: number; active: boolean }>(
    { startY: 0, lastY: 0, lastT: 0, velocity: 0, offset: 0, raf: 0, active: false },
  );
  const closing = useRef(false);

  const animateTo = (target: string, ms: number, ease: string, done?: () => void) => {
    const el = sheetRef.current;
    if (!el) { done?.(); return; }
    el.style.transition = `transform ${ms}ms ${ease}`;
    el.style.transform = target;
    if (done) window.setTimeout(done, ms);
  };

  const collapse = () => {
    if (closing.current) return;
    closing.current = true;
    navigator.vibrate?.(10);
    animateTo('translateY(105%)', 280, 'cubic-bezier(0.32, 0.72, 0, 1)', onClose);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (closing.current) return;
    const d = drag.current;
    d.active = true;
    d.startY = d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    d.velocity = 0;
    d.offset = 0;
    const el = sheetRef.current;
    if (el) el.style.transition = 'none';
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || closing.current) return;
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) d.velocity = (e.clientY - d.lastY) / dt; // px/ms
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    d.offset = Math.max(0, e.clientY - d.startY);
    if (!d.raf) {
      d.raf = requestAnimationFrame(() => {
        d.raf = 0;
        const el = sheetRef.current;
        if (el && d.active) el.style.transform = `translate3d(0, ${d.offset}px, 0)`;
      });
    }
  };

  const onPointerUp = () => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    if (d.raf) { cancelAnimationFrame(d.raf); d.raf = 0; }
    // Flick down or drag past threshold → collapse; else spring back.
    if (d.velocity > 0.5 || d.offset > 90) collapse();
    else animateTo('translate3d(0, 0, 0)', 380, 'cubic-bezier(0.22, 1.4, 0.36, 1)');
    d.offset = 0;
    d.velocity = 0;
  };

  return (
    <div className="fixed inset-0 z-[1130] bg-black/40 backdrop-blur-sm" onClick={collapse}>
      <div
        ref={sheetRef}
        className="absolute bottom-0 left-0 right-0 bg-card rounded-t-2xl p-5 pb-8 max-h-[70vh] overflow-y-auto"
        style={{ overscrollBehavior: 'contain', willChange: 'transform' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle + header: drag zone (touch-action none so the browser
            never steals the gesture for scrolling) */}
        <div
          className="-mx-5 -mt-5 px-5 pt-3 pb-1 cursor-grab active:cursor-grabbing select-none"
          style={{ touchAction: 'none' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="w-10 h-1 rounded-full bg-muted-foreground/30 mx-auto mb-3" />
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-cyan-400" />
              Map Filters
            </h3>
            <button
              onClick={collapse}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Collapse map filters"
              className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ChevronDown className="h-7 w-7" />
            </button>
          </div>
        </div>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text" placeholder="Search spots, cafes, shops..."
            value={searchQuery} onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-8 py-2.5 text-sm rounded-xl border border-border bg-muted/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/30 focus:border-cyan-400/75"
          />
          {searchQuery && (
            <button onClick={() => onSearchChange('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-muted">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
        </div>

        <div className="flex rounded-xl border border-border overflow-hidden text-sm font-medium mb-4">
          {(['all', 'spots', 'amenities'] as ViewMode[]).map((mode) => (
            <button key={mode} onClick={() => onViewModeChange(mode)}
              className={cn('flex-1 py-2.5 text-center transition-colors', viewMode === mode ? 'bg-cyan-500/10 text-cyan-500 font-semibold' : 'hover:bg-muted', mode === 'spots' && 'border-x border-border')}
            >
              {mode === 'all' ? 'All' : mode === 'spots' ? '🏄 Spots' : '🗺️ Amenities'}
            </button>
          ))}
        </div>

        <div>
          <p className="text-xs text-muted-foreground mb-2 font-medium">Filter by type (tap multiple):</p>
          <div className="flex flex-wrap gap-2">
            <Chip active={selectedTypes.size === 0} onClick={() => onTypesChange(selectedTypes.size === 0 ? new Set(amenityTypes) : new Set())}>
              All/None
            </Chip>
            {amenityTypes.map((type) => (
              <Chip key={type} active={selectedTypes.has(type)} onClick={() => { const n = new Set(selectedTypes); n.has(type) ? n.delete(type) : n.add(type); onTypesChange(n); }}>
                <span className="flex items-center gap-1">
                  {amenityFilterIcons[type]}{amenityTypeLabels[type] || type}
                </span>
              </Chip>
            ))}
          </div>
        </div>

        <div className="mt-5 flex gap-3">
          <button onClick={onClearAll} className="flex-1 py-2.5 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 text-white text-sm font-medium hover:from-pink-600 hover:to-purple-700 transition-all active:scale-95">
            Clear all
          </button>
          <button onClick={onClose} className="flex-[2] py-2.5 rounded-xl bg-cyan-500 text-white font-medium text-sm active:scale-[0.98] transition-transform">
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className={cn('px-3 py-1.5 rounded-full text-xs font-medium border transition-colors', active ? 'bg-primary/10 border-primary/30 text-primary' : 'border-border hover:bg-muted')}
    >
      {children}
    </button>
  );
}
