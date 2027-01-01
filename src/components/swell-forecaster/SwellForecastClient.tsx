'use client';

/**
 * Surf report results (redesigned Luis, 2026-12-30: scattered, hard
 * to comprehend). Hierarchy: hero summary (spot, score, verdict) →
 * highlights row (the numbers that decide a session) → grouped
 * details. No fake wind: wind-sea height only, as the marine source
 * has no wind speed.
 */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Wind, Waves, Thermometer, MapPin, Loader2, Clock, Compass, Gauge } from 'lucide-react';
import { fetchSwellForecastAction } from '@/app/swell-forecaster/actions';
import { resolveSpot } from '@/lib/spot-match';
import { matchGlobalSpot, globalSurfSpots } from '@/lib/global-spots';
import { useLanguage, localeFor } from '@/lib/i18n';
import { formatUpdatedAt } from '@/lib/report-date';
import { VoiceSearchButton } from '@/components/search/VoiceSearchButton';
import { ReportStatus, type ReportStatusState } from '@/components/search/ReportStatus';
import { parseReportSpot } from '@/components/home/HomeSurfReports';
import { directoryEntries, normalize } from '@/lib/directory';

interface ForecastData {
  location: string;
  conditions: string;
  recommendation: string;
  surfabilityScore: number;
  windConditions: string;
  weatherSummary: string;
  forecastType?: string;
  dataQuality?: string;
  marineData?: {
    waveHeight?: number;
    primarySwellHeight?: number;
    primarySwellPeriod?: number;
    primarySwellDirection?: number;
    windSpeed?: number;
    windDirection?: number;
    windWaveHeight?: number;
    secondarySwellHeight?: number;
    seaTemperature?: number;
    currentHeight?: number;
    nextHighTide?: string;
    nextLowTide?: string;
    dataSource?: string;
  };
  surfQuality?: {
    rating: string;
    overallScore: number;
    description: string;
  };
  spotInfo?: { name?: string; type: string; difficulty: string; optimalConditions: string };
  extended?: {
    daily: { date: string; waveHeightMax?: number; waveHeightAvg?: number; swellHeight?: number; swellPeriod?: number; swellDirection?: number; windSpeedMaxKmh?: number; windDirection?: number; seaTemperature?: number; airTemperatureMax?: number; rainChanceMax?: number }[];
    hourly: { time: string; waveHeight?: number; swellHeight?: number; swellPeriod?: number; swellDirection?: number; windSpeedKmh?: number; windGustsKmh?: number; windDirection?: number; seaTemperature?: number; rainChance?: number }[];
  };
  resolvedSpot?: {
    name: string; region?: string; lat: number; lon: number;
    query: string; corrected: boolean; suggestions?: string[];
  };
}

interface Props {
  activeTab?: string;
  sharedForecast?: any;
  sharedLocation?: string;
  onForecastChange?: (forecast: any, location: string) => void;
}

const compass = (deg?: number) => {
  if (typeof deg !== 'number' || Number.isNaN(deg)) return '';
  return ['N','NE','E','SE','S','SW','W','NW'][Math.round(((deg % 360) / 45)) % 8];
};
const num = (v?: number, d = 1) => (typeof v === 'number' && Number.isFinite(v) ? v.toFixed(d) : '—');
const firstSentence = (s?: string) => {
  const t = (s || '').trim();
  const i = t.indexOf('. ');
  return i > 0 ? t.slice(0, i + 1) : t;
};
const tideTime = (s?: string) => {
  if (!s) return '';
  const d = new Date(s.replace(' ', 'T') + (s.includes('Z') ? '' : 'Z'));
  return Number.isNaN(d.getTime()) ? s : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'America/Guadeloupe' });
};

