/**
 * Known world surf spots with break coordinates (Luis, 2026-12-30:
 * voice "Trestles Beach" failed with "Couldn't find" in production).
 * Root cause: the Open-Meteo geocoder indexes towns/places, not surf
 * breaks — "Trestles", "Lower Trestles", "Pipeline" return nothing,
 * so any famous break that isn't also a town name fell through.
 * This registry is checked after Guadeloupe spots and before the
 * geocoder, so well-known breaks resolve to the break itself, not
 * the nearest town. Coordinates are approximate break locations.
 */
import { normalizeSpotQuery } from './spot-match';

export interface GlobalSpot {
  name: string;
  aliases?: string[];
  lat: number;
  lon: number;
  region: string;
}

export const globalSurfSpots: GlobalSpot[] = [
  { name: 'Trestles', aliases: ['Lower Trestles', 'Upper Trestles', 'Trestle', 'San Onofre Trestles'], lat: 33.385, lon: -117.594, region: 'San Clemente, California' },
  { name: 'Pipeline', aliases: ['Banzai Pipeline', 'Pipe'], lat: 21.665, lon: -158.053, region: 'North Shore, Oahu, Hawaii' },
  { name: 'Waimea Bay', aliases: ['Waimea'], lat: 21.642, lon: -158.066, region: 'North Shore, Oahu, Hawaii' },
  { name: 'Sunset Beach', aliases: ['Sunset Beach Hawaii'], lat: 21.679, lon: -158.04, region: 'North Shore, Oahu, Hawaii' },
  { name: 'Mavericks', aliases: ['Maverick'], lat: 37.494, lon: -122.469, region: 'Half Moon Bay, California' },
  { name: 'Rincon', aliases: ['Rincon California'], lat: 34.374, lon: -119.477, region: 'Carpinteria, California' },
  { name: 'Malibu', aliases: ['Surfrider Beach', 'First Point Malibu'], lat: 34.033, lon: -118.677, region: 'Malibu, California' },
  { name: 'Huntington Beach', aliases: ['Huntington Pier'], lat: 33.655, lon: -117.998, region: 'California' },
  { name: 'Steamer Lane', aliases: ['Steamers'], lat: 36.951, lon: -122.026, region: 'Santa Cruz, California' },
  { name: 'Ocean Beach', aliases: ['Ocean Beach San Francisco'], lat: 37.755, lon: -122.513, region: 'San Francisco, California' },
  { name: 'Bells Beach', aliases: ['Bells'], lat: -38.365, lon: 144.285, region: 'Victoria, Australia' },
  { name: 'Snapper Rocks', aliases: ['Snapper'], lat: -28.165, lon: 153.55, region: 'Gold Coast, Australia' },
  { name: 'Kirra', lat: -28.167, lon: 153.535, region: 'Gold Coast, Australia' },
  { name: 'Burleigh Heads', aliases: ['Burleigh'], lat: -28.093, lon: 153.457, region: 'Gold Coast, Australia' },
  { name: 'Noosa', aliases: ['First Point Noosa', 'Noosa Heads'], lat: -26.387, lon: 153.09, region: 'Queensland, Australia' },
  { name: 'Byron Bay', aliases: ['The Pass Byron'], lat: -28.643, lon: 153.615, region: 'New South Wales, Australia' },
  { name: 'Margaret River', aliases: ['Main Break Margaret River'], lat: -33.955, lon: 114.99, region: 'Western Australia' },
  { name: 'Jeffreys Bay', aliases: ['J-Bay', 'J Bay'], lat: -34.05, lon: 24.925, region: 'Eastern Cape, South Africa' },
  { name: 'Supertubos', aliases: ['Super Tubes Peniche'], lat: 39.345, lon: -9.365, region: 'Peniche, Portugal' },
  { name: 'Ericeira', aliases: ['Ribeira d Ilhas'], lat: 38.963, lon: -9.417, region: 'Portugal' },
  { name: 'Hossegor', aliases: ['La Graviere'], lat: 43.665, lon: -1.44, region: 'Landes, France' },
  { name: 'Mundaka', lat: 43.407, lon: -2.698, region: 'Basque Country, Spain' },
  { name: 'Anchor Point', aliases: ['Taghazout'], lat: 30.548, lon: -9.725, region: 'Taghazout, Morocco' },
  { name: 'Uluwatu', aliases: ['Ulu'], lat: -8.815, lon: 115.085, region: 'Bali, Indonesia' },
  { name: 'Padang Padang', lat: -8.811, lon: 115.103, region: 'Bali, Indonesia' },
  { name: 'Canggu', lat: -8.647, lon: 115.13, region: 'Bali, Indonesia' },
  { name: 'Desert Point', lat: -8.75, lon: 115.83, region: 'Lombok, Indonesia' },
  { name: 'G-Land', aliases: ['Grajagan', 'G Land'], lat: -8.72, lon: 114.37, region: 'Java, Indonesia' },
  { name: 'Macaronis', aliases: ['Macas Mentawai'], lat: -2.48, lon: 100.05, region: 'Mentawai, Indonesia' },
  { name: 'Cloudbreak', lat: -17.87, lon: 177.183, region: 'Tavarua, Fiji' },
  { name: "Teahupo'o", aliases: ['Teahupoo', 'Chopes'], lat: -17.85, lon: -149.255, region: 'Tahiti' },
  { name: 'Chicama', lat: -7.845, lon: -79.45, region: 'Peru' },
  { name: 'Punta de Lobos', lat: -34.425, lon: -72.055, region: 'Pichilemu, Chile' },
  { name: 'Pavones', lat: 8.39, lon: -83.135, region: 'Costa Rica' },
  { name: "Witch's Rock", aliases: ['Roca Bruja', 'Witches Rock'], lat: 10.94, lon: -85.695, region: 'Costa Rica' },
  { name: 'Bocas del Toro', aliases: ['Bocas'], lat: 9.34, lon: -82.24, region: 'Panama' },
  { name: 'Soup Bowl', lat: 13.215, lon: -59.525, region: 'Bathsheba, Barbados' },
  { name: 'Skeleton Bay', aliases: ['Donkey Bay'], lat: -26.72, lon: 15.16, region: 'Namibia' },
  { name: 'Raglan', aliases: ['Manu Bay'], lat: -37.8, lon: 174.87, region: 'New Zealand' },
  { name: 'Piha', lat: -36.955, lon: 174.468, region: 'New Zealand' },
];

