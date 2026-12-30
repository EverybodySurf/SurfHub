// One door for directory data: spots + amenities become one searchable,
// story-first directory. Nothing else should import the raw data files
// for directory purposes.
import { guadeloupeAmenities, amenityTypeLabels } from '@/data/amenities-guadeloupe';
import { guadeloupeSurfSpots } from '@/data/surf-spots-guadeloupe';
import type { Lang } from '@/lib/i18n';
import {
  spotDescriptions, spotDescriptionsMore, amenityNotes, amenityNotesMore,
  hazardValues, hazardValuesMore, type Localized,
} from '@/lib/directory-translations';

const mergeLocalized = (...maps: Record<string, Localized>[]) => {
  const out: Record<string, Localized> = {};
  for (const m of maps) for (const [k, v] of Object.entries(m)) out[k] = { ...out[k], ...v };
  return out;
};
const SPOT_DESC = mergeLocalized(spotDescriptions, spotDescriptionsMore);
const NOTES = mergeLocalized(amenityNotes, amenityNotesMore);
const HAZARDS = mergeLocalized(hazardValues, hazardValuesMore);
const LANGS: Lang[] = ['fr', 'es', 'pt', 'de', 'it', 'nl'];
const localized = (fn: (lang: Lang) => string | undefined): Localized =>
  Object.fromEntries(LANGS.map((l) => [l, fn(l)]).filter(([, v]) => v));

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
  storyI18n: Localized;
  detail: string;
  detailI18n: Localized;
  image?: string; // real/illustrative surf imagery; absent = designed placeholder
  imageNote?: string;
  imageNoteI18n?: Localized;
  lat?: number;
  lon?: number;
  address?: string;
  phone?: string;
  website?: string;
  hours?: string;
  distanceFromSpot?: string;
  nearSpotName?: string;
  facts: { label: string; value: string; valueI18n?: Localized }[];
  lowKey?: boolean;
  utility?: boolean; // parking/gas/groceries: practical card, not a story article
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
export const utilityCategories: DirectoryCategory[] = ['parking', 'gas-station', 'grocery'];
export const isUtilityCategory = (c: DirectoryCategory) => utilityCategories.includes(c);

export const categoryGradient = (c: DirectoryCategory) => gradients[c];

export const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const slugify = (s: string) =>
  normalize(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const spotById = new Map(guadeloupeSurfSpots.map((s) => [s.id, s]));
const title = (s: string) => s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());


// Story templates per language (Luis, 2026-12-29: go global).
const spotStory = (lang: Lang, s: (typeof guadeloupeSurfSpots)[number], desc: string) => {
  const region = s.location.region;
  const beach = s.beachName;
  switch (lang) {
    case 'fr': return s.lowKey
      ? `Un coin plus tranquille de la côte de ${region} — le genre d'endroit que les locaux mentionnent doucement. ${desc} Viens avec respect : observe une série d'abord, salue les gens, et laisse l'endroit comme tu l'as trouvé.`
      : `${beach ? `${beach}, sur la côte de ${region}. ` : ''}${desc} Chaque spot ici a son rythme et ses habitués — arrive curieux, observe le line-up, et laisse le lieu se présenter.`;
    case 'es': return s.lowKey
      ? `Un rincón más tranquilo de la costa de ${region} — el tipo de lugar que los locales mencionan en voz baja. ${desc} Ven con respeto: observa primero una serie, saluda a la gente y déjalo como lo encontraste.`
      : `${beach ? `${beach}, en la costa de ${region}. ` : ''}${desc} Cada spot aquí tiene su ritmo y sus habituales — llega con curiosidad, observa el pico y deja que el lugar se presente.`;
    case 'pt': return s.lowKey
      ? `Um canto mais sossegado da costa de ${region} — o tipo de lugar que os locais mencionam baixinho. ${desc} Vem com respeito: observa primeiro uma série, cumprimenta as pessoas e deixa como encontraste.`
      : `${beach ? `${beach}, na costa de ${region}. ` : ''}${desc} Cada spot aqui tem o seu ritmo e os seus habituais — chega curioso, observa o line-up e deixa o lugar apresentar-se.`;
    case 'de': return s.lowKey
      ? `Eine ruhigere Ecke der Küste von ${region} — die Art Ort, die Locals leise erwähnen. ${desc} Komm mit Respekt: Schau dir erst ein Set an, grüße die Leute und lass es, wie du es gefunden hast.`
      : `${beach ? `${beach}, an der Küste von ${region}. ` : ''}${desc} Jeder Spot hier hat seinen Rhythmus und seine Stammgäste — komm neugierig, beobachte das Line-up und lass den Ort sich vorstellen.`;
    case 'it': return s.lowKey
      ? `Un angolo più tranquillo della costa di ${region} — il tipo di luogo che i local menzionano a bassa voce. ${desc} Vieni con rispetto: osserva prima una serie, saluta le persone e lascialo come l'hai trovato.`
      : `${beach ? `${beach}, sulla costa di ${region}. ` : ''}${desc} Ogni spot qui ha il suo ritmo e i suoi habitué — arriva curioso, osserva il line-up e lascia che il luogo si presenti.`;
    case 'nl': return s.lowKey
      ? `Een rustiger hoekje van de kust van ${region} — het soort plek dat locals zachtjes noemen. ${desc} Kom met respect: bekijk eerst een set, groet mensen en laat het achter zoals je het vond.`
      : `${beach ? `${beach}, aan de kust van ${region}. ` : ''}${desc} Elke spot hier heeft zijn ritme en zijn vaste gezichten — kom nieuwsgierig, bekijk de line-up en laat de plek zichzelf voorstellen.`;
    default: return desc;
  }
};

