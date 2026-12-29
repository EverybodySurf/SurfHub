import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, MapPin, Phone, Globe, Clock, Waves } from 'lucide-react';
import {
  categoryGradient, directoryEntries, getDirectoryEntry, nearbyEntries,
} from '@/lib/directory';
import { DirectoryCard } from '@/components/directory/DirectoryCard';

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

  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-24">
      <Link href="/directory" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" /> Directory
      </Link>

      <div className="relative mt-4 aspect-[16/9] overflow-hidden rounded-3xl shadow-lg sm:aspect-[21/9]">
        {entry.image ? (
          <Image
            src={entry.image}
            alt={`${entry.name}, Guadeloupe`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
        ) : (
          <div className={`h-full w-full bg-gradient-to-br ${categoryGradient(entry.category)}`} />
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 pt-16 text-white sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/85">{entry.categoryLabel}</p>
          <h1 className="mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">{entry.name}</h1>
          <p className="mt-1 flex items-center gap-1 text-sm text-white/90">
            <MapPin className="h-4 w-4" /> {entry.address ?? entry.area}
          </p>
        </div>
      </div>
      {entry.imageNote && (
        <p className="mt-2 text-xs text-muted-foreground">{entry.imageNote}</p>
      )}
      {!entry.image && (
        <p className="mt-2 text-xs text-muted-foreground">
          Photo coming soon — we would rather show a placeholder than someone else&apos;s picture.
        </p>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_280px]">
        <section>
          <h2 className="text-xl font-bold">The story</h2>
          <p className="mt-2 text-lg leading-relaxed text-muted-foreground">{entry.story}</p>
          {entry.detail && entry.detail !== entry.story && (
            <p className="mt-4 leading-relaxed">{entry.detail}</p>
          )}
          <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">
            Story: SurfHub editorial, from local directory data
          </p>
        </section>

        <aside className="h-fit rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="font-bold">Good to know</h2>
          <dl className="mt-3 space-y-2 text-sm">
            {entry.facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{f.label}</dt>
                <dd className="text-right font-medium">{f.value}</dd>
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
                <Globe className="h-4 w-4" /> Website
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
                  <MapPin className="h-4 w-4" /> See it on the SurfHub map
                </Link>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${entry.lat},${entry.lon}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 text-primary hover:underline"
                >
                  <MapPin className="h-4 w-4" /> Directions
                </a>
              </>
            )}
            {entry.category === 'surf-spot' && (
              <Link href="/guide" className="flex items-center gap-2 text-primary hover:underline">
                <Waves className="h-4 w-4" /> Lineup etiquette — the Social Surf Guide
              </Link>
            )}
            {entry.lowKey && (
              <p className="text-muted-foreground">
                Low-key spot — no pin here on purpose. Ask locally, tread lightly.
              </p>
            )}
          </div>
        </aside>
      </div>

      {nearby.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold">Nearby in the directory</h2>
          <div className="mt-4 columns-2 gap-3 sm:gap-4 lg:columns-4">
            {nearby.map((e) => <DirectoryCard key={e.slug} entry={e} />)}
          </div>
        </section>
      )}
    </main>
  );
}
