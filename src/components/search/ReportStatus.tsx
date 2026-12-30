'use client';

/**
 * UI feedback node for surf-report search (Luis, 2026-12-30): voice
 * worked but the first seconds looked dead. Listening → heard →
 * loading, so users always know the system is working.
 */
import { Check, Loader2, Mic } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export type ReportStatusState =
  | { phase: 'listening' }
  | { phase: 'heard'; query: string }
  | { phase: 'loading'; spot: string; query?: string };

export function ReportStatus({ status }: { status: ReportStatusState | null }) {
  const { t } = useLanguage();
  if (!status) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-2 flex items-center gap-2.5 rounded-full border border-teal-400/40 bg-teal-500/10 px-4 py-2 text-sm font-medium text-foreground animate-in fade-in slide-in-from-top-1 duration-300"
    >
      {status.phase === 'listening' && (
        <>
          <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-500 text-white">
            <span className="absolute inset-0 rounded-full bg-red-500/60 animate-ping" aria-hidden />
            <Mic className="relative h-3.5 w-3.5 animate-pulse" />
          </span>
          {t('voice.listening')}
        </>
      )}
      {status.phase === 'heard' && (
        <>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
            <Check className="h-3.5 w-3.5" />
          </span>
          {t('voice.heard', { q: status.query })}
        </>
      )}
      {status.phase === 'loading' && (
        <>
          <Loader2 className="h-5 w-5 shrink-0 animate-spin text-teal-500" />
          <span>
            {status.query ? `${t('voice.heard', { q: status.query })} · ` : ''}
            {t('voice.loadingReport', { spot: status.spot })}
          </span>
        </>
      )}
    </div>
  );
}
