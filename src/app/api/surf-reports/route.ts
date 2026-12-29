/**
 * Homepage surf-report snapshot — one door through the existing
 * Open-Meteo marine service (src/lib/marine) and the known-spots data.
 * A few well-known, non-low-key Guadeloupe spots only.
 */
import { NextResponse } from 'next/server';
import { OpenMeteoMarineService } from '@/lib/marine';
import { guadeloupeSurfSpots } from '@/data/surf-spots-guadeloupe';

export const revalidate = 1800; // conditions snapshot, 30 min

const KEY_SPOTS = ['Le Moule', 'Petit Havre', 'Anse Bertrand', 'Le Helleux'];

function ratingLabel(heightM: number | undefined, periodS: number | undefined): string {
  if (heightM == null) return 'No data';
  if (heightM < 0.3) return 'Flat';
  if (heightM < 0.7) return 'Small & fun';
  if (heightM < 1.2) return (periodS ?? 0) >= 9 ? 'Fun, lined up' : 'Fun size';
  if (heightM < 1.8) return 'Solid';
  return 'Pumping — experts';
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const compass = (deg: number | undefined) =>
  deg == null ? null : COMPASS[Math.round(deg / 45) % 8];

export async function GET() {
  const service = new OpenMeteoMarineService();
  const spots = KEY_SPOTS
    .map((name) => guadeloupeSurfSpots.find((s) => s.name === name && !s.lowKey))
    .filter((s): s is NonNullable<typeof s> => !!s);

  const reports = await Promise.all(
    spots.map(async (spot) => {
      try {
        const c = await service.getConditions(
          spot.location.lat, spot.location.lon, spot.name
        );
        return {
          name: spot.name,
          region: spot.location.region,
          difficulty: spot.difficulty,
          waveHeightM: c.waves.significantHeight ?? null,
          swellHeightM: c.waves.primarySwellHeight ?? null,
          swellPeriodS: c.waves.primarySwellPeriod ?? null,
          swellDirection: compass(c.waves.primarySwellDirection),
          waterTempC: c.weather.temperature ?? null,
          rating: ratingLabel(c.waves.significantHeight, c.waves.primarySwellPeriod),
          timestamp: c.timestamp,
        };
      } catch {
        return {
          name: spot.name, region: spot.location.region,
          difficulty: spot.difficulty, waveHeightM: null,
          swellHeightM: null, swellPeriodS: null, swellDirection: null,
          waterTempC: null, rating: 'No data', timestamp: null,
        };
      }
    })
  );

  return NextResponse.json(
    { reports },
    { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' } }
  );
}
