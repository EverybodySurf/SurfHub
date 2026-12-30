/**
 * Open-Meteo Marine Data Service
 *
 * Global coverage, professional-grade wave data. Free and no API key required.
 */

import type { MarineConditions, MarineDataSource } from './types';

export class OpenMeteoMarineService implements MarineDataSource {
  readonly name = 'openmeteo';

  async getConditions(lat: number, lon: number, locationName: string): Promise<MarineConditions> {
    // Tide (NOAA) and marine (Open-Meteo) fetches are independent — run
    // them in parallel. Tide is best-effort with a hard deadline (see
    // getTideData), so a slow NOAA response can no longer hang the whole
    // forecast (Luis, 2026-12-29).
    const tidePromise = this.getTideData(lat, lon);

    const params = [
      'wave_height', 'wave_direction', 'wave_period',
      'wind_wave_height', 'wind_wave_direction', 'wind_wave_period',
      'swell_wave_height', 'swell_wave_direction', 'swell_wave_period',
      'secondary_swell_wave_height', 'secondary_swell_wave_period', 'secondary_swell_wave_direction',
      'sea_surface_temperature',
      'ocean_current_velocity', 'ocean_current_direction',
    ].join(',');

    const apiUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&current=${params}&timezone=auto`;
    const [response, tideData] = await Promise.all([
      fetch(apiUrl, { signal: AbortSignal.timeout(10000) }),
      tidePromise,
    ]);

    if (!response.ok) {
      throw new Error(`Open-Meteo API error: ${response.status}`);
    }

    const data = await response.json();
    const current = data.current;

    if (!current) {
      throw new Error('No current data from Open-Meteo');
    }

    const waveHeight = current.wave_height ?? 1.0;
    const waveDirection = current.wave_direction ?? 225;
    const wavePeriod = current.wave_period ?? 8;

    const swellHeight = current.swell_wave_height ?? waveHeight * 0.7;
    const swellDirection = current.swell_wave_direction ?? waveDirection;
    const swellPeriod = current.swell_wave_period ?? wavePeriod;

    const secondarySwellHeight = current.secondary_swell_wave_height ?? 0;
    const secondarySwellPeriod = current.secondary_swell_wave_period ?? 0;
    const secondarySwellDirection = current.secondary_swell_wave_direction ?? 0;

    const seaTemperature = current.sea_surface_temperature ?? 20;
    const oceanCurrentVelocity = current.ocean_current_velocity ?? 0;
    const oceanCurrentDirection = current.ocean_current_direction ?? 0;

    return {
      location: { name: locationName, lat, lon },
      waves: {
        significantHeight: waveHeight,
        primarySwellHeight: swellHeight,
        primarySwellPeriod: swellPeriod,
        primarySwellDirection: swellDirection,
        secondarySwellHeight: secondarySwellHeight > 0 ? secondarySwellHeight : undefined,
        secondarySwellPeriod: secondarySwellPeriod > 0 ? secondarySwellPeriod : undefined,
        secondarySwellDirection: secondarySwellDirection > 0 ? secondarySwellDirection : undefined,
        windWaveHeight: current.wind_wave_height ?? waveHeight * 0.3,
        windWavePeriod: current.wind_wave_period ?? 4,
        windWaveDirection: current.wind_wave_direction ?? waveDirection,
      },
      wind: { speed: 5, direction: 270 },
      weather: {
        temperature: seaTemperature,
        pressure: 1013,
        humidity: 70,
        visibility: 10000,
        description: 'Marine conditions from Open-Meteo',
      },
      tides: tideData,
      oceanCurrent: oceanCurrentVelocity > 0
        ? { velocity: oceanCurrentVelocity, direction: oceanCurrentDirection }
        : undefined,
      dataSource: 'openmeteo',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Fetch tide data from NOAA (available globally near coastlines).
   * Best-effort: one shared 3.5s deadline covers both NOAA calls; on
   * timeout/error we degrade gracefully to no tide data.
   */
  private async getTideData(
    lat: number, lon: number
  ): Promise<MarineConditions['tides']> {
    const signal = AbortSignal.timeout(3500);
    try {
      const stationResponse = await fetch(
        `https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=tidepredictions&units=metric&lat=${lat}&lon=${lon}&radius=50`,
        { signal }
      );
      if (!stationResponse.ok) return undefined;

      const stationData = await stationResponse.json();
      if (!stationData.stations?.length) return undefined;

      const station = stationData.stations[0];
      const tideResponse = await fetch(
        `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=today&station=${station.id}&product=predictions&datum=MLLW&time_zone=gmt&units=metric&format=json&interval=hilo`,
        { signal }
      );
      if (!tideResponse.ok) return undefined;

      const tideData = await tideResponse.json();
      if (!tideData.predictions?.length) return undefined;

      const now = new Date();
      const currentPrediction = tideData.predictions
        .filter((p: any) => new Date(p.t) <= now)
        .pop() || tideData.predictions[0];
      const currentHeight = parseFloat(currentPrediction?.v || '0');

      const extremes = tideData.predictions.filter((p: any) => p.type === 'H' || p.type === 'L');
      const nextHigh = extremes.find((p: any) => p.type === 'H' && new Date(p.t) > now);
      const nextLow = extremes.find((p: any) => p.type === 'L' && new Date(p.t) > now);

      return {
        currentHeight,
        nextHigh: nextHigh ? { time: nextHigh.t, height: parseFloat(nextHigh.v) } : undefined,
        nextLow: nextLow ? { time: nextLow.t, height: parseFloat(nextLow.v) } : undefined,
      };
    } catch {
      return undefined;
    }
  }

  /**
   * Extended forecast (Luis, 2026-12-30: extended tab was just the
   * regular report again). Real Open-Meteo data only: marine hourly
   * (waves/swell/wind-sea/sea temp, 7 days) + weather hourly (real
   * 10m wind speed/gusts/direction, air temp, rain chance).
   */
  async getExtended(lat: number, lon: number) {
    const marineParams = [
      'wave_height', 'wave_direction', 'wave_period',
      'swell_wave_height', 'swell_wave_direction', 'swell_wave_period',
      'wind_wave_height', 'sea_surface_temperature',
    ].join(',');
    const [marineRes, weatherRes] = await Promise.all([
      fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&hourly=${marineParams}&forecast_days=7&timezone=America%2FGuadeloupe`,
        { signal: AbortSignal.timeout(10000) }),
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m,temperature_2m,precipitation_probability&forecast_days=7&timezone=America%2FGuadeloupe`,
        { signal: AbortSignal.timeout(10000) }).catch(() => null),
    ]);
    if (!marineRes.ok) throw new Error(`Open-Meteo marine error: ${marineRes.status}`);
    const marine = (await marineRes.json()).hourly;
    const weather = weatherRes?.ok ? (await weatherRes.json()).hourly : null;
    const at = (arr: any, i: number) =>
      Array.isArray(arr) && typeof arr[i] === 'number' ? arr[i] : undefined;

    const hourly = (marine.time as string[]).map((time, i) => ({
      time,
      waveHeight: at(marine.wave_height, i),
      wavePeriod: at(marine.wave_period, i),
      waveDirection: at(marine.wave_direction, i),
      swellHeight: at(marine.swell_wave_height, i),
      swellPeriod: at(marine.swell_wave_period, i),
      swellDirection: at(marine.swell_wave_direction, i),
      windWaveHeight: at(marine.wind_wave_height, i),
      seaTemperature: at(marine.sea_surface_temperature, i),
      windSpeedKmh: weather ? at(weather.wind_speed_10m, i) : undefined,
      windGustsKmh: weather ? at(weather.wind_gusts_10m, i) : undefined,
      windDirection: weather ? at(weather.wind_direction_10m, i) : undefined,
      airTemperature: weather ? at(weather.temperature_2m, i) : undefined,
      rainChance: weather ? at(weather.precipitation_probability, i) : undefined,
    }));

    // Daily rollup from daylight hours (06:00-18:00 local).
    const byDay = new Map<string, typeof hourly>();
    for (const h of hourly) {
      const day = h.time.slice(0, 10);
      if (!byDay.has(day)) byDay.set(day, []);
      byDay.get(day)!.push(h);
    }
    const avg = (vals: (number | undefined)[]) => {
      const v = vals.filter((x): x is number => typeof x === 'number');
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined;
    };
    const max = (vals: (number | undefined)[]) => {
      const v = vals.filter((x): x is number => typeof x === 'number');
      return v.length ? Math.max(...v) : undefined;
    };
    const daily = [...byDay.entries()].map(([date, hours]) => {
      const day = hours.filter((h) => {
        const hh = Number(h.time.slice(11, 13));
        return hh >= 6 && hh <= 18;
      });
      const use = day.length ? day : hours;
      const midday = use[Math.floor(use.length / 2)];
      return {
        date,
        waveHeightMax: max(use.map((h) => h.waveHeight)),
        waveHeightAvg: avg(use.map((h) => h.waveHeight)),
        swellHeight: midday?.swellHeight,
        swellPeriod: midday?.swellPeriod,
        swellDirection: midday?.swellDirection,
        windSpeedMaxKmh: max(use.map((h) => h.windSpeedKmh)),
        windDirection: midday?.windDirection,
        seaTemperature: avg(use.map((h) => h.seaTemperature)),
        airTemperatureMax: max(use.map((h) => h.airTemperature)),
        rainChanceMax: max(use.map((h) => h.rainChance)),
      };
    });
    return { hourly, daily };
  }
}
