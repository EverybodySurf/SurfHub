import type { Metadata } from 'next';
import { DirectoryExplorer } from '@/components/directory/DirectoryExplorer';
import { directoryEntries } from '@/lib/directory';
import { T } from '@/lib/i18n';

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
        <T k="dir.pageEyebrow" />
      </p>
      <h1 className="mt-1 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">
        <T k="dir.pageTitle" />
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        <T k="dir.pageIntro" vars={{ spots, total: directoryEntries.length }} />
      </p>
      <div className="mt-6">
        <DirectoryExplorer />
      </div>
    </main>
  );
}
