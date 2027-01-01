/**
 * Homepage surf-report snapshot — one door through the existing
 * Open-Meteo marine service (src/lib/marine) and the known-spots data.
 * A few well-known, non-low-key Guadeloupe spots only.
 *
 * ?extended=1 (Luis, 2026-12-30): each key spot also carries its
 * extended forecast — 7-day daily outlook + next-48h hourly wave
 * heights — from the same service's getExtended. The default
 * response shape is unchanged for the homepage cards. A spot whose
 * extended fetch fails still returns its current snapshot with
 * extended: null; one failure never blanks the other three.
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

/** Trim getExtended output to what the four-spot view renders. */
function shapeExtended(ext: Awaited<ReturnType<OpenMeteoMarineService['getExtended']>>) {
  const now = Date.now();
  // Hourly times are America/Guadeloupe local (no offset) — compare
  // against Guadeloupe wall-clock so "next 48h" starts at the
  // current local hour regardless of server timezone.
  const gwNow = new Date(
    new Date(now).toLocaleString('en-US', { timeZone: 'America/Guadeloupe' })
  );
  const hourly48 = ext.hourly
    .filter((h) => {
      const t = new Date(h.time);
      return t >= new Date(gwNow.getTime() - 3600_000) &&
        t <= new Date(gwNow.getTime() + 48 * 3600_000);
    })
    .map((h) => ({
      time: h.time,
      waveHeightM: h.waveHeight ?? null,
      swellHeightM: h.swellHeight ?? null,
      swellPeriodS: h.swellPeriod ?? null,
      rainChance: h.rainChance ?? null,
    }));
  return {
    daily: ext.daily.slice(0, 7).map((d) => ({
      date: d.date,
      waveHeightMaxM: d.waveHeightMax ?? null,
      waveHeightAvgM: d.waveHeightAvg ?? null,
      swellHeightM: d.swellHeight ?? null,
      swellPeriodS: d.swellPeriod ?? null,
      swellDirection: compass(d.swellDirection),
      windSpeedMaxKmh: d.windSpeedMaxKmh ?? null,
      windDirection: compass(d.windDirection),
      rainChanceMax: d.rainChanceMax ?? null,
      seaTemperatureC: d.seaTemperature ?? null,
      airTemperatureMaxC: d.airTemperatureMax ?? null,
    })),
    hourly48,
  };
}

export async function GET(request: Request) {
  const extended = new URL(request.url).searchParams.get('extended') === '1';
  const service = new OpenMeteoMarineService();
  const spots = KEY_SPOTS
    .map((name) => guadeloupeSurfSpots.find((s) => s.name === name && !s.lowKey))
    .filter((s): s is NonNullable<typeof s> => !!s);

  const reports = await Promise.all(
    spots.map(async (spot) => {
      const base = {
        name: spot.name,
        region: spot.location.region,
        difficulty: spot.difficulty,
      };
      const [current, ext] = await Promise.allSettled([
        service.getConditions(spot.location.lat, spot.location.lon, spot.name),
        extended
          ? service.getExtended(spot.location.lat, spot.location.lon)
          : Promise.resolve(null),
      ]);
      const snapshot =
        current.status === 'fulfilled'
          ? {
              waveHeightM: current.value.waves.significantHeight ?? null,
              swellHeightM: current.value.waves.primarySwellHeight ?? null,
              swellPeriodS: current.value.waves.primarySwellPeriod ?? null,
              swellDirection: compass(current.value.waves.primarySwellDirection),
              waterTempC: current.value.weather.temperature ?? null,
              rating: ratingLabel(
                current.value.waves.significantHeight,
                current.value.waves.primarySwellPeriod
              ),
              timestamp: current.value.timestamp,
            }
          : {
              waveHeightM: null, swellHeightM: null, swellPeriodS: null,
              swellDirection: null, waterTempC: null,
              rating: 'No data', timestamp: null,
            };
      if (!extended) return { ...base, ...snapshot };
      return {
        ...base,
        ...snapshot,
        extended:
          ext.status === 'fulfilled' && ext.value
            ? shapeExtended(ext.value)
            : null,
      };
    })
  );

  return NextResponse.json(
    { reports },
    { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' } }
  );
}
