/**
 * Swell forecast — single source: Open-Meteo Marine (free, no key).
 *
 * 2026-12 consolidation: Stormglass / WorldWeatherOnline / OpenWeather
 * paths and the three competing forecaster flows were removed. Numbers
 * come from Open-Meteo Marine + Geocoding; scoring/recommendation are
 * deterministic. The AI advice layer (Genkit/Gemini) only rewrites the
 * recommendation when GOOGLE_GENAI_API_KEY is present, and any failure
 * degrades gracefully to the deterministic text.
 */
import { z } from 'zod';
import { OpenMeteoMarineService } from '@/lib/marine/openmeteo-service';
import { guadeloupeSurfSpots } from '@/data/surf-spots-guadeloupe';

// Unified input schema (supports all forecasters)
const SmartForecastInputSchema = z.object({
  location: z.string().describe('Location for the swell forecast'),
  // Optional weather data (for compatibility with original)
  temperature: z.number().optional().describe('Current temperature in Celsius'),
  humidity: z.number().optional().describe('Humidity percentage'),
  windSpeed: z.number().optional().describe('Wind speed in m/s'),
  windDirection: z.number().optional().describe('Wind direction in degrees'),
  pressure: z.number().optional().describe('Atmospheric pressure in hPa'),
  visibility: z.number().optional().describe('Visibility in meters'),
  cloudiness: z.number().optional().describe('Cloudiness percentage'),
  weatherDescription: z.string().optional().describe('Weather description'),
  // Preference for forecaster type
  preferredForecastType: z.enum(['auto', 'basic', 'enhanced', 'marine']).optional().default('auto'),
});

// Unified output schema (superset of all forecasters)
const SmartForecastOutputSchema = z.object({
  location: z.string(),
  conditions: z.string().describe('Overall surf conditions assessment'),
  recommendation: z.string().describe('Friendly recommendation for surfers'),
  windConditions: z.string().describe('Wind conditions for surfing'),
  weatherSummary: z.string().describe('General weather summary'),
  surfabilityScore: z.number().min(1).max(10).describe('Surfability score from 1-10'),
  
  // Enhanced fields (optional)
  surfQuality: z.object({
    overallScore: z.number().min(1).max(10),
    rating: z.string(),
    breakdown: z.object({
      waveHeight: z.number(),
      wavePeriod: z.number(),
      wind: z.number(),
      swellDirection: z.number(),
    }),
    description: z.string(),
  }).optional().describe('Detailed surf quality analysis'),
  
  // Marine fields (optional)
  marineData: z.object({
    waveHeight: z.number().optional().describe('Significant wave height in meters'),
    primarySwellHeight: z.number().optional().describe('Primary swell height in meters'),
    primarySwellPeriod: z.number().optional().describe('Primary swell period in seconds'),
    primarySwellDirection: z.number().optional().describe('Primary swell direction in degrees'),
    secondarySwellHeight: z.number().optional().describe('Secondary swell height in meters'),
    secondarySwellPeriod: z.number().optional().describe('Secondary swell period in seconds'),
    secondarySwellDirection: z.number().optional().describe('Secondary swell direction in degrees'),
    windWaveHeight: z.number().optional().describe('Wind wave height in meters'),
    windWavePeriod: z.number().optional().describe('Wind wave period in seconds'), 
    windWaveDirection: z.number().optional().describe('Wind wave direction in degrees'),
    seaTemperature: z.number().optional().describe('Sea surface temperature in Celsius'),
    windSpeed: z.number().optional().describe('Wind speed in m/s'),
    windDirection: z.number().optional().describe('Wind direction in degrees'),
    // New oceanographic data
    currentHeight: z.number().optional().describe('Current tide height in meters'),
    nextHighTide: z.string().optional().describe('Time of next high tide'),
    nextLowTide: z.string().optional().describe('Time of next low tide'),
    oceanCurrentVelocity: z.number().optional().describe('Ocean current velocity in m/s'),
    oceanCurrentDirection: z.number().optional().describe('Ocean current direction in degrees'),
    dataSource: z.string().optional().describe('Source of marine data'),
  }).optional().describe('Real marine conditions'),
  
  // Spot information (optional)
  spotInfo: z.object({
    name: z.string(),
    type: z.string(),
    difficulty: z.string(),
    optimalConditions: z.string(),
  }).optional().describe('Information about the surf spot'),
  
  // Metadata
  forecastType: z.string().describe('Which forecaster was used'),
  dataQuality: z.string().describe('Quality level of the forecast data'),
  apiCostsUsed: z.boolean().describe('Whether paid APIs were used'),
});


export type SmartForecastInput = z.infer<typeof SmartForecastInputSchema>;
export type SmartForecastOutput = z.infer<typeof SmartForecastOutputSchema>;

/** Lowercase + strip accents/punctuation so "Havre", "moule", "alize" match. */
const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