const amenityRoles: Record<string, Partial<Record<Lang, string>>> = {
  cafe: { fr: 'la pause entre les sessions — café, snack, le sel encore dans les cheveux', es: 'la pausa entre sesiones — café, un snack, la sal aún en el pelo', pt: 'a pausa entre sessões — café, um snack, o sal ainda no cabelo', de: 'die Pause zwischen den Sessions — Kaffee, ein Snack, Salz noch im Haar', it: 'la pausa tra le sessioni — caffè, uno snack, il sale ancora nei capelli', nl: 'de pauze tussen sessies — koffie, een snack, zout nog in je haar' },
  restaurant: { fr: "là où la session se raconte autour d'un vrai repas", es: 'donde la sesión se vuelve a contar ante una buena comida', pt: 'onde a sessão se conta outra vez a uma boa refeição', de: 'wo die Session bei einem richtigen Essen nacherzählt wird', it: 'dove la sessione si racconta di nuovo davanti a un vero pasto', nl: 'waar de sessie opnieuw wordt verteld bij een echte maaltijd' },
  'surf-shop': { fr: 'wax, leashs, savoir local et matériel quand le tien abandonne', es: 'parafina, inventos, conocimiento local y material cuando el tuyo se rinde', pt: 'wax, leashes, conhecimento local e equipamento quando o teu desiste', de: 'Wax, Leashes, lokales Wissen und Ausrüstung, wenn deine aufgibt', it: 'wax, leash, conoscenza locale e attrezzatura quando la tua si arrende', nl: 'wax, leashes, lokale kennis en materiaal als het jouwe het opgeeft' },
  'board-rental': { fr: "une planche sous le bras sans en faire traverser l'océan à une", es: 'una tabla bajo el brazo sin cruzar el océano con una', pt: 'uma prancha debaixo do braço sem atravessar o oceano com uma', de: 'ein Board unterm Arm, ohne eins über den Ozean zu fliegen', it: "una tavola sotto il braccio senza farne attraversare l'oceano a una", nl: 'een board onder je arm zonder er een over de oceaan te vliegen' },
  lodging: { fr: 'dormir près du break et se réveiller avec les prévisions', es: 'dormir cerca de la rompiente y despertar con el pronóstico', pt: 'dormir perto do pico e acordar com a previsão', de: 'nahe am Break schlafen und mit der Vorhersage aufwachen', it: 'dormire vicino al break e svegliarsi con le previsioni', nl: 'slapen dicht bij de break en wakker worden met de voorspelling' },
  grocery: { fr: 'les provisions pour le sac de plage et la semaine', es: 'provisiones para la bolsa de playa y la semana', pt: 'provisões para o saco de praia e a semana', de: 'Vorräte für die Strandtasche und die Woche', it: 'provviste per la borsa da spiaggia e la settimana', nl: 'voorraden voor de strandtas en de week' },
  'gas-station': { fr: 'le carburant pour la route de la dawn patrol', es: 'combustible para el camino de la patrulla del amanecer', pt: 'combustível para a estrada do dawn patrol', de: 'Treibstoff für die Dawn-Patrol-Fahrt', it: 'carburante per la strada del dawn patrol', nl: 'brandstof voor de dawn-patrol-rit' },
  parking: { fr: 'là où commence la journée à ce spot', es: 'donde empieza el día en este spot', pt: 'onde começa o dia neste spot', de: 'wo der Tag an diesem Spot beginnt', it: 'dove inizia la giornata in questo spot', nl: 'waar de dag op deze spot begint' },
};
amenityRoles.hotel = amenityRoles.lodging;

