import type { Metadata } from 'next';
import { DirectoryExplorer } from '@/components/directory/DirectoryExplorer';
import { directoryEntries } from '@/lib/directory';

export const metadata: Metadata = {
  title: 'Surf Directory — Guadeloupe | SurfHub',
  description:
    'Beaches, surf spots, cafés, restaurants, shops, rentals and stays around Guadeloupe — every place with its story, searchable in seconds.',
};

export default function DirectoryPage() {
  const spots = directoryEntries.filter((e) => e.category === 'surf-spot').length;
  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-24">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">
        Guadeloupe first
      </p>
      <h1 className="mt-1 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">
        Places that pull you in.
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        {spots} beaches and breaks, and the cafés, restaurants, shops, rentals
        and stays around them — {directoryEntries.length} places, each with its
        story. Browse the images, or search and get a quick answer from our
        own directory.
      </p>
      <div className="mt-6">
        <DirectoryExplorer />
      </div>
    </main>
  );
}
