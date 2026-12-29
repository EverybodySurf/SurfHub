// One door for directory data: spots + amenities become one searchable,
// story-first directory. Nothing else should import the raw data files
// for directory purposes.
import { guadeloupeAmenities, amenityTypeLabels } from '@/data/amenities-guadeloupe';
import { guadeloupeSurfSpots } from '@/data/surf-spots-guadeloupe';

export type DirectoryCategory =
  | 'surf-spot' | 'cafe' | 'restaurant' | 'surf-shop' | 'board-rental'
  | 'lodging' | 'grocery' | 'gas-station' | 'parking';

export interface DirectoryEntry {
  slug: string;
  name: string;
  category: DirectoryCategory;
  categoryLabel: string;
  area: string;
  story: string; // editorial, from known facts only
  detail: string;
  image?: string; // real/illustrative surf imagery; absent = designed placeholder
  imageNote?: string;
  lat?: number;
  lon?: number;
  address?: string;
  phone?: string;
  website?: string;
  hours?: string;
  distanceFromSpot?: string;
  nearSpotName?: string;
  facts: { label: string; value: string }[];
  lowKey?: boolean;
  searchText: string;
}

export const categoryLabels: Record<DirectoryCategory, string> = {
  'surf-spot': 'Beaches & Spots',
  cafe: 'Cafés & Snacks',
  restaurant: 'Restaurants & Bars',
  'surf-shop': 'Surf Shops & Schools',
  'board-rental': 'Board Rentals',
  lodging: 'Stays',
  grocery: 'Groceries',
  'gas-station': 'Gas',
  parking: 'Parking',
};

export const categoryOrder: DirectoryCategory[] = [
  'surf-spot', 'restaurant', 'cafe', 'surf-shop', 'board-rental',
  'lodging', 'grocery', 'gas-station', 'parking',
];

const gradients: Record<DirectoryCategory, string> = {
  'surf-spot': 'from-cyan-500 via-sky-600 to-blue-800',
  cafe: 'from-amber-400 via-orange-500 to-rose-600',
  restaurant: 'from-rose-500 via-red-600 to-orange-700',
  'surf-shop': 'from-blue-500 via-indigo-600 to-violet-700',
  'board-rental': 'from-violet-500 via-purple-600 to-fuchsia-700',
  lodging: 'from-teal-400 via-emerald-600 to-green-800',
  grocery: 'from-lime-500 via-green-600 to-emerald-800',
  'gas-station': 'from-yellow-400 via-amber-600 to-orange-800',
  parking: 'from-slate-500 via-slate-600 to-slate-800',
};
export const categoryGradient = (c: DirectoryCategory) => gradients[c];

