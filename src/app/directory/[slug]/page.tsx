import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, MapPin, Phone, Globe, Clock, Waves, Coffee, UtensilsCrossed, ShoppingBag, LifeBuoy, BedDouble, ShoppingCart, Fuel, SquareParking, Navigation } from 'lucide-react';
import {
  categoryGradient, directoryEntries, getDirectoryEntry, nearbyEntries,
} from '@/lib/directory';
import { DirectoryCard } from '@/components/directory/DirectoryCard';
import { LocalizedStory, LocalizedDetail, LocalizedFactValue } from '@/components/directory/Localized';
import { T, type I18nKey } from '@/lib/i18n';

export function generateStaticParams() {
  return directoryEntries.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const entry = getDirectoryEntry((await params).slug);
  if (!entry) return {};
  return {
    title: `${entry.name} — ${entry.categoryLabel}, Guadeloupe | SurfHub`,
    description: entry.story.slice(0, 160),
  };
}

export default async function DirectoryEntryPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const entry = getDirectoryEntry((await params).slug);
  if (!entry) notFound();
  const nearby = nearbyEntries(entry);
  const CategoryIcon = { 'surf-spot': Waves, cafe: Coffee, restaurant: UtensilsCrossed, 'surf-shop': ShoppingBag, 'board-rental': LifeBuoy, lodging: BedDouble, grocery: ShoppingCart, 'gas-station': Fuel, parking: SquareParking }[entry.category];

  return (
    <main className="pb-16">
      {/* Visual first (Luis, 2026-12-28): the image IS the page —
          ~3/4 of the viewport, full-bleed, title overlaid. Info
          lives in the compact quarter below. Amenities without a
          real photo keep a graceful gradient placeholder, shorter. */}
      <section
        className={`relative mt-16 w-full overflow-hidden ${
          entry.utility ? 'h-[36svh] min-h-[280px]' : entry.image ? 'h-[75svh] min-h-[480px]' : 'h-[55svh] min-h-[380px]'
        }`}
      >
        {entry.image ? (
          <Image
            src={entry.image}
            alt={`${entry.name}, Guadeloupe`}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        ) : (
          <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${categoryGradient(entry.category)}`}>
            <span className="flex h-20 w-20 -translate-y-8 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
              <CategoryIcon className="h-9 w-9 text-white/90" strokeWidth={1.5} aria-hidden />
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />

        <Link
          href="/directory"
          className="absolute left-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-black/40 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/60 sm:left-6"
        >
          <ArrowLeft className="h-4 w-4" /> <T k="dir.back" />
        </Link>

        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto max-w-6xl px-4 pb-8 text-white sm:px-6 sm:pb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/85">
              {entry.utility && (
                <span className="mr-2 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-bold text-amber-950">
                  <T k="dir.utility" />
                </span>
              )}
              <T k={`cat.${entry.category}` as I18nKey} />
            </p>
            <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-[1.05] drop-shadow-lg sm:text-6xl">
              {entry.name}
            </h1>
            <p className="mt-3 flex items-center gap-1.5 text-base text-white/90">
              <MapPin className="h-4 w-4 shrink-0" /> {entry.address ?? entry.area}
            </p>
            {entry.facts.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {entry.facts.slice(0, 3).map((f) => (
                  <li
                    key={f.label}
                    className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
                  >
                    <T k={`fact.${f.label}` as I18nKey} />: <LocalizedFactValue fact={f} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Info quarter: story + facts, compact */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_300px]">
        <section>
          {entry.utility ? (
            <>
              <h2 className="text-xl font-bold"><T k="dir.practical" /></h2>
              <LocalizedStory entry={entry} className="mt-2 text-lg leading-relaxed text-muted-foreground" />
              {entry.lat != null && entry.lon != null && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${entry.lat},${entry.lon}`}
                  target="_blank" rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background shadow transition hover:opacity-85"
                >
                  <Navigation className="h-4 w-4" /> <T k="dir.directions" />
                </a>
              )}
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold"><T k="dir.story" /></h2>
              <LocalizedStory entry={entry} className="mt-2 text-lg leading-relaxed text-muted-foreground" />
              <LocalizedDetail entry={entry} />
              <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">
                <T k="dir.storyCredit" />
              </p>
            </>
          )}
        </section>

        <aside className="h-fit rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="font-bold"><T k="dir.goodToKnow" /></h2>
          <dl className="mt-3 space-y-2 text-sm">
            {entry.facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-3">
                <dt className="text-muted-foreground"><T k={`fact.${f.label}` as I18nKey} /></dt>
                <dd className="text-right font-medium"><LocalizedFactValue fact={f} /></dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 space-y-2 text-sm">
            {entry.phone && (
              <a href={`tel:${entry.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 text-primary hover:underline">
                <Phone className="h-4 w-4" /> {entry.phone}
              </a>
            )}
            {entry.website && (
              <a href={entry.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary hover:underline">
                <Globe className="h-4 w-4" /> <T k="dir.website" />
              </a>
            )}
            {entry.hours && (
              <p className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" /> {entry.hours}
              </p>
            )}
            {entry.lat != null && entry.lon != null && (
              <>
                <Link href="/surf-map" className="flex items-center gap-2 text-primary hover:underline">
                  <MapPin className="h-4 w-4" /> <T k="dir.seeOnMap" />
                </Link>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${entry.lat},${entry.lon}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 text-primary hover:underline"
                >
                  <MapPin className="h-4 w-4" /> <T k="dir.directions" />
                </a>
              </>
            )}
            {entry.category === 'surf-spot' && (
              <Link href="/guide" className="flex items-center gap-2 text-primary hover:underline">
                <Waves className="h-4 w-4" /> <T k="dir.etiquette" />
              </Link>
            )}
            {entry.lowKey && (
              <p className="text-muted-foreground">
                <T k="dir.lowKey" />
              </p>
            )}
          </div>
        </aside>
      </div>

      {nearby.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold"><T k="dir.nearby" /></h2>
          <div className="mt-4 columns-2 gap-3 sm:gap-4 lg:columns-4">
            {nearby.map((e) => <DirectoryCard key={e.slug} entry={e} />)}
          </div>
        </section>
      )}
      </div>
    </main>
  );
}