async function geocode(location: string): Promise<{ lat: number; lon: number; name: string }> {
  // Known Guadeloupe spots first — exact coords, no geocoder guesswork.
  // Match full names inside the query AND partial queries inside spot
  // names/aliases ("Havre" → Petit Havre, "Moule" → Le Moule), which
  // previously fell through to the geocoder and errored or landed in
  // the wrong place (Luis hit this on staging, 2026-12-28).
  const q = normalize(location);
  const spot = guadeloupeSurfSpots.find((sp) =>
    [sp.name, ...(sp.aliases ?? [])].some((n) => {
      const name = normalize(n);
      return q.includes(name) || (q.length >= 3 && name.includes(q));
    })
  );
  if (spot) return { lat: spot.location.lat, lon: spot.location.lon, name: spot.name };

  // Open-Meteo geocoding; retry with progressively shorter queries
  // ("Le Moule Guadeloupe" -> "Le Moule").
  const words = location.split(/\s+/);
  for (let n = words.length; n >= 1; n--) {
    const query = words.slice(0, n).join(' ');
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`,
      { signal: AbortSignal.timeout(10000) }
    );
    const hit = res.ok ? (await res.json())?.results?.[0] : null;
    if (hit) return { lat: hit.latitude, lon: hit.longitude, name: hit.name };
  }
  throw new Error(`Couldn't find “${location}”.`);
}

const compass = (deg: number) =>
  ['N','NE','E','SE','S','SW','W','NW'][Math.round(deg / 45) % 8];

/** Deterministic 1-10 surfability from swell size/period + wind-sea ratio. */
function scoreConditions(swellHeight: number, swellPeriod: number, windWaveHeight: number) {
  let score = 5;
  if (swellHeight >= 0.8 && swellHeight <= 2.5) score += 2;
  else if (swellHeight > 2.5) score += 1;
  else if (swellHeight < 0.4) score -= 2;
  if (swellPeriod >= 10) score += 2;
  else if (swellPeriod >= 8) score += 1;
  else if (swellPeriod < 6) score -= 1;
  if (windWaveHeight > swellHeight * 0.6) score -= 2; // choppy wind-sea dominates
  return Math.max(1, Math.min(10, Math.round(score)));
}

async function aiAdvice(prompt: string): Promise<string | null> {
  if (!process.env.GOOGLE_GENAI_API_KEY) return null;
  try {
    const { ai } = await import('../genkit');
    const { text } = await ai.generate(prompt);
    return text?.trim() || null;
  } catch (e) {
    console.warn('AI advice unavailable, using deterministic text', e);
    return null;
  }
}

export async function smartSwellForecastFlow(
  input: SmartForecastInput
): Promise<SmartForecastOutput> {
  const place = await geocode(input.location);
  const conditions = await new OpenMeteoMarineService().getConditions(
    place.lat, place.lon, place.name
  );
  const w = conditions.waves;
  const score = scoreConditions(w.primarySwellHeight, w.primarySwellPeriod, w.windWaveHeight);
  const rating = score >= 8 ? 'Excellent' : score >= 6 ? 'Good' : score >= 4 ? 'Fair' : 'Poor';

  const summary =
    `${place.name}: ${w.significantHeight.toFixed(1)}m waves, ` +
    `${w.primarySwellHeight.toFixed(1)}m ${compass(w.primarySwellDirection)} swell ` +
    `at ${w.primarySwellPeriod.toFixed(0)}s, sea ${conditions.weather.temperature.toFixed(0)}°C.`;
  const deterministic =
    score >= 6
      ? 'Worth paddling out — organized swell with manageable wind-sea.'
      : score >= 4
        ? 'Surfable, but keep expectations modest; check the tide window.'
        : 'Weak or messy today — better for a swim, a paddle, or tomorrow.';

  const advice = await aiAdvice(
    `You are a friendly local surf guide. In 2 sentences, advise a surfer on: ${summary} Surfability ${score}/10 (${rating}).`
  );

  return {
    location: place.name,
    conditions: summary,
    recommendation: advice ?? deterministic,
    windConditions: `Wind-sea ${w.windWaveHeight.toFixed(1)}m from ${compass(w.windWaveDirection)}.`,
    weatherSummary: conditions.weather.description,
    surfabilityScore: score,
    surfQuality: {
      overallScore: score,
      rating,
      breakdown: {
        waveHeight: w.significantHeight,
        wavePeriod: w.primarySwellPeriod,
        wind: w.windWaveHeight,
        swellDirection: w.primarySwellDirection,
      },
      description: deterministic,
    },
    marineData: {
      waveHeight: w.significantHeight,
      primarySwellHeight: w.primarySwellHeight,
      primarySwellPeriod: w.primarySwellPeriod,
      primarySwellDirection: w.primarySwellDirection,
      secondarySwellHeight: w.secondarySwellHeight,
      secondarySwellPeriod: w.secondarySwellPeriod,
      secondarySwellDirection: w.secondarySwellDirection,
      windWaveHeight: w.windWaveHeight,
      windWavePeriod: w.windWavePeriod,
      windWaveDirection: w.windWaveDirection,
      seaTemperature: conditions.weather.temperature,
      currentHeight: conditions.tides?.currentHeight,
      nextHighTide: conditions.tides?.nextHigh?.time,
      nextLowTide: conditions.tides?.nextLow?.time,
      oceanCurrentVelocity: conditions.oceanCurrent?.velocity,
      oceanCurrentDirection: conditions.oceanCurrent?.direction,
      dataSource: 'openmeteo',
    },
    forecastType: advice ? 'openmeteo+ai-advice' : 'openmeteo',
    dataQuality: 'Open-Meteo Marine (free, no key)',
    apiCostsUsed: false,
  };
}