/** Generic words voice/typing adds around a break name. */
const GENERIC = new Set(['beach', 'break', 'point', 'surf', 'report', 'plage', 'the']);

const stripGeneric = (s: string) =>
  normalizeSpotQuery(s).split(' ').filter((t) => t && !GENERIC.has(t)).join(' ');

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

const similarity = (a: string, b: string) =>
  a === b ? 1 : 1 - levenshtein(a, b) / Math.max(a.length, b.length, 1);

/**
 * Resolve a query to a known world break, or null. Exact/alias match
 * after stripping generic words ("Trestles Beach" → Trestles), else a
 * tight fuzzy match for voice mishears ("tressles", "trestle").
 * Deliberately strict (≥0.85, clear margin) so town names still reach
 * the geocoder instead of snapping to a faraway break.
 */
export function matchGlobalSpot(query: string): GlobalSpot | null {
  const q = stripGeneric(query);
  if (q.length < 3) return null;
  let best: { spot: GlobalSpot; score: number } | null = null;
  let second = 0;
  for (const spot of globalSurfSpots) {
    const names = [spot.name, ...(spot.aliases ?? [])];
    const score = Math.max(...names.map((n) => {
      const c = stripGeneric(n);
      if (q === c) return 1;
      if (q.length >= 4 && (c.includes(q) || q.includes(c))) return 0.92;
      return similarity(q, c);
    }));
    if (!best || score > best.score) { second = best?.score ?? 0; best = { spot, score }; }
    else if (score > second) second = score;
  }
  if (!best) return null;
  if (best.score >= 0.97) return best.spot;
  if (best.score >= 0.85 && best.score - second >= 0.05) return best.spot;
  return null;
}