const amenityStoryI18n = (lang: Lang, name: string, type: string, near: string, note?: string) => {
  const role = amenityRoles[type]?.[lang];
  if (!role) return undefined;
  const tail: Partial<Record<Lang, string>> = {
    fr: "Des lieux comme celui-ci sont l'autre moitié d'un surf trip — soutiens-les et le spot reste vivant.",
    es: 'Lugares así son la otra mitad de un viaje de surf — apóyalos y el spot sigue vivo.',
    pt: 'Lugares assim são a outra metade de uma surf trip — apoia-os e o spot continua vivo.',
    de: 'Orte wie dieser sind die andere Hälfte eines Surftrips — unterstütze sie, und der Spot bleibt lebendig.',
    it: "Luoghi così sono l'altra metà di un surf trip — sostienili e lo spot resta vivo.",
    nl: 'Plekken als deze zijn de andere helft van een surftrip — steun ze en de spot blijft levend.',
  };
  const nearWord: Partial<Record<Lang, string>> = { fr: 'près de', es: 'cerca de', pt: 'perto de', de: 'nahe', it: 'vicino a', nl: 'nabij' };
  const isWord: Partial<Record<Lang, string>> = { fr: 'est', es: 'es', pt: 'é', de: 'ist', it: 'è', nl: 'is' };
  return `${name} ${isWord[lang]} ${role} ${nearWord[lang]} ${near}.${note ? ` ${note}.` : ''} ${tail[lang]}`;
};

// Fact values: wave/level labels, months, compass points, wind notes.
const factWords: Record<string, Partial<Record<Lang, string>>> = {
  'Reef Break': { fr: 'Reef break', es: 'Rompiente de arrecife', pt: 'Reef break', de: 'Riffbreak', it: 'Reef break', nl: 'Rifbreak' },
  'Beach Break': { fr: 'Beach break', es: 'Rompiente de playa', pt: 'Beach break', de: 'Beachbreak', it: 'Beach break', nl: 'Beachbreak' },
  'Point Break': { fr: 'Point break', es: 'Rompiente de punta', pt: 'Point break', de: 'Pointbreak', it: 'Point break', nl: 'Pointbreak' },
  Beginner: { fr: 'Débutant', es: 'Principiante', pt: 'Iniciante', de: 'Anfänger', it: 'Principiante', nl: 'Beginner' },
  Intermediate: { fr: 'Intermédiaire', es: 'Intermedio', pt: 'Intermédio', de: 'Mittel', it: 'Intermedio', nl: 'Gemiddeld' },
  Advanced: { fr: 'Avancé', es: 'Avanzado', pt: 'Avançado', de: 'Fortgeschritten', it: 'Avanzato', nl: 'Gevorderd' },
  Expert: { fr: 'Expert', es: 'Experto', pt: 'Especialista', de: 'Experte', it: 'Esperto', nl: 'Expert' },
  November: { fr: 'novembre', es: 'noviembre', pt: 'novembro', de: 'November', it: 'novembre', nl: 'november' },
  December: { fr: 'décembre', es: 'diciembre', pt: 'dezembro', de: 'Dezember', it: 'dicembre', nl: 'december' },
  September: { fr: 'septembre', es: 'septiembre', pt: 'setembro', de: 'September', it: 'settembre', nl: 'september' },
  June: { fr: 'juin', es: 'junio', pt: 'junho', de: 'Juni', it: 'giugno', nl: 'juni' },
  April: { fr: 'avril', es: 'abril', pt: 'abril', de: 'April', it: 'aprile', nl: 'april' },
  March: { fr: 'mars', es: 'marzo', pt: 'março', de: 'März', it: 'marzo', nl: 'maart' },
  offshore: { fr: 'offshore', es: 'offshore', pt: 'offshore', de: 'ablandig', it: 'offshore', nl: 'aflandig' },
  'light wind': { fr: 'vent léger', es: 'viento ligero', pt: 'vento leve', de: 'leichter Wind', it: 'vento leggero', nl: 'lichte wind' },
  morning: { fr: 'matin', es: 'mañana', pt: 'manhã', de: 'morgens', it: 'mattina', nl: 'ochtend' },
};
const compass: Record<string, Partial<Record<Lang, string>>> = {
  E: { fr: 'E', es: 'E', pt: 'E', de: 'O', it: 'E', nl: 'O' },
  W: { fr: 'O', es: 'O', pt: 'O', de: 'W', it: 'O', nl: 'W' },
  S: { nl: 'Z' },
  NE: { de: 'NO', nl: 'NO' },
  SE: { de: 'SO', nl: 'ZO' },
  NW: { fr: 'NO', es: 'NO', pt: 'NO', de: 'NW', it: 'NO', nl: 'NW' },
  NNE: { de: 'NNO', nl: 'NNO' },
};
const factValueI18n = (value: string): Localized =>
  localized((lang) => {
    if (HAZARDS[value]?.[lang]) return HAZARDS[value][lang];
    let out = value;
    for (const [en, map] of Object.entries(factWords)) {
      if (map[lang]) out = out.replaceAll(en, map[lang]!);
    }
    out = out.replace(/\b(NNE|NE|SE|NW|SW|N|E|S|W)\b/g, (m) => compass[m]?.[lang] ?? m);
    return out !== value ? out : undefined;
  });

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
    storyI18n: localized((lang) => {
      const desc = SPOT_DESC[s.id]?.[lang];
      return desc ? spotStory(lang, s, desc) : undefined;
    }),
    detail: s.description,
    detailI18n: SPOT_DESC[s.id] ?? {},
    image: `/hero/hero-${String(i % 60).padStart(2, '0')}.webp`,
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


