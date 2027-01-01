'use client';

/**
 * Homepage surf reports (Luis, 2026-12-29): hero → map → directory →
 * guide → surf reports → forum → feed. Live snapshot for key spots
 * via /api/surf-reports (Open-Meteo one door), fetched lazily when
 * the section approaches the viewport.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Mic, Search, Waves } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useReportToday } from '@/lib/report-date';
import { directoryEntries, normalize } from '@/lib/directory';
import { VoiceSearchButton } from '@/components/search/VoiceSearchButton';
import { ReportStatus, type ReportStatusState } from '@/components/search/ReportStatus';

/**
 * Spot search right in the reports section (Luis, 2026-12-29): type
 * or say a spot — or "surf report <spot>" in any site language — and
 * land on its forecast. Suggestions from the directory's spots.
 */
const REPORT_PREFIX =
  /^(?:surf\s+reports?|rapport(?:\s+de)?\s+surf|m[ée]t[ée]o\s+surf|informe(?:\s+de)?\s+surf|relat[óo]rio(?:\s+de)?\s+surf|surfbericht|bollettino\s+surf|surfrapport)\b[\s:,\-]*(?:for\s+|at\s+|in\s+|pour\s+|à\s+|para\s+|per\s+|für\s+|voor\s+)?/i;

export function parseReportSpot(query: string): string {
  return query.trim().replace(REPORT_PREFIX, '').trim();
}

interface Report {
  name: string;
  region: string;
  difficulty: string;
  waveHeightM: number | null;
  swellHeightM: number | null;
  swellPeriodS: number | null;
  swellDirection: string | null;
  waterTempC: number | null;
  rating: string;
}

const fmt = (v: number | null, digits = 1) =>
  v == null ? '—' : v.toFixed(digits);

export function HomeSurfReports() {
  const { t, lang } = useLanguage();
  const todayLabel = useReportToday(lang);
  const router = useRouter();
  const [spotQuery, setSpotQuery] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [status, setStatus] = useState<ReportStatusState | null>(null);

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
    setSuggestOpen(false);
    // Feedback node first, then navigate — the first seconds must
    // never look dead (Luis, 2026-12-30).
    setStatus({ phase: 'loading', spot: spot || raw.trim(), query: heard });
    setTimeout(() => {
      router.push(spot ? `/swell-forecaster?spot=${encodeURIComponent(spot)}` : '/swell-forecaster');
    }, 650);
  };
  const ref = useRef<HTMLDivElement>(null);
  const [reports, setReports] = useState<Report[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        fetch('/api/surf-reports')
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
          .then((d) => setReports(d.reports ?? []))
          .catch(() => setError(true));
      },
      { rootMargin: '400px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-300">
            {t('reports.eyebrow')}{todayLabel ? ` · ${todayLabel}` : ''}
          </p>
          <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
            {t('reports.title')}
          </h2>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Mic className="h-4 w-4" /> {t('reports.tipBefore')}
            <span className="font-semibold text-foreground">{t('reports.tipExample')}</span>
            {t('reports.tipAfter')}
          </p>
        </div>
        <Link
          href="/swell-forecaster?view=main"
          className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-teal-500"
        >
          {t('reports.fullForecast')} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <form
        className="relative mt-5"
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
            onListeningChange={(l) => setStatus((prev) => l ? { phase: 'listening' } : prev?.phase === 'listening' ? null : prev)}
            onError={setVoiceError}
          />
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-400 to-purple-500 px-4 py-2 text-sm font-semibold text-white shadow transition hover:from-pink-500 hover:to-purple-600"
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
        <ReportStatus status={status} />
        {voiceError && <p className="mt-2 text-sm text-red-500">{voiceError}</p>}
      </form>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(reports ?? Array.from({ length: 4 }, () => null)).map((r, i) => (
          <Link
            key={r?.name ?? i}
            href={r ? `/swell-forecaster?spot=${encodeURIComponent(r.name)}` : '/swell-forecaster'}
            className="group rounded-3xl bg-gradient-to-br from-teal-600 to-cyan-700 p-4 text-white shadow-lg ring-1 ring-black/5 transition hover:shadow-xl sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold leading-tight">{r?.name ?? t('reports.loading')}</span>
              <Waves className="h-5 w-5 shrink-0 text-teal-200 transition group-hover:scale-110" />
            </div>
            <p className="text-[11px] uppercase tracking-wider text-teal-100/80">
              {r ? `${r.region} · ${r.difficulty}` : 'Guadeloupe'}
            </p>
            <p className="mt-3 text-3xl font-black leading-none">
              {error ? '—' : fmt(r?.waveHeightM ?? null)}
              <span className="text-base font-semibold"> m</span>
            </p>
            <p className="mt-1 text-sm font-semibold text-teal-100">
              {error ? t('reports.unavailable') : r?.rating ?? t('reports.checking')}
            </p>
            {r && (
              <p className="mt-2 text-xs text-teal-50/85">
                {t('reports.swell', { h: fmt(r.swellHeightM), p: fmt(r.swellPeriodS, 0) })}
                {r.swellDirection ? t('reports.from', { dir: r.swellDirection }) : ''}
                {r.waterTempC != null ? t('reports.water', { t: fmt(r.waterTempC, 0) }) : ''}
              </p>
            )}
          </Link>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {t('reports.note')}
      </p>
    </div>
  );
}
