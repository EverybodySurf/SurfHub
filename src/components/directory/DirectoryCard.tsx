import Link from 'next/link';
import Image from 'next/image';
import { Waves, Coffee, UtensilsCrossed, ShoppingBag, LifeBuoy, BedDouble, ShoppingCart, Fuel, SquareParking, MapPin, Clock, Navigation } from 'lucide-react';
import { categoryGradient, type DirectoryCategory, type DirectoryEntry } from '@/lib/directory';
import { T, type I18nKey } from '@/lib/i18n';
import { LocalizedStory } from './Localized';

const icons: Record<DirectoryCategory, typeof Waves> = {
  'surf-spot': Waves, cafe: Coffee, restaurant: UtensilsCrossed,
  'surf-shop': ShoppingBag, 'board-rental': LifeBuoy, lodging: BedDouble,
  grocery: ShoppingCart, 'gas-station': Fuel, parking: SquareParking,
};

const aspects = ['aspect-[4/5]', 'aspect-square', 'aspect-[3/4]', 'aspect-[4/3]', 'aspect-[3/4]'];
const hash = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);

export function DirectoryCard({ entry }: { entry: DirectoryEntry }) {
  const Icon = icons[entry.category];
  const aspect = aspects[hash(entry.slug) % aspects.length];

  // Utility entries (parking/gas/groceries, Luis 2026-12-30): compact
  // icon-forward practical card, distinct badge, facts not story.
  if (entry.utility) {
    return (
      <Link
        href={`/directory/${entry.slug}`}
        className="group mb-3 block break-inside-avoid rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-xl sm:mb-4"
      >
        <div className="flex items-start gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-sm ${categoryGradient(entry.category)}`}>
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </span>
          <span className="min-w-0">
            <span className="inline-block max-w-full truncate rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
              <T k={`cat.${entry.category}` as I18nKey} />
            </span>
            <h3 className="mt-1.5 text-base font-bold leading-tight">{entry.name}</h3>
          </span>
        </div>
        <dl className="mt-3 space-y-1.5 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span>{entry.address ?? entry.area}
              {entry.distanceFromSpot ? <> · {entry.distanceFromSpot} <T k="dir.fromSpot" vars={{ spot: entry.nearSpotName ?? '' }} /></> : <> · {entry.nearSpotName}</>}
            </span>
          </div>
          {entry.hours && (
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0" /> {entry.hours}
            </div>
          )}
          {entry.detail && <p className="leading-snug">{entry.detail}</p>}
          <p className="flex items-center gap-1.5 pt-1 font-medium text-primary">
            <Navigation className="h-3.5 w-3.5" /> <T k="dir.directions" />
          </p>
        </dl>
      </Link>
    );
  }
  return (
    <Link
      href={`/directory/${entry.slug}`}
      className="group mb-3 block break-inside-avoid overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl sm:mb-4"
    >
      <div className={`relative ${aspect} overflow-hidden`}>
        {entry.image ? (
          <Image
            src={entry.image}
            alt={`${entry.name}, Guadeloupe`}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${categoryGradient(entry.category)}`}>
            <Icon className="h-16 w-16 text-white/85 transition duration-500 group-hover:scale-110" strokeWidth={1.25} />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-3 pt-10 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/85"><T k={`cat.${entry.category}` as I18nKey} /></p>
          <h3 className="text-base font-bold leading-tight sm:text-lg">{entry.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-white/85">
            <MapPin className="h-3 w-3" /> {entry.area}
            {entry.distanceFromSpot ? <> · {entry.distanceFromSpot} <T k="dir.fromSpot" vars={{ spot: entry.nearSpotName ?? '' }} /></> : ''}
          </p>
        </div>
      </div>
      <LocalizedStory entry={entry} className="line-clamp-3 p-3 text-sm leading-snug text-muted-foreground" />
    </Link>
  );
}
