'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { MapPin, Phone, Globe, Clock } from 'lucide-react';
import {
  guadeloupeAmenities,
  amenityIcons,
  amenityColors,
  amenityTypeLabels,
  type Amenity,
} from '@/data/amenities-guadeloupe';
import { guadeloupeSurfSpots } from '@/data/surf-spots-guadeloupe';

const spotName = new Map(guadeloupeSurfSpots.map((s) => [s.id, s.name]));
const types = Array.from(new Set(guadeloupeAmenities.map((a) => a.type)));

export default function DirectoryPage() {
  const [type, setType] = useState<string>('all');
  const [spot, setSpot] = useState<string>('all');
  const [query, setQuery] = useState('');

  const spotsWithAmenities = useMemo(
    () => guadeloupeSurfSpots.filter((s) => guadeloupeAmenities.some((a) => a.spotId === s.id)),
    []
  );

  const filtered = useMemo(
    () =>
      guadeloupeAmenities.filter(
        (a) =>
          (type === 'all' || a.type === type) &&
          (spot === 'all' || a.spotId === spot) &&
          (query === '' ||
            `${a.name} ${a.address ?? ''} ${spotName.get(a.spotId) ?? ''}`
              .toLowerCase()
              .includes(query.toLowerCase()))
      ),
    [type, spot, query]
  );

  const grouped = useMemo(() => {
    const bySpot = new Map<string, Amenity[]>();
    for (const a of filtered) {
      const list = bySpot.get(a.spotId) ?? [];
      list.push(a);
      bySpot.set(a.spotId, list);
    }
    return Array.from(bySpot.entries()).sort((a, b) =>
      (spotName.get(a[0]) ?? '').localeCompare(spotName.get(b[0]) ?? '')
    );
  }, [filtered]);

  const chip = (active: boolean) =>
    `rounded-full px-3 py-1 text-sm font-medium transition ${
      active ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/70'
    }`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Surf Directory — Guadeloupe</h1>
      <p className="mt-2 text-muted-foreground">
        The cafés, restaurants, shops, rentals and stays around the spots — the
        economy that makes a surf trip magical. {guadeloupeAmenities.length} places
        near {spotsWithAmenities.length} spots.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button className={chip(type === 'all')} onClick={() => setType('all')}>All</button>
        {types.map((t) => (
          <button key={t} className={chip(type === t)} onClick={() => setType(t)}>
            {amenityIcons[t]} {amenityTypeLabels[t]}
          </button>
        ))}
        <select
          value={spot}
          onChange={(e) => setSpot(e.target.value)}
          className="rounded-full bg-muted px-3 py-1 text-sm"
          aria-label="Filter by surf spot"
        >
          <option value="all">All spots</option>
          {spotsWithAmenities.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search places…"
          className="rounded-full bg-muted px-3 py-1 text-sm outline-none"
        />
      </div>

      {grouped.length === 0 && (
        <p className="mt-10 text-muted-foreground">No places match — try clearing a filter.</p>
      )}

      {grouped.map(([spotId, amenities]) => (
        <section key={spotId} className="mt-10">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <MapPin className="h-5 w-5" />
            {spotName.get(spotId) ?? spotId}
            <Link href="/surf-map" className="text-sm font-normal text-primary hover:underline">
              view on map →
            </Link>
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {amenities.map((a) => (
              <article key={a.id} className="rounded-xl border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{a.name}</h3>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${amenityColors[a.type]}`}>
                    {amenityIcons[a.type]} {amenityTypeLabels[a.type]}
                  </span>
                </div>
                {a.address && <p className="mt-1 text-sm text-muted-foreground">{a.address}</p>}
                {a.distanceFromSpot && (
                  <p className="mt-1 text-sm text-muted-foreground">{a.distanceFromSpot} from the spot</p>
                )}
                {a.notes && <p className="mt-2 text-sm">{a.notes}</p>}
                <div className="mt-3 flex flex-wrap gap-3 text-sm">
                  {a.phone && (
                    <a href={`tel:${a.phone.replace(/\s/g, '')}`} className="flex items-center gap-1 text-primary hover:underline">
                      <Phone className="h-4 w-4" /> {a.phone}
                    </a>
                  )}
                  {a.website && (
                    <a href={a.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                      <Globe className="h-4 w-4" /> Website
                    </a>
                  )}
                  {a.hours && (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-4 w-4" /> {a.hours}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
