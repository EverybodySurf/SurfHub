'use client';

import { useLanguage } from '@/lib/i18n';
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SurfSpot } from '@/data/surf-spots-guadeloupe';
import { Amenity } from '@/data/amenities-guadeloupe';

const amenityMarkerColors: Record<string, string> = {
  cafe: '#f97316', restaurant: '#ef4444', 'surf-shop': '#3b82f6',
  'board-rental': '#a855f7', 'gas-station': '#eab308', grocery: '#22c55e',
  hotel: '#6366f1', parking: '#6b7280', lodging: '#14b8a6',
};

const amenityMarkerEmojis: Record<string, string> = {
  cafe: '☕', restaurant: '🍽️', 'surf-shop': '🏄', 'board-rental': '🛹',
  'gas-station': '⛽', grocery: '🛒', hotel: '🏨', parking: '🅿️', lodging: '🏠',
};

const amenityTypeLabels: Record<string, string> = {
  cafe: '☕ Cafe', restaurant: '🍽️ Restaurant', 'surf-shop': '🏄 Surf Shop',
  'board-rental': '🛹 Board Rental', 'gas-station': '⛽ Gas Station',
  grocery: '🛒 Grocery', hotel: '🏨 Hotel', parking: '🅿️ Parking', lodging: '🏠 Lodging',
};

const difficultyColors: Record<string, string> = {
  beginner: '#39ff14', intermediate: '#ffea00', advanced: '#ff5e00', expert: '#ff0040',
};

// SaintesMap-style permanent name pills beside pins (Luis, 2026-12-29):
// small white/translucent pill, dark text, subtle shadow. Visibility is
// zoom-aware via container classes (see <style> below): spot labels from
// the island-wide zoom, amenity labels once zoomed in, so the map stays
// elegant instead of cluttered. Sides alternate to reduce collisions.
function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function pinLabel(name: string, kind: 'spot' | 'amenity', side: 'left' | 'right', selected: boolean): string {
  return `<span class="pin-label pin-label-${kind} pin-label-${side}${selected ? ' pin-label-selected' : ''}">${escapeHtml(name)}</span>`;
}

interface UnifiedMapProps {
  spots: SurfSpot[]; amenities: Amenity[];
  selectedSpot?: SurfSpot | null; selectedAmenity?: Amenity | null;
  onSpotSelect?: (spot: SurfSpot) => void; onAmenitySelect?: (amenity: Amenity) => void;
  visibleSpotIds?: Set<string>; visibleAmenityIds?: Set<string>;
  centerOn?: { lat: number; lon: number } | null;
}