export const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const slugify = (s: string) =>
  normalize(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const spotById = new Map(guadeloupeSurfSpots.map((s) => [s.id, s]));
const title = (s: string) => s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const spotEntries: DirectoryEntry[] = guadeloupeSurfSpots.map((s, i) => {
  const area = s.location.city ?? s.location.region;
  const story = s.lowKey
    ? `A quieter corner of ${s.location.region}'s coast — the kind of place locals mention softly. ${s.description} Come with respect: watch a set first, greet people, and leave it as you found it.`
    : `${s.beachName ? `${s.beachName}, on ${s.location.region}'s coast. ` : ''}${s.description} Every spot here has its own rhythm and its own regulars — arrive curious, watch the lineup, and let the place introduce itself.`;
  return {
    slug: slugify(s.name),
    name: s.name,
    category: 'surf-spot',
    categoryLabel: categoryLabels['surf-spot'],
    area,
    story,
    detail: s.description,
    image: `/hero/hero-${String(i % 60).padStart(2, '0')}.webp`,
    imageNote: 'Illustrative surf imagery — real spot photo coming soon.',
    lat: s.lowKey ? undefined : s.location.lat,
    lon: s.lowKey ? undefined : s.location.lon,
    facts: [
      { label: 'Wave', value: title(s.waveType) },
      { label: 'Level', value: title(s.difficulty) },
      ...(s.bestSeason ? [{ label: 'Best season', value: s.bestSeason }] : []),
      ...(s.swellDirection ? [{ label: 'Swell', value: s.swellDirection }] : []),
      ...(s.windDirection ? [{ label: 'Wind', value: s.windDirection }] : []),
      ...(s.hazards ? [{ label: 'Watch out', value: s.hazards }] : []),
      ...(s.beachName ? [{ label: 'Beach', value: s.beachName }] : []),
    ],
    lowKey: s.lowKey,
    searchText: normalize(
      [s.name, ...(s.aliases ?? []), s.beachName ?? '', area, s.waveType, s.difficulty, 'beach spot surf', s.description].join(' ')
    ),
  };
});

const amenityStory = (name: string, type: string, near: string, notes?: string) => {
  const role: Record<string, string> = {
    cafe: 'the pause between sessions — coffee, a snack, salt still in your hair',
    restaurant: 'where the session gets retold over a proper meal',
    'surf-shop': 'wax, leashes, local knowledge and gear when yours gives up',
    'board-rental': 'a board under your arm without flying one across the ocean',
    lodging: 'sleep close to the break and wake up to the forecast',
    grocery: 'provisions for the beach bag and the week',
    'gas-station': 'fuel for the dawn-patrol drive',
    parking: 'where the day at this spot begins',
    hotel: 'sleep close to the break and wake up to the forecast',
  };
  return `${name} is ${role[type] ?? 'part of the local surf economy'} near ${near}.${notes ? ` ${notes}.` : ''} Places like this are the other half of a surf trip — support them and the spot stays alive.`;
};

const amenityEntries: DirectoryEntry[] = guadeloupeAmenities.map((a) => {
  const spot = spotById.get(a.spotId);
  const near = spot?.name ?? 'the coast';
  const category = (a.type === 'hotel' ? 'lodging' : a.type) as DirectoryCategory;
  return {
    slug: slugify(a.name),
    name: a.name,
    category,
    categoryLabel: categoryLabels[category] ?? amenityTypeLabels[a.type] ?? a.type,
    area: a.address?.split(',').pop()?.trim() || near,
    story: amenityStory(a.name, a.type, near, a.notes),
    detail: a.notes ?? '',
    lat: a.location.lat,
    lon: a.location.lon,
    address: a.address,
    phone: a.phone,
    website: a.website,
    hours: a.hours,
    distanceFromSpot: a.distanceFromSpot,
    nearSpotName: near,
    facts: [
      { label: 'Near', value: near },
      ...(a.distanceFromSpot ? [{ label: 'From the spot', value: a.distanceFromSpot }] : []),
      ...(a.hours ? [{ label: 'Hours', value: a.hours }] : []),
    ],
    searchText: normalize(
      [a.name, a.address ?? '', near, categoryLabels[category], a.notes ?? '',
       { cafe: 'coffee snack breakfast', restaurant: 'food eat bar dinner lunch creole',
         'surf-shop': 'shop school lessons gear wax', 'board-rental': 'rent rental board hire',
         lodging: 'stay sleep hotel gite accommodation', grocery: 'supermarket food shop',
         'gas-station': 'fuel petrol station', parking: 'park car' }[category] ?? '',
      ].join(' ')
    ),
  };
});

export const directoryEntries: DirectoryEntry[] = [...spotEntries, ...amenityEntries];

export const directoryCategories = categoryOrder
  .map((c) => ({ id: c, label: categoryLabels[c], count: directoryEntries.filter((e) => e.category === c).length }))
  .filter((c) => c.count > 0);

export const getDirectoryEntry = (slug: string) =>
  directoryEntries.find((e) => e.slug === slug);

export function searchDirectory(query: string, category: DirectoryCategory | 'all') {
  const q = normalize(query.trim());
  const terms = q.split(/\s+/).filter(Boolean);
  return directoryEntries
    .filter((e) => category === 'all' || e.category === category)
    .filter((e) => terms.every((t) => e.searchText.includes(t)))
    .sort((a, b) => {
      if (!q) return 0;
      const rank = (e: DirectoryEntry) =>
        normalize(e.name).startsWith(q) ? 0 : normalize(e.name).includes(q) ? 1 : 2;
      return rank(a) - rank(b);
    });
}

export function nearbyEntries(entry: DirectoryEntry, limit = 4) {
  if (entry.lat == null || entry.lon == null) {
    return directoryEntries.filter((e) => e.slug !== entry.slug && e.area === entry.area).slice(0, limit);
  }
  const dist = (e: DirectoryEntry) =>
    e.lat == null || e.lon == null ? Infinity
      : (e.lat - entry.lat!) ** 2 + (e.lon - entry.lon!) ** 2;
  return directoryEntries
    .filter((e) => e.slug !== entry.slug)
    .sort((a, b) => dist(a) - dist(b))
    .slice(0, limit);
}
