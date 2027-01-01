'use client';

/**
 * Four main spots, extended (Luis, 2026-12-30): hitting "Full
 * forecast" lands here — Le Moule, Petit Havre, Anse Bertrand and
 * Le Helleux, each with current conditions, a next-48h wave graph
 * leading after the name (Luis, 2026-12-30), then its 7-day outlook, from /api/surf-reports?extended=1 (Open-Meteo
 * one door). Tapping a spot opens its single-spot report; search /
 * voice for any other spot stays at the top.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight, CloudRain, Droplets, Mic, RotateCcw, Search, Waves, Wind,
} from 'lucide-react';
import { localeFor, useLanguage } from '@/lib/i18n';
import { useReportToday } from '@/lib/report-date';
import { directoryEntries, normalize } from '@/lib/directory';
import { parseReportSpot } from '@/components/home/HomeSurfReports';
import { VoiceSearchButton } from '@/components/search/VoiceSearchButton';
import { ReportStatus, type ReportStatusState } from '@/components/search/ReportStatus';

interface DailyOutlook {
  date: string;
  waveHeightMaxM: number | null;
  waveHeightAvgM: number | null;
  swellHeightM: number | null;
  swellPeriodS: number | null;
  swellDirection: string | null;
  windSpeedMaxKmh: number | null;
  windDirection: string | null;
  rainChanceMax: number | null;
  seaTemperatureC: number | null;
  airTemperatureMaxC: number | null;
}

interface HourlyPoint {
  time: string;
  waveHeightM: number | null;
  swellHeightM: number | null;
  swellPeriodS: number | null;
  rainChance: number | null;
}

interface MainSpotReport {
  name: string;
  region: string;
  difficulty: string;
  waveHeightM: number | null;
  swellHeightM: number | null;
  swellPeriodS: number | null;
  swellDirection: string | null;
  waterTempC: number | null;
  rating: string;
  extended: { daily: DailyOutlook[]; hourly48: HourlyPoint[] } | null;
}

const fmt = (v: number | null | undefined, digits = 1) =>
  v == null ? '—' : v.toFixed(digits);

/** Guadeloupe-local today as YYYY-MM-DD, for Today/Tomorrow labels. */
function guadeloupeToday(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86400_000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Guadeloupe', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(d);
}