export default function SwellForecastClient({ activeTab, sharedForecast, sharedLocation, onForecastChange }: Props) {
  const [location, setLocation] = useState(sharedLocation || '');
  const [forecast, setForecast] = useState<ForecastData | null>(sharedForecast || null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingSpot, setLoadingSpot] = useState('');
  // Kept as a Date so the hero "Updated" line can show date + time
  // and reformat live on language switch (Luis, 2026-12-31).
  const [searchAt, setSearchAt] = useState<Date | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<{ query: string; names: string[] } | null>(null);
  const { t, lang } = useLanguage();
  const [voiceStatus, setVoiceStatus] = useState<ReportStatusState | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);
  // Remount mic after each search so round 2+ starts from a pristine
  // component (iOS Safari voice, Luis 2026-12-30).
  const [voiceRound, setVoiceRound] = useState(0);
  const spotNames = useMemo(() => [
    ...directoryEntries.filter((e) => e.category === 'surf-spot' && !e.lowKey).map((e) => e.name),
    ...globalSurfSpots.map((s) => s.name),
  ], []);
  const liveSuggestions = useMemo(() => {
    const q = normalize(parseReportSpot(location));
    if (q.length < 2) return [];
    return spotNames.filter((n) => normalize(n).includes(q))
      .sort((a, b) => Number(normalize(b).startsWith(q)) - Number(normalize(a).startsWith(q))).slice(0, 6);
  }, [location, spotNames]);

  useEffect(() => {
    setForecast(sharedForecast || null);
    setLocation(sharedLocation || '');
  }, [sharedForecast, sharedLocation]);

  const runSearch = useCallback(async (searchLocation: string, force = false) => {
    if (!searchLocation.trim()) return;
    if (!force && !matchGlobalSpot(searchLocation)) {
      const resolution = resolveSpot(searchLocation);
      if (!resolution.match && resolution.suggestions.length > 0) {
        setSuggestions({ query: searchLocation, names: resolution.suggestions.map((s) => s.spot.name) });
        setSearchError(null);
        setVoiceStatus(null);
        return;
      }
    }
    setSuggestions(null);
    setSuggestOpen(false);
    setVoiceStatus({ phase: 'loading', spot: parseReportSpot(searchLocation) || searchLocation.trim() });
    setIsLoading(true);
    setLoadingSpot(searchLocation.trim());
    setSearchError(null);
    try {
      const result = await fetchSwellForecastAction({ location: searchLocation, preferredForecastType: 'auto' });
      if (result.error) {
        setSearchError(result.error);
      } else if (result.data) {
        setSearchAt(new Date());
        setForecast(result.data as ForecastData);
        try { localStorage.setItem('surfhub-last-forecast', JSON.stringify({ at: new Date().toISOString(), location: searchLocation, data: result.data })); } catch {}
        onForecastChange?.(result.data, searchLocation);
      }
    } catch {
      // Offline: fall back to the last-known forecast with its timestamp.
      try {
        const raw = localStorage.getItem('surfhub-last-forecast');
        if (raw) {
          const saved = JSON.parse(raw);
          setForecast(saved.data as ForecastData);
          setSearchAt(new Date(saved.at));
          setSearchError(null);
          return;
        }
      } catch {}
      setSearchError('Something went wrong fetching the forecast. Try again in a moment.');
    } finally {
      setIsLoading(false);
      setVoiceStatus(null);
      setVoiceRound((r) => r + 1);
    }
  }, [onForecastChange]);

  const autoSearchedSpotRef = useRef<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const spot = params.get('spot') || params.get('q') || params.get('location');
    if (!spot || autoSearchedSpotRef.current === spot) return;
    autoSearchedSpotRef.current = spot;
    setLocation(spot);
    void runSearch(spot);
  }, [runSearch]);

  const suggestionChips = suggestions && (
    <div className="mt-3 space-y-2">
      <p className="text-sm text-card-foreground">{t('reports.didYouMean')}</p>
      <div className="flex flex-wrap gap-2">
        {suggestions.names.map((name) => (
          <button key={name} type="button"
            onClick={() => { setLocation(name); void runSearch(name, true); }}
            className="rounded-full border border-teal-400/50 bg-teal-400/10 px-3 py-1.5 text-sm font-medium text-card-foreground hover:bg-teal-400/25 transition-colors">
            {name}
          </button>
        ))}
      </div>
    </div>
  );

  const searchForm = (
    <div className="relative">
    <form onSubmit={(e) => { e.preventDefault(); void runSearch(parseReportSpot(location) || location); }} className="flex gap-2">
      <div className="relative flex-1">
        <Input type="text" placeholder={t('reports.placeholder')} value={location}
          onChange={(e) => { setLocation(e.target.value); setSuggestOpen(true); }}
          onFocus={() => setSuggestOpen(true)}
          onBlur={() => setTimeout(() => setSuggestOpen(false), 150)}
          className="w-full bg-muted/60 border-0 rounded-xl pr-10 focus:ring-2 focus:ring-teal-400/50" disabled={isLoading} />
        <span className="absolute right-1.5 top-1/2 -translate-y-1/2">
          <VoiceSearchButton key={voiceRound}
            onTranscript={(text) => { setLocation(text); setSuggestOpen(false); }}
            onFinalTranscript={(text) => { setLocation(text); setSuggestOpen(false); setVoiceStatus({ phase: 'heard', query: text }); void runSearch(parseReportSpot(text) || text); }}
            onListeningChange={(l) => setVoiceStatus((prev) => l ? { phase: 'listening' } : prev?.phase === 'listening' ? null : prev)}
            onError={setVoiceError}
          />
        </span>
      </div>
      <Button type="submit" disabled={isLoading} className="bg-gradient-to-r from-pink-400 to-purple-500 text-white hover:from-pink-500 hover:to-purple-600">
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
        <span className="ml-2">{t('reports.go')}</span>
      </Button>
    </form>
    {suggestOpen && liveSuggestions.length > 0 && (
      <ul className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-border bg-popover py-1.5 text-popover-foreground shadow-xl">
        {liveSuggestions.map((name) => (
          <li key={name}>
            <button type="button" onMouseDown={(e) => e.preventDefault()}
              onClick={() => { setLocation(name); void runSearch(name, true); }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm transition-colors hover:bg-muted">
              <Waves className="h-4 w-4 shrink-0 text-teal-500" /> {name}
            </button>
          </li>
        ))}
      </ul>
    )}
    <ReportStatus status={voiceStatus} />
    {voiceError && <p className="mt-2 text-sm text-red-500">{voiceError}</p>}
    </div>
  );

  const resolved = forecast?.resolvedSpot;
  const spotName = resolved?.name ?? forecast?.location;
  const rating = forecast?.surfQuality?.rating ??
    (forecast ? (forecast.surfabilityScore >= 8 ? 'Excellent' : forecast.surfabilityScore >= 6 ? 'Good' : forecast.surfabilityScore >= 4 ? 'Fair' : 'Poor') : '');
  const m = forecast?.marineData;

  const highlights = forecast ? [
    { icon: Waves, label: t('reports.waveHeight'), value: `${num(m?.waveHeight)} m` },
    { icon: Compass, label: t('reports.swellLabel'), value: `${num(m?.primarySwellHeight)} m @ ${num(m?.primarySwellPeriod, 0)}s ${compass(m?.primarySwellDirection)}`.trim() },
    { icon: Wind, label: t('reports.windSea'), value: typeof m?.windSpeed === 'number' ? `${num(m.windSpeed)} m/s` : `${num(m?.windWaveHeight)} m` },
    { icon: Thermometer, label: t('reports.waterTemp'), value: `${num(m?.seaTemperature, 0)}°C` },
    { icon: Clock, label: t('reports.tide'), value: typeof m?.currentHeight === 'number' ? `${num(m.currentHeight)} m` : '—',
      sub: [m?.nextHighTide ? t('reports.nextHigh', { time: tideTime(m.nextHighTide) }) : '', m?.nextLowTide ? t('reports.nextLow', { time: tideTime(m.nextLowTide) }) : ''].filter(Boolean).join(' · ') },
  ] : [];

  // Extended tab leads with the next-48h graph (Luis, 2026-12-30:
  // "the next 48 hours actually tells it in a second... then you can
  // go deeper"). Rows shared by the lead graph and the hourly table.
  const isExtended = activeTab === 'forecast';
  const extendedRows = (() => {
    if (!forecast?.extended?.hourly) return [];
    const nowKey = new Date().toLocaleString('sv-SE', { timeZone: 'America/Guadeloupe' }).slice(0, 13);
    return forecast.extended.hourly
      .filter((h) => h.time.slice(0, 13) >= nowKey)
      .filter((_, i) => i % 3 === 0).slice(0, 16);
  })();
  const extendedPeak = Math.max(0.5, ...extendedRows.map((h) => h.waveHeight ?? 0));
  const peakRow = extendedRows.reduce<(typeof extendedRows)[number] | null>(
    (best, h) => ((h.waveHeight ?? 0) > (best?.waveHeight ?? -1) ? h : best), null);

  // Extended tab leads with the 7-day picture (Luis, 2026-12-31):
  // Current = turquoise hero + 48h graph; Extended = indigo/purple
  // intro + multi-day bars, peak day in amber.
  const dailyRows = (forecast?.extended?.daily ?? []).slice(0, 7);
  const dailyPeak = Math.max(0.5, ...dailyRows.map((d) => d.waveHeightMax ?? 0));
  const peakDay = dailyRows.reduce<(typeof dailyRows)[number] | null>(
    (best, d) => ((d.waveHeightMax ?? 0) > (best?.waveHeightMax ?? -1) ? d : best), null);
  const dayLabel = (date: string, i: number) => i === 0 ? t('reports.today')
    : i === 1 ? t('reports.tomorrow')
    : new Date(date + 'T12:00:00Z').toLocaleDateString(localeFor(lang), { weekday: 'short', timeZone: 'America/Guadeloupe' });
  const dayDate = (date: string) => new Date(date + 'T12:00:00Z')
    .toLocaleDateString(localeFor(lang), { day: 'numeric', month: 'short', timeZone: 'America/Guadeloupe' });

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      {/* Loading skeleton — system visibly working (Luis, 2026-12-30) */}
      {isLoading && !forecast && (
        <div role="status" aria-live="polite" className="space-y-5">
          <div className="flex items-center gap-2.5 rounded-full border border-teal-400/40 bg-teal-500/10 px-4 py-2 text-sm font-medium w-fit">
            <Loader2 className="h-5 w-5 animate-spin text-teal-500" />
            {t('reports.loadingFor', { spot: loadingSpot || location })}
          </div>
          <div className="h-44 rounded-3xl bg-gradient-to-br from-teal-600/60 to-cyan-700/60 animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        </div>
      )}

      {!forecast && !isLoading && (
        <Card><CardContent className="pt-6">{searchForm}{suggestionChips}
          {searchError && <p role="alert" className="mt-3 text-sm text-red-500 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">{searchError}</p>}
        </CardContent></Card>
      )}

      {forecast && spotName && (
        <>
          {/* 1 · Hero summary */}
          <section className={`rounded-3xl bg-gradient-to-br p-5 sm:p-7 text-white shadow-lg animate-in fade-in slide-in-from-top-2 duration-500 ${isExtended ? 'from-indigo-700 via-purple-700 to-fuchsia-700' : 'from-teal-600 to-cyan-700'}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="flex items-center gap-2 text-3xl sm:text-4xl font-black tracking-tight">
                  <MapPin className={`h-7 w-7 shrink-0 ${isExtended ? 'text-fuchsia-200' : 'text-teal-200'}`} />{spotName}
                </h2>
                <p className="mt-1 text-sm text-teal-100/90">
                  {resolved?.region ? (['Grande-Terre','Basse-Terre'].includes(resolved.region) ? `${resolved.region}, Guadeloupe` : resolved.region) : 'Guadeloupe'}
                  {searchAt ? ` · ${t('reports.updated', { time: formatUpdatedAt(searchAt, lang) })}` : ''}
                </p>
                {resolved?.corrected && (
                  <p className="mt-1 text-sm text-teal-50/85">{t('reports.showing', { spot: spotName, query: resolved.query })}</p>
                )}
              </div>
              <div className="text-right shrink-0">
                <div className="text-5xl font-black leading-none">{forecast.surfabilityScore}<span className={`text-xl font-bold ${isExtended ? 'text-fuchsia-200' : 'text-teal-200'}`}>/10</span></div>
                <div className="mt-1 text-sm font-semibold uppercase tracking-wider text-teal-100">{rating}</div>
              </div>
            </div>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-teal-50">
              {firstSentence(forecast.recommendation) || firstSentence(forecast.conditions)}
            </p>
            {forecast.weatherSummary && (
              <p className="mt-2 text-sm text-teal-100/85">{forecast.weatherSummary}</p>
            )}
          </section>

          {/* Current Conditions: 48h graph right under the turquoise
              hero (Luis, 2026-12-31). Extended leads with 7 days. */}
          {!isExtended && extendedRows.length > 0 && (
            <section className="rounded-3xl bg-gradient-to-br from-cyan-900 via-teal-800 to-cyan-950 p-5 sm:p-7 text-white shadow-lg animate-in fade-in slide-in-from-top-2 duration-500">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-widest text-cyan-200">
                    {t('reports.extendedHourly')}
                  </h3>
                  <p className="mt-1 text-xs text-teal-100/80">{t('reports.hourlyChart')}</p>
                </div>
                {peakRow && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-300/20 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/40">
                    <Waves className="h-3.5 w-3.5" />
                    {t('reports.peak', {
                      h: num(peakRow.waveHeight),
                      when: `${new Date(peakRow.time).toLocaleDateString([], { weekday: 'short' })} ${peakRow.time.slice(11, 16)}`,
                    })}
                  </span>
                )}
              </div>
              <div
                className="mt-5 flex h-44 sm:h-52 items-end gap-1 sm:gap-1.5"
                role="img"
                aria-label={t('reports.hourlyChart')}
                style={{ backgroundImage: 'repeating-linear-gradient(to top, rgba(255,255,255,0.07) 0, rgba(255,255,255,0.07) 1px, transparent 1px, transparent 25%)' }}
              >
                {extendedRows.map((h, i) => {
                  const newDay = i > 0 && h.time.slice(0, 10) !== extendedRows[i - 1].time.slice(0, 10);
                  const isPeak = peakRow != null && h.time === peakRow.time;
                  return (
                    <div key={h.time} className={`flex flex-1 flex-col items-center justify-end gap-1 h-full min-w-0 ${newDay ? 'border-l border-white/25 pl-1' : ''}`}>
                      <span className={`text-[10px] font-semibold ${isPeak ? 'text-amber-200' : 'text-cyan-100'}`}>{num(h.waveHeight)}</span>
                      <div
                        title={`${h.time.slice(5, 10)} ${h.time.slice(11, 16)} — ${num(h.waveHeight)} m`}
                        className={`w-full rounded-t-md ${isPeak ? 'bg-gradient-to-t from-amber-500 to-amber-300' : 'bg-gradient-to-t from-teal-500/80 to-cyan-300'}`}
                        style={{ height: `${Math.max(6, ((h.waveHeight ?? 0) / extendedPeak) * 74)}%` }}
                      />
                      {/* Sparse x labels (Luis, 2026-12-31): every
                          other bar = every 6h, so times never overlap
                          at phone width; weekday row marks day turns. */}
                      <span className="h-3.5 whitespace-nowrap text-[10px] font-medium leading-[14px] text-teal-100/85">
                        {i % 2 === 0 ? h.time.slice(11, 16) : ''}
                      </span>
                      <span className="h-3 text-[9px] font-semibold uppercase tracking-wide text-cyan-200/90">
                        {(i === 0 || newDay) ? new Date(h.time).toLocaleDateString([], { weekday: 'short' }) : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Extended Forecast: 7-day bars lead, peak day amber,
              pink→purple family to match the indigo intro. */}
          {isExtended && dailyRows.length > 0 && (
            <section className="rounded-3xl bg-gradient-to-br from-indigo-950 via-purple-900 to-fuchsia-950 p-5 sm:p-7 text-white shadow-lg animate-in fade-in slide-in-from-top-2 duration-500">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-widest text-fuchsia-200">
                    {t('reports.extendedDaily')}
                  </h3>
                  <p className="mt-1 text-xs text-purple-100/80">{t('reports.dailyChart')}</p>
                </div>
                {peakDay && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-300/20 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/40">
                    <Waves className="h-3.5 w-3.5" />
                    {t('reports.peakDay', {
                      h: num(peakDay.waveHeightMax),
                      when: dayLabel(peakDay.date, dailyRows.indexOf(peakDay)),
                    })}
                  </span>
                )}
              </div>
              <div
                className="mt-5 flex h-44 sm:h-52 items-end gap-2 sm:gap-3"
                role="img"
                aria-label={t('reports.dailyChart')}
                style={{ backgroundImage: 'repeating-linear-gradient(to top, rgba(255,255,255,0.07) 0, rgba(255,255,255,0.07) 1px, transparent 1px, transparent 25%)' }}
              >
                {dailyRows.map((d, i) => {
                  const isPeak = peakDay != null && d.date === peakDay.date;
                  return (
                    <div key={d.date} className="flex flex-1 flex-col items-center justify-end gap-1 h-full min-w-0">
                      <span className={`text-xs font-bold ${isPeak ? 'text-amber-200' : 'text-fuchsia-100'}`}>{num(d.waveHeightMax)}</span>
                      <div
                        title={`${dayLabel(d.date, i)} ${dayDate(d.date)} — ${num(d.waveHeightMax)} m`}
                        className={`w-full max-w-14 rounded-t-lg ${isPeak ? 'bg-gradient-to-t from-amber-500 to-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.35)]' : 'bg-gradient-to-t from-purple-500/85 to-pink-400'}`}
                        style={{ height: `${Math.max(6, ((d.waveHeightMax ?? 0) / dailyPeak) * 72)}%` }}
                      />
                      <span className={`text-[11px] font-semibold ${isPeak ? 'text-amber-200' : 'text-purple-100'}`}>{dayLabel(d.date, i)}</span>
                      <span className="text-[10px] text-purple-200/75">{dayDate(d.date)}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Search a different spot — right under the hero title so
              changing spots is one glance away (Luis, 2026-12-30) */}
          <Card><CardContent className="pt-5">
            <p className="mb-2 text-sm font-semibold text-card-foreground">{t('reports.searchAnother')}</p>
            {searchForm}{suggestionChips}
            {searchError && <p role="alert" className="mt-3 text-sm text-red-500 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">{searchError}</p>}
          </CardContent></Card>

          {/* 2 · Highlights */}
          <section aria-label={t('reports.highlights')}>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-300">{t('reports.highlights')}</h3>
            <div className={isExtended
              ? 'flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible'
              : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3'}>
              {highlights.map(({ icon: Icon, label, value, sub }) => (
                <div key={label} className={isExtended
                ? 'min-w-[8rem] flex-1 rounded-2xl border border-border bg-card p-3 shadow-sm'
                : 'rounded-2xl border border-border bg-card p-4 shadow-sm'}>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Icon className="h-4 w-4 text-teal-500" />{label}
                  </div>
                  <div className={`mt-2 font-black leading-none text-card-foreground ${isExtended ? 'text-lg' : 'text-2xl'}`}>{value}</div>
                  {sub ? <div className="mt-1.5 text-xs text-muted-foreground">{sub}</div> : null}
                </div>
              ))}
            </div>
          </section>

          {/* 3 · Grouped details */}
          {(!activeTab || activeTab === 'current') && (
            <section className="space-y-4">
              <Card className="shadow-none">
                <CardHeader className="pb-2"><CardTitle className="text-lg flex items-center gap-2"><Gauge className="h-5 w-5 text-teal-500" />{t('reports.recommendation')}</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-base leading-relaxed text-card-foreground">
                  <p>{forecast.recommendation}</p>
                  {forecast.conditions && forecast.conditions !== forecast.recommendation && <p className="text-sm text-muted-foreground">{forecast.conditions}</p>}
                  {forecast.windConditions && <p className="text-sm text-muted-foreground">{forecast.windConditions}</p>}
                </CardContent>
              </Card>

              <div className="grid sm:grid-cols-2 gap-4">
                {forecast.spotInfo && (
                  <Card className="shadow-none">
                    <CardHeader className="pb-2"><CardTitle className="text-lg">{t('reports.spotInfo')}</CardTitle></CardHeader>
                    <CardContent className="space-y-1.5 text-sm text-card-foreground">
                      <p><strong>{forecast.spotInfo.type}</strong> · {forecast.spotInfo.difficulty}</p>
                      <p className="text-muted-foreground">{forecast.spotInfo.optimalConditions}</p>
                    </CardContent>
                  </Card>
                )}
                <Card className="shadow-none">
                  <CardHeader className="pb-2"><CardTitle className="text-lg">{t('reports.details')}</CardTitle></CardHeader>
                  <CardContent className="space-y-1.5 text-sm text-card-foreground">
                    <p>{t('reports.secondarySwell')}: <strong>{num(m?.secondarySwellHeight)} m</strong></p>
                    <p>{t('reports.swellLabel')}: <strong>{num(m?.primarySwellDirection, 0)}° {compass(m?.primarySwellDirection)}</strong></p>
                    <p className="text-muted-foreground">{t('reports.dataSource')}: {m?.dataSource || forecast.dataQuality || 'Open-Meteo Marine'}</p>
                  </CardContent>
                </Card>
              </div>
            </section>
          )}

          {activeTab === 'forecast' && (
            <section className="space-y-5">
              {!forecast.extended?.daily?.length ? (
                <Card className="shadow-none"><CardContent className="pt-6 text-sm text-muted-foreground">
                  {t('reports.extendedUnavailable')}
                </CardContent></Card>
              ) : (
                <>
                  {/* 7-day outlook */}
                  <div>
                    <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-300">{t('reports.extendedDaily')}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                      {forecast.extended.daily.slice(0, 7).map((d, i) => (
                        <div key={d.date} className={`rounded-2xl border p-3.5 shadow-sm ${i === 0 ? 'border-teal-400/60 bg-teal-500/10' : 'border-border bg-card'}`}>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            {i === 0 ? t('reports.today') : i === 1 ? t('reports.tomorrow')
                              : new Date(d.date + 'T12:00:00').toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}
                          </div>
                          <div className="mt-2 text-2xl font-black leading-none text-card-foreground">{num(d.waveHeightMax)}<span className="text-sm font-bold text-muted-foreground"> m</span></div>
                          <div className="mt-1.5 space-y-0.5 text-xs text-muted-foreground">
                            <p>{t('reports.swellLabel')} {num(d.swellHeight)} m @ {num(d.swellPeriod, 0)}s {compass(d.swellDirection)}</p>
                            {typeof d.windSpeedMaxKmh === 'number' && <p>{t('reports.wind')} {num(d.windSpeedMaxKmh, 0)} km/h {compass(d.windDirection)}</p>}
                            <p>{t('reports.waterTemp')} {num(d.seaTemperature, 0)}°C{typeof d.airTemperatureMax === 'number' ? ` · ${t('reports.air')} ${num(d.airTemperatureMax, 0)}°C` : ''}</p>
                            {typeof d.rainChanceMax === 'number' && <p>{t('reports.rain')} {num(d.rainChanceMax, 0)}%</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hour by hour — the go-deeper layer under the
                      lead graph and 7-day outlook. */}
                  {extendedRows.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-300">{t('reports.hourByHour')}</h3>
                      <Card className="shadow-none"><CardContent className="pt-5">
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead><tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                              <th className="py-1.5 pr-3 font-semibold"><Clock className="h-3.5 w-3.5" /></th>
                              <th className="py-1.5 pr-3 font-semibold">{t('reports.waveHeight')}</th>
                              <th className="py-1.5 pr-3 font-semibold">{t('reports.swellLabel')}</th>
                              <th className="py-1.5 pr-3 font-semibold">{t('reports.wind')}</th>
                              <th className="py-1.5 font-semibold">{t('reports.rain')}</th>
                            </tr></thead>
                            <tbody>
                              {extendedRows.map((h) => (
                                <tr key={h.time} className={`border-t border-border/60 text-card-foreground ${peakRow != null && h.time === peakRow.time ? 'bg-amber-500/10 font-semibold' : ''}`}>
                                  <td className="py-1.5 pr-3 whitespace-nowrap">{new Date(h.time).toLocaleDateString([], { weekday: 'short' })} {h.time.slice(11, 16)}</td>
                                  <td className="py-1.5 pr-3 font-semibold">{num(h.waveHeight)} m</td>
                                  <td className="py-1.5 pr-3">{num(h.swellHeight)} m @ {num(h.swellPeriod, 0)}s {compass(h.swellDirection)}</td>
                                  <td className="py-1.5 pr-3">{typeof h.windSpeedKmh === 'number' ? `${num(h.windSpeedKmh, 0)} km/h ${compass(h.windDirection)}` : '—'}</td>
                                  <td className="py-1.5">{typeof h.rainChance === 'number' ? `${num(h.rainChance, 0)}%` : '—'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p className="mt-3 text-xs text-muted-foreground">{t('reports.dataSource')}: Open-Meteo Marine + Weather</p>
                      </CardContent></Card>
                    </div>
                  )}
                </>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
