'use client';

/**
 * Take SurfHub offline (Luis, 2026-12-31): explicit whole-site
 * download — slim row in the hamburger menu, gradient pill in the
 * footer, one shared state so both always agree. The service worker
 * does the fetching (pages, assets, images, API snapshots, tiles
 * z10–13) and streams progress back over a MessageChannel.
 */
import { useEffect, useState } from 'react';
import { Check, Download, RefreshCw } from 'lucide-react';
import { localeFor, useLanguage } from '@/lib/i18n';

type Phase = 'idle' | 'downloading' | 'saved' | 'error' | 'unsupported';
interface OfflineState {
  phase: Phase;
  pct: number;
  savedAt: string | null;
  bytes: number | null;
}

const STORAGE_KEY = 'surfhub-offline-saved';
const APPROX_SIZE = '20 MB';

let state: OfflineState = { phase: 'idle', pct: 0, savedAt: null, bytes: null };
const listeners = new Set<() => void>();
function setState(next: Partial<OfflineState>) {
  state = { ...state, ...next };
  listeners.forEach((fn) => fn());
}

let hydrated = false;
function hydrate() {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;
  if (!('serviceWorker' in navigator) || !('caches' in window)) {
    setState({ phase: 'unsupported' });
    return;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as { at: string; bytes: number };
      setState({ phase: 'saved', savedAt: saved.at, bytes: saved.bytes });
    }
  } catch { /* private mode — idle is fine */ }
}

async function startDownload() {
  if (state.phase === 'downloading' || state.phase === 'unsupported') return;
  setState({ phase: 'downloading', pct: 0 });
  try {
    // Best-effort: ask the browser not to evict the download.
    navigator.storage?.persist?.().catch(() => {});
    const reg = await navigator.serviceWorker.ready;
    const worker = reg.active ?? reg.waiting ?? reg.installing;
    if (!worker) throw new Error('no service worker');
    const result = await new Promise<{ bytes: number; failed: number; total: number }>(
      (resolve, reject) => {
        const channel = new MessageChannel();
        const timer = setTimeout(() => reject(new Error('timeout')), 10 * 60 * 1000);
        channel.port1.onmessage = (e: MessageEvent) => {
          const d = e.data as { type: string; done: number; total: number; bytes: number; failed: number };
          if (d.type === 'offline-progress') {
            setState({ pct: d.total ? Math.min(99, Math.round((d.done / d.total) * 100)) : 0 });
          } else if (d.type === 'offline-done') {
            clearTimeout(timer);
            resolve(d);
          }
        };
        worker.postMessage({ type: 'download-offline' }, [channel.port2]);
      },
    );
    // A handful of failed tiles is fine; a mostly-failed run is not.
    if (result.total > 0 && result.failed / result.total > 0.25) {
      throw new Error(`${result.failed}/${result.total} failed`);
    }
    const at = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ at, bytes: result.bytes }));
    } catch { /* saved state still shows for the session */ }
    setState({ phase: 'saved', pct: 100, savedAt: at, bytes: result.bytes });
  } catch {
    setState({ phase: 'error', pct: 0 });
  }
}

function useOfflineState(): OfflineState {
  const [, force] = useState(0);
  useEffect(() => {
    hydrate();
    const fn = () => force((n) => n + 1);
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }, []);
  return state;
}

function fmtSize(bytes: number | null): string {
  if (!bytes) return APPROX_SIZE;
  return `${Math.max(1, Math.round(bytes / 1_000_000))} MB`;
}

function useLabels() {
  const { t, lang } = useLanguage();
  const s = useOfflineState();
  const date = s.savedAt
    ? new Date(s.savedAt).toLocaleDateString(localeFor(lang), {
        month: 'short', day: 'numeric', timeZone: 'America/Guadeloupe',
      })
    : '';
  return { t, s, date };
}

/** Slim row for the bottom of the hamburger menu panel. */
export function OfflineDownloadMenuRow() {
  const { t, s, date } = useLabels();
  const label =
    s.phase === 'downloading' ? t('offline.downloading', { pct: s.pct })
    : s.phase === 'saved' ? `${t('offline.take')} — ${t('offline.saved', { date })}`
    : s.phase === 'error' ? t('offline.retry')
    : s.phase === 'unsupported' ? t('offline.unsupported')
    : t('offline.take');
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={startDownload}
        disabled={s.phase === 'downloading' || s.phase === 'unsupported'}
        className="relative flex flex-1 items-center gap-3 overflow-hidden rounded-xl px-4 py-3 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-70"
      >
        {s.phase === 'downloading' && (
          <span
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-pink-400/25 to-purple-500/25 transition-all duration-300"
            style={{ width: `${s.pct}%` }}
            aria-hidden
          />
        )}
        {s.phase === 'saved'
          ? <Check className="relative h-5 w-5 shrink-0 text-pink-500" />
          : <Download className="relative h-5 w-5 shrink-0 text-cyan-400" />}
        <span className="relative flex-1">{label}</span>
        <span className="relative text-xs text-muted-foreground/70">{fmtSize(s.bytes)}</span>
      </button>
      {s.phase === 'saved' && (
        <button
          type="button"
          onClick={startDownload}
          aria-label={t('offline.update')}
          title={t('offline.update')}
          className="rounded-xl p-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/** Full gradient pill for the footer. */
export function OfflineDownloadFooterPill() {
  const { t, s, date } = useLabels();
  const main =
    s.phase === 'downloading' ? t('offline.downloading', { pct: s.pct })
    : s.phase === 'saved' ? t('offline.saved', { date })
    : s.phase === 'error' ? t('offline.retry')
    : s.phase === 'unsupported' ? t('offline.unsupported')
    : t('offline.take');
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={startDownload}
        disabled={s.phase === 'downloading' || s.phase === 'unsupported'}
        className="relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-pink-400 to-purple-500 px-5 py-2.5 text-white shadow-md transition hover:from-pink-500 hover:to-purple-600 disabled:opacity-80"
      >
        {s.phase === 'downloading' && (
          <span
            className="absolute inset-y-0 left-0 bg-white/25 transition-all duration-300"
            style={{ width: `${s.pct}%` }}
            aria-hidden
          />
        )}
        {s.phase === 'saved'
          ? <Check className="relative h-4 w-4 shrink-0" />
          : <Download className="relative h-4 w-4 shrink-0" />}
        <span className="relative text-left leading-tight">
          <span className="block text-sm font-semibold">{main}</span>
          <span className="block text-[11px] text-white/85">
            {t('offline.wholeSite', { size: fmtSize(s.bytes) })}
          </span>
        </span>
      </button>
      {s.phase === 'saved' && (
        <button
          type="button"
          onClick={startDownload}
          aria-label={t('offline.update')}
          title={t('offline.update')}
          className="rounded-full p-2.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