export function MainSpotsForecast() {
  const { t, lang } = useLanguage();
  const todayLabel = useReportToday(lang);
  const router = useRouter();
  const [reports, setReports] = useState<MainSpotReport[] | null>(null);
  const [error, setError] = useState(false);
  const [spotQuery, setSpotQuery] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [status, setStatus] = useState<ReportStatusState | null>(null);

  const load = useCallback(() => {
    setError(false);
    setReports(null);
    fetch('/api/surf-reports?extended=1')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => setReports(d.reports ?? []))
      .catch(() => setError(true));
  }, []);
  useEffect(load, [load]);

  const spotNames = useMemo(
    () =>
      directoryEntries
        .filter((e) => e.category === 'surf-spot' && !e.lowKey)
        .map((e) => e.name),
    []
  );
  const suggestions = useMemo(() => {
    const q = normalize(parseReportSpot(spotQuery));
    if (q.length < 2) return [];
    return spotNames
      .filter((n) => normalize(n).includes(q))
      .sort((a, b) => Number(normalize(b).startsWith(q)) - Number(normalize(a).startsWith(q)))
      .slice(0, 6);
  }, [spotQuery, spotNames]);

  const goToSpot = (raw: string, heard?: string) => {
    const spot = parseReportSpot(raw);
    if (!spot) return;
    setSuggestOpen(false);
    setStatus({ phase: 'loading', spot, query: heard });
    setTimeout(() => {
      router.push(`/swell-forecaster?spot=${encodeURIComponent(spot)}`);
    }, 650);
  };

  const today = guadeloupeToday();
  const tomorrow = guadeloupeToday(1);
  const dayLabel = (date: string) => {
    if (date === today) return t('reports.today');
    if (date === tomorrow) return t('reports.tomorrow');
    return new Date(`${date}T12:00:00Z`).toLocaleDateString(localeFor(lang), {
      weekday: 'short', day: 'numeric', month: 'short',
      timeZone: 'America/Guadeloupe',
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="text-center">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-300">
          {t('reports.eyebrow')}{todayLabel ? ` · ${todayLabel}` : ''}
        </p>
        <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
          {t('reports.mainTitle')}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
          {t('reports.mainSubtitle')}
        </p>
      </div>

      {/* Search / voice for any other spot stays reachable here. */}
      <form
        className="relative mx-auto mt-6 max-w-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          goToSpot(spotQuery);
        }}
      >
        <div className="flex items-center gap-2 rounded-full border border-border bg-background/80 py-1.5 pl-4 pr-1.5 shadow-sm backdrop-blur transition focus-within:ring-2 focus-within:ring-teal-400/50">
          <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
          <input
            value={spotQuery}
            onChange={(e) => {
              setSpotQuery(e.target.value);
              setSuggestOpen(true);
            }}
            onFocus={() => setSuggestOpen(true)}
            onBlur={() => setTimeout(() => setSuggestOpen(false), 150)}
            placeholder={t('reports.searchPlaceholder')}
            aria-label={t('reports.searchAria')}
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70"
          />
          <VoiceSearchButton
            onTranscript={(text) => {
              setSpotQuery(text);
              setSuggestOpen(false);
            }}
            onFinalTranscript={(text) => goToSpot(text, text)}
            onListeningChange={(l) =>
              setStatus((prev) =>
                l ? { phase: 'listening' } : prev?.phase === 'listening' ? null : prev
              )
            }
            onError={setVoiceError}
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-teal-500"
          >
            {t('reports.go')} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        {suggestOpen && suggestions.length > 0 && (
          <ul className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-border bg-popover py-1.5 text-popover-foreground shadow-xl">
            {suggestions.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => goToSpot(name)}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm transition-colors hover:bg-muted"
                >
                  <Waves className="h-4 w-4 shrink-0 text-teal-500" /> {name}
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Mic className="h-3.5 w-3.5" /> {t('reports.tipBefore')}
          <span className="font-semibold text-foreground">{t('reports.tipExample')}</span>
          {t('reports.tipAfter')}
        </p>
        <ReportStatus status={status} />
        {voiceError && <p className="mt-2 text-center text-sm text-red-500">{voiceError}</p>}
      </form>

      {error ? (
        <div className="mx-auto mt-10 max-w-md rounded-3xl border border-border bg-card p-6 text-center shadow-sm">
          <CloudRain className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">{t('reports.mainError')}</p>
          <button
            type="button"
            onClick={load}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-teal-500"
          >
            <RotateCcw className="h-4 w-4" /> {t('reports.retry')}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {(reports ?? Array.from({ length: 4 }, () => null)).map((r, i) =>
            r ? (
              <SpotCard key={r.name} report={r} dayLabel={dayLabel} />
            ) : (
              <div
                key={i}
                aria-hidden
                className="animate-pulse rounded-3xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="h-6 w-1/3 rounded bg-muted" />
                <div className="mt-3 h-10 w-1/4 rounded bg-muted" />
                <div className="mt-4 space-y-2">
                  {Array.from({ length: 5 }, (_, j) => (
                    <div key={j} className="h-4 rounded bg-muted" />
                  ))}
                </div>
                <p className="mt-4 text-sm text-muted-foreground">{t('reports.checking')}</p>
              </div>
            )
          )}
        </div>
      )}

      <p className="mt-4 text-center text-xs text-muted-foreground">
        {t('reports.note')}
      </p>
    </div>
  );
}

function SpotCard({
  report: r,
  dayLabel,
}: {
  report: MainSpotReport;
  dayLabel: (date: string) => string;
}) {
  const { t } = useLanguage();
  const daily = r.extended?.daily ?? [];
  const hourly = (r.extended?.hourly48 ?? []).filter((_, idx) => idx % 3 === 0);
  const maxHourly = Math.max(
    0.1,
    ...hourly.map((h) => h.waveHeightM ?? 0)
  );

  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <Link
        href={`/swell-forecaster?spot=${encodeURIComponent(r.name)}`}
        aria-label={t('reports.openSpotReport', { spot: r.name })}
        className="group block bg-gradient-to-br from-teal-600 to-cyan-700 p-5 text-white transition hover:brightness-110"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-black leading-tight">{r.name}</h3>
            <p className="text-[11px] uppercase tracking-wider text-teal-100/80">
              {r.region} · {r.difficulty}
            </p>
          </div>
          {/* View-report pill (Luis, 2027-01-01): vivid mint→cyan fill
              inside, pink→purple gradient OUTLINE (2px wrapper) stays,
              fill brighter on card hover. */}
          <span className="inline-flex shrink-0 rounded-full bg-gradient-to-r from-pink-400 to-purple-500 p-[2px] shadow-[0_2px_10px_rgba(190,40,160,0.35)]">
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-emerald-300/80 via-teal-300/80 to-cyan-400/80 px-2.5 py-1 text-xs font-semibold text-white [text-shadow:0_1px_2px_rgba(0,70,70,0.55)] transition group-hover:from-emerald-300/95 group-hover:via-teal-300/95 group-hover:to-cyan-400/95">
              {t('reports.viewReport')} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </span>
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-1">
          <p className="text-4xl font-black leading-none">
            {fmt(r.waveHeightM)}
            <span className="text-base font-semibold"> m</span>
          </p>
          <p className="pb-0.5 text-sm font-semibold text-teal-100">{r.rating}</p>
        </div>
        <p className="mt-2 text-xs text-teal-50/85">
          {t('reports.swell', { h: fmt(r.swellHeightM), p: fmt(r.swellPeriodS, 0) })}
          {r.swellDirection ? t('reports.from', { dir: r.swellDirection }) : ''}
          {r.waterTempC != null ? t('reports.water', { t: fmt(r.waterTempC, 0) }) : ''}
        </p>
      </Link>

      <div className="p-5 pt-4">
        {hourly.length > 0 && (
          <>
            <h4 className="text-[11px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-300">
              {t('reports.extendedHourly')}
            </h4>
            <div
              className="mt-2 flex h-20 items-end gap-[3px]"
              role="img"
              aria-label={t('reports.hourlyChart')}
            >
              {hourly.map((h) => (
                <div
                  key={h.time}
                  title={`${h.time.slice(5, 10)} ${h.time.slice(11, 16)} — ${fmt(h.waveHeightM)} m`}
                  className="min-w-0 flex-1 rounded-t bg-gradient-to-t from-teal-600/70 to-cyan-400"
                  style={{
                    height: `${Math.max(6, ((h.waveHeightM ?? 0) / maxHourly) * 100)}%`,
                  }}
                />
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
              <span>{hourly[0]?.time.slice(11, 16)}</span>
              <span>{hourly[hourly.length - 1]?.time.slice(11, 16)}</span>
            </div>
          </>
        )}

        <h4 className="mt-5 text-[11px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-300">
          {t('reports.extendedDaily')}
        </h4>
        {daily.length > 0 ? (
          <ul className="mt-2 divide-y divide-border/60">
            {daily.map((d) => (
              <li key={d.date} className="flex items-center gap-3 py-2 text-sm">
                <span className="w-24 shrink-0 font-semibold capitalize">
                  {dayLabel(d.date)}
                </span>
                <span className="w-20 shrink-0">
                  <span className="font-black">{fmt(d.waveHeightMaxM)}</span>
                  <span className="text-xs text-muted-foreground">
                    {' '}m {t('reports.waveMax')}
                  </span>
                </span>
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                  {t('reports.swell', {
                    h: fmt(d.swellHeightM), p: fmt(d.swellPeriodS, 0),
                  })}
                  {d.swellDirection ? t('reports.from', { dir: d.swellDirection }) : ''}
                </span>
                {d.windSpeedMaxKmh != null && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                    <Wind className="h-3.5 w-3.5" />
                    {fmt(d.windSpeedMaxKmh, 0)} km/h
                    {d.windDirection ? ` ${d.windDirection}` : ''}
                  </span>
                )}
                {d.rainChanceMax != null && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                    <Droplets className="h-3.5 w-3.5" />
                    {fmt(d.rainChanceMax, 0)}%
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            {t('reports.extendedUnavailable')}
          </p>
        )}
      </div>
    </article>
  );
}