export default function UnifiedMap({
  spots, amenities, selectedSpot, selectedAmenity,
  onSpotSelect, onAmenitySelect, visibleSpotIds, visibleAmenityIds, centerOn,
}: UnifiedMapProps) {
  const { t } = useLanguage();
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const spotMarkersRef = useRef<L.Marker[]>([]);
  const amenityMarkersRef = useRef<L.Marker[]>([]);
  const zoomContainerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [showGestureHint, setShowGestureHint] = useState(false);
  const [zoom, setZoom] = useState(10);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mapInViewRef = useRef(false);
  const gestureLearnedRef = useRef(false);
  const guadeloupeCenter: L.LatLngExpression = [16.25, -61.55];
  const defaultZoom = 10;

  // Init map with dark/light tile layer — rebuilds on theme switch
  useEffect(() => {
    if (!containerRef.current) return;

    function buildMap() {
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
      const isDark = document.documentElement.classList.contains('dark');
    // Explicit zoom bounds (Luis, 2026-12-29: two-finger zoom left the
    // map all black). No limits were set, so pinch could drive Leaflet
    // past the OSM tile pyramid / into a fractional state where the
    // tile pane scaled but no tiles loaded, showing the black section
    // behind. z9 = whole archipelago context, z17 = street level,
    // both inside OSM's native range. bounceAtZoomLimits off so a
    // hard pinch settles instead of overshooting and stranding tiles.
    const map = L.map(containerRef.current, {
      zoomControl: false,
      minZoom: 9,
      maxZoom: 17,
      bounceAtZoomLimits: false,
      zoomSnap: 1,
      touchZoom: true,
    }).setView(guadeloupeCenter, defaultZoom);
    mapRef.current = map;
    setZoom(map.getZoom());
    map.on('zoomend', () => setZoom(map.getZoom()));

    // Cooperative gestures on touch (Luis, 2026-12-29: trapped in the
    // full-viewport map on tablet/mobile). One finger scrolls the page
    // past the map; two fingers pan/zoom the map. Desktop unchanged.
    if (window.matchMedia('(pointer: coarse)').matches) {
      map.dragging.disable();
      const el = containerRef.current;
      el.style.touchAction = 'pan-y';
      if (!el.dataset.cooperativeGestures) {
        el.dataset.cooperativeGestures = '1';
        el.addEventListener('touchstart', (e) => {
          if (e.touches.length >= 2) {
            mapRef.current?.dragging.enable();
            el.style.touchAction = 'none';
            // Two fingers = they got it; dismiss hint immediately.
            if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
            setShowGestureHint(false);
          }
        }, { passive: true });
        // A real two-finger pan/zoom means the gesture is learned —
        // retire the hint for good on this device (Luis, 2026-12-29).
        el.addEventListener('touchmove', (e) => {
          if (e.touches.length >= 2 && !gestureLearnedRef.current) {
            gestureLearnedRef.current = true;
            if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
            setShowGestureHint(false);
            try { localStorage.setItem('surfhub-map-gesture-learned', '1'); } catch { /* private mode */ }
          }
        }, { passive: true });
        const release = (e: TouchEvent) => {
          // Only release once every finger is up. Releasing when the
          // first of two fingers lifts (touches 2→1) flipped
          // touch-action back to pan-y mid-pinch, so Safari took over
          // the remaining gesture as a page scroll/zoom and Leaflet's
          // zoom animation was stranded with scaled, unloaded tiles.
          if (e.touches.length === 0) {
            mapRef.current?.dragging.disable();
            el.style.touchAction = 'pan-y';
          }
        };
        // iOS Safari proprietary pinch events: keep the page itself
        // from pinch-zooming while two fingers are on the map.
        el.addEventListener('gesturestart', (e) => e.preventDefault());
        el.addEventListener('touchend', release, { passive: true });
        el.addEventListener('touchcancel', release, { passive: true });
      }
    }

    // Tile options hardened for pinch zoom: maxNativeZoom matches
    // OSM's pyramid so Leaflet never requests nonexistent tiles;
    // keepBuffer retains surrounding tiles through a zoom; tiles only
    // (re)load once zooming settles (updateWhenIdle) instead of
    // churning mid-pinch, which on iPad Safari dropped tile images
    // and left black. errorTileUrl is a transparent pixel so a failed
    // tile shows the ocean-colored container, never a black hole.
    const tileOptions: L.TileLayerOptions = {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      minZoom: 9,
      maxZoom: 17,
      maxNativeZoom: 19,
      keepBuffer: 4,
      updateWhenZooming: false,
      updateWhenIdle: true,
      errorTileUrl:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=',
    };
    if (isDark) {
      // Dark mode: OSM tiles darkened with a CSS filter. CARTO basemaps
      // now require an API key, so we no longer use cartocdn tiles.
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        ...tileOptions,
        className: 'dark-tiles',
      }).addTo(map);
    } else {
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', tileOptions).addTo(map);
    }
    // After any zoom settles, make sure Leaflet's view size matches
    // the container so it requests the full tile grid for the new
    // zoom instead of leaving unpainted area.
    map.on('zoomend', () => map.invalidateSize({ pan: false }));
    }

    buildMap();

    // Rebuild when theme changes
    const observer = new MutationObserver(() => buildMap());
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => {
      observer.disconnect();
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
    return () => { if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; } };
  }, []);

  // Gesture hint (Luis, 2026-12-29): instead of a one-time first-touch
  // note that's easy to scroll past and miss forever, the hint stays
  // visible while the page is scrolling through/over the map, fades out
  // ~800ms after scrolling stops on the map, and reappears on the next
  // scroll pass — until a successful two-finger pan/zoom marks it learned.
  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    try {
      if (localStorage.getItem('surfhub-map-gesture-learned')) {
        gestureLearnedRef.current = true;
        return;
      }
    } catch { /* private mode: still show hint per session */ }
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        mapInViewRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) setShowGestureHint(false);
      },
      { threshold: 0.05 },
    );
    observer.observe(wrapper);
    const onScroll = () => {
      if (gestureLearnedRef.current || !mapInViewRef.current) return;
      setShowGestureHint(true);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
      hintTimerRef.current = setTimeout(() => setShowGestureHint(false), 800);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    };
  }, []);

  // Wire zoom buttons
  useEffect(() => {
    if (!mapRef.current || !zoomContainerRef.current) return;
    const zi = zoomContainerRef.current.querySelector('.custom-zoom-in') as HTMLElement;
    const zo = zoomContainerRef.current.querySelector('.custom-zoom-out') as HTMLElement;
    if (zi) zi.onclick = () => mapRef.current?.zoomIn();
    if (zo) zo.onclick = () => mapRef.current?.zoomOut();
  }, []);

  // Spot markers — use divIcon with colored circles
  useEffect(() => {
    if (!mapRef.current) return;
    spotMarkersRef.current.forEach((m) => m.remove());
    spotMarkersRef.current = [];
    const filtered = visibleSpotIds ? spots.filter((s) => visibleSpotIds.has(s.id)) : spots;

    filtered.forEach((spot, i) => {
      const color = difficultyColors[spot.difficulty] || '#3b82f6';
      const isSelected = selectedSpot?.id === spot.id;
      const icon = L.divIcon({
        className: '',
        html: `<div style="position:relative;width:28px;height:28px;background:${color};border:3px solid ${isSelected ? '#fff' : 'rgba(255,255,255,0.8)'};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;color:white;font-weight:bold;box-shadow:0 2px 6px rgba(0,0,0,0.3);cursor:pointer;">🏄${pinLabel(spot.name, 'spot', i % 2 ? 'left' : 'right', isSelected)}</div>`,
        iconSize: [28, 28], iconAnchor: [14, 14],
      });
      const m = L.marker([spot.location.lat, spot.location.lon], { icon }).addTo(mapRef.current!);
      m.bindTooltip(`<div class="marker-hover-card"><h4>${spot.name}</h4><p class="card-meta">${spot.difficulty} • ${spot.waveType.replace('-', ' ')}${spot.beachName ? `<br/>${spot.beachName}` : ''}${spot.swellDirection ? `<br/>Swell: ${spot.swellDirection}` : ''}${spot.bestSeason ? `<br/>Best: ${spot.bestSeason}` : ''}</p><div class="card-desc">${spot.description.replace(/'/g, '&#39;')}</div><div class="card-footer">Tap for details</div></div>`, { sticky: true, offset: [0, -10], className: 'tooltip-brand' });
      m.on('click', () => onSpotSelect?.(spot));
      spotMarkersRef.current.push(m);
    });
  }, [spots, selectedSpot, onSpotSelect, visibleSpotIds]);

  // Amenity markers — use divIcon with smaller colored circles
  useEffect(() => {
    if (!mapRef.current) return;
    amenityMarkersRef.current.forEach((m) => m.remove());
    amenityMarkersRef.current = [];
    const filtered = visibleAmenityIds ? amenities.filter((a) => visibleAmenityIds.has(a.id)) : amenities;

    filtered.forEach((amenity, i) => {
      const color = amenityMarkerColors[amenity.type] || '#6b7280';
      const isSelected = selectedAmenity?.id === amenity.id;
      const size = isSelected ? 26 : 20;
      const emoji = amenityMarkerEmojis[amenity.type] || '•';
      const icon = L.divIcon({
        className: '',
        html: `<div style="position:relative;width:${size}px;height:${size}px;background:${color};border:${isSelected ? '3px solid #fff' : '2px solid rgba(255,255,255,0.9)'};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:${isSelected ? 12 : 10}px;box-shadow:0 2px 6px rgba(0,0,0,0.3);cursor:pointer;">${emoji}${pinLabel(amenity.name, 'amenity', i % 2 ? 'left' : 'right', isSelected)}</div>`,
        iconSize: [size, size], iconAnchor: [size / 2, size / 2],
      });
      const m = L.marker([amenity.location.lat, amenity.location.lon], { icon }).addTo(mapRef.current!);
      const label = amenityTypeLabels[amenity.type] || amenity.type;
      m.bindTooltip(`<div class="marker-hover-card"><h4>${emoji} ${amenity.name}</h4><p class="card-meta">${label}${amenity.address ? `<br/>${amenity.address}` : ''}${amenity.distanceFromSpot ? `<br/>${amenity.distanceFromSpot} from spot` : ''}${amenity.notes ? `<br/>${amenity.notes.replace(/'/g, '&#39;')}` : ''}</p><div class="card-footer">Tap for details</div></div>`, { sticky: true, offset: [0, -10], className: 'tooltip-brand' });
      m.on('click', () => onAmenitySelect?.(amenity));
      amenityMarkersRef.current.push(m);
    });
  }, [amenities, selectedAmenity, onAmenitySelect, visibleAmenityIds]);

  // Center on selection
  useEffect(() => {
    if (!mapRef.current) return;
    if (selectedAmenity) mapRef.current.setView([selectedAmenity.location.lat, selectedAmenity.location.lon], 14, { animate: true });
    else if (selectedSpot) mapRef.current.setView([selectedSpot.location.lat, selectedSpot.location.lon], 12, { animate: true });
    else if (centerOn) mapRef.current.setView([centerOn.lat, centerOn.lon], 12, { animate: true });
  }, [selectedSpot, selectedAmenity, centerOn]);

  // Zoom class lives on the WRAPPER, never the Leaflet container:
  // React rewriting the container className on zoom wiped Leaflet's
  // own classes and the map vanished (Luis 2026-12-30, zoom buttons).
  return (
    <div ref={wrapperRef} className={`relative h-full w-full map-zoom-${zoom}`}>
      {/* Brand tooltip styles */}
      <style>{`
        .leaflet-tooltip.tooltip-brand {
          background: var(--tooltip-bg, #fff);
          border: none;
          border-radius: 16px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.15);
          padding: 0;
          max-width: 260px;
        }
        .leaflet-tooltip.tooltip-brand::before {
          border-top-color: var(--tooltip-bg, #fff);
        }
        .marker-hover-card {
          padding: 12px 14px;
          font-family: inherit;
        }
        .marker-hover-card h4 {
          font-size: 14px;
          font-weight: 700;
          margin: 0 0 4px 0;
          color: #111;
          line-height: 1.3;
        }
        .marker-hover-card .card-meta {
          font-size: 11px;
          color: #666;
          margin: 0 0 6px 0;
          line-height: 1.5;
        }
        .marker-hover-card .card-desc {
          font-size: 11px;
          color: #444;
          line-height: 1.5;
          margin-bottom: 6px;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .marker-hover-card .card-footer {
          font-size: 10px;
          color: #3b82f6;
          font-weight: 500;
          padding-top: 6px;
          border-top: 1px solid #f0f0f0;
        }
        .dark .leaflet-tooltip.tooltip-brand {
          --tooltip-bg: #1f2937;
          background: var(--tooltip-bg);
          color: #e5e7eb;
        }
        .dark .marker-hover-card h4 { color: #f3f4f6; }
        .dark .marker-hover-card .card-meta { color: #9ca3af; }
        .dark .marker-hover-card .card-desc { color: #d1d5db; }
        .dark .marker-hover-card .card-footer { color: #60a5fa; border-top-color: #374151; }
        /* Permanent pin name pills (SaintesMap-style). Zoom-aware:
           spot labels from z10 (island view), amenity labels from z12,
           selected pin always labeled. Font steps up with zoom. */
        .pin-label {
          position: absolute; top: 50%; transform: translateY(-50%);
          white-space: nowrap; max-width: 150px; overflow: hidden; text-overflow: ellipsis;
          background: rgba(255,255,255,0.88); color: #1f2937;
          font-size: 10px; font-weight: 600; line-height: 1;
          padding: 3px 7px; border-radius: 999px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.25);
          pointer-events: none; opacity: 0; transition: opacity 0.25s ease;
        }
        .pin-label-right { left: calc(100% + 4px); }
        .pin-label-left { right: calc(100% + 4px); }
        .map-zoom-10 .pin-label-spot, .map-zoom-11 .pin-label-spot,
        .map-zoom-12 .pin-label, .map-zoom-13 .pin-label,
        .map-zoom-14 .pin-label, .map-zoom-15 .pin-label,
        .map-zoom-16 .pin-label, .map-zoom-17 .pin-label,
        .map-zoom-18 .pin-label { opacity: 1; }
        .map-zoom-12 .pin-label, .map-zoom-13 .pin-label { font-size: 11px; }
        .map-zoom-14 .pin-label, .map-zoom-15 .pin-label,
        .map-zoom-16 .pin-label, .map-zoom-17 .pin-label,
        .map-zoom-18 .pin-label { font-size: 12px; padding: 4px 8px; }
        .pin-label-selected { opacity: 1 !important; background: rgba(255,255,255,0.97); }
        .dark .pin-label { background: rgba(31,41,55,0.88); color: #f3f4f6; }
        .gesture-hint { transition: opacity 0.35s ease, transform 0.35s ease; }
      `}</style>
      {/* Custom zoom controls — glass test (Luis, 2026-12-30): same teal→cyan
          gradient at 45% solid / 55% see-through, blurred map behind. */}
      <div ref={zoomContainerRef} className="absolute top-24 sm:top-16 right-4 z-[1000] flex flex-col gap-1">
        <button className="custom-zoom-in h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-300/60 via-teal-300/60 to-cyan-400/60 hover:from-emerald-300/75 hover:via-teal-300/75 hover:to-cyan-400/75 active:from-emerald-300/85 active:via-teal-300/85 active:to-cyan-400/85 backdrop-blur-md border border-white/40 text-white [text-shadow:0_1px_2px_rgba(0,70,70,0.55)] flex items-center justify-center text-lg font-bold transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_14px_rgba(8,80,90,0.35)] cursor-pointer" aria-label="Zoom in">+</button>
        <button className="custom-zoom-out h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-300/60 via-teal-300/60 to-cyan-400/60 hover:from-emerald-300/75 hover:via-teal-300/75 hover:to-cyan-400/75 active:from-emerald-300/85 active:via-teal-300/85 active:to-cyan-400/85 backdrop-blur-md border border-white/40 text-white [text-shadow:0_1px_2px_rgba(0,70,70,0.55)] flex items-center justify-center text-lg font-bold transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_14px_rgba(8,80,90,0.35)] cursor-pointer" aria-label="Zoom out">−</button>
      </div>
      <div className="pointer-events-none absolute inset-0 z-[1100] flex items-center justify-center" aria-hidden="true">
        <div
          className="gesture-hint rounded-full border border-white/25 bg-black/45 px-5 py-2.5 text-sm font-medium text-white shadow-lg backdrop-blur-[2px] [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]"
          style={{
            opacity: showGestureHint ? 1 : 0,
            transform: showGestureHint ? 'translateY(0)' : 'translateY(6px)',
          }}
        >
          {t('map.gestureHint')}
        </div>
      </div>
      {/* Ocean-colored fallback behind tiles: any unpainted moment
          reads as sea, never black. */}
      <div ref={containerRef} style={{ height: '100%', width: '100%', background: '#aad3df' }} className="z-0 rounded-lg" />
    </div>
  );
}