// Utility entries (parking/gas/groceries, Luis 2026-12-30): concise
// practical info only — near which spot, distance, real note. No
// article-style filler.
const utilityStory = (name: string, category: DirectoryCategory, near: string, distance?: string, notes?: string) =>
  `${categoryLabels[category]} near ${near}${distance ? ` (${distance} from the spot)` : ''}.${notes ? ` ${notes}.` : ''}`;
const utilityStoryI18n = (lang: Lang, category: DirectoryCategory, near: string, distance?: string, note?: string) => {
  const labels: Record<string, Partial<Record<Lang, string>>> = {
    parking: { fr: 'Parking', es: 'Aparcamiento', pt: 'Estacionamento', de: 'Parkplatz', it: 'Parcheggio', nl: 'Parkeren' },
    'gas-station': { fr: 'Station-service', es: 'Gasolinera', pt: 'Posto de combustível', de: 'Tankstelle', it: 'Stazione di servizio', nl: 'Tankstation' },
    grocery: { fr: 'Épicerie', es: 'Tienda de alimentación', pt: 'Mercearia', de: 'Lebensmittelgeschäft', it: 'Negozio di alimentari', nl: 'Levensmiddelenwinkel' },
  };
  const nearWord: Partial<Record<Lang, string>> = { fr: 'près de', es: 'cerca de', pt: 'perto de', de: 'nahe', it: 'vicino a', nl: 'nabij' };
  const fromWord: Partial<Record<Lang, string>> = { fr: 'du spot', es: 'del spot', pt: 'do spot', de: 'vom Spot', it: 'dallo spot', nl: 'van de spot' };
  const label = labels[category]?.[lang];
  if (!label) return undefined;
  return `${label} ${nearWord[lang]} ${near}${distance ? ` (${distance} ${fromWord[lang]})` : ''}.${note ? ` ${note}.` : ''}`;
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
    utility: isUtilityCategory(category),
    story: isUtilityCategory(category)
      ? utilityStory(a.name, category, near, a.distanceFromSpot, a.notes)
      : amenityStory(a.name, a.type, near, a.notes),
    storyI18n: localized((lang) =>
      isUtilityCategory(category)
        ? utilityStoryI18n(lang, category, near, a.distanceFromSpot, a.notes ? NOTES[a.notes]?.[lang] : undefined)
        : amenityStoryI18n(lang, a.name, a.type, near, a.notes ? NOTES[a.notes]?.[lang] : undefined)),
    detail: a.notes ?? '',
    detailI18n: a.notes ? NOTES[a.notes] ?? {} : {},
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
      ...(a.address ? [{ label: 'Address', value: a.address }] : []),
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

export const directoryEntries: DirectoryEntry[] = [...spotEntries, ...amenityEntries].map((e) => ({
  ...e,
  facts: e.facts.map((f) => ({ ...f, valueI18n: factValueI18n(f.value) })),
}));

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
