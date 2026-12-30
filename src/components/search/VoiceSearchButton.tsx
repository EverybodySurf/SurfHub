'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic } from 'lucide-react';
import { cn } from '@/lib/utils';
import { localeFor, useLanguage } from '@/lib/i18n';

/**
 * Voice search mic for the homepage search bar (Luis, 2026-12-28).
 * Web Speech API only — no backend. Tap, speak, transcript fills the
 * input live (interim) and the final transcript triggers the existing
 * search / "surf report <spot>" intent routing in the parent.
 * Unsupported browsers get a disabled button with an explanatory title.
 */

// Minimal SpeechRecognition typings (not in TS DOM lib everywhere).
interface SpeechRecognitionAlternativeLike { transcript: string }
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionErrorEventLike { error: string }
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onaudiostart: (() => void) | null;
  onspeechstart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

// iOS Safari poisons the NEXT recognition session if a new one starts
// too soon after the previous ends/aborts (Luis 2026-12-30: round 1
// fine, rounds 2+ register nothing, red clears). Track last end across
// ALL mic instances (home reports -> forecaster page is a new instance)
// and enforce a cooldown + auto-retry on instant silent ends.
let lastSessionEndedAt = 0;
const COOLDOWN_MS = 900;

interface VoiceSearchButtonProps {
  /** Live transcript while speaking (interim + final so far). */
  onTranscript: (text: string) => void;
  /** Final transcript — parent runs the search / intent routing. */
  onFinalTranscript: (text: string) => void;
  onListeningChange?: (listening: boolean) => void;
  onError?: (message: string | null) => void;
}

export function VoiceSearchButton({
  onTranscript,
  onFinalTranscript,
  onListeningChange,
  onError,
}: VoiceSearchButtonProps) {
  const { lang, t } = useLanguage();
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  // Keep latest callbacks without re-creating the recognizer.
  const callbacksRef = useRef({ onTranscript, onFinalTranscript, onListeningChange, onError });
  callbacksRef.current = { onTranscript, onFinalTranscript, onListeningChange, onError };

  const generationRef = useRef(0);
  const watchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (watchdogRef.current) { clearTimeout(watchdogRef.current); watchdogRef.current = null; }
    if (retryRef.current) { clearTimeout(retryRef.current); retryRef.current = null; }
  };

  // Hard cleanup: detach + abort + reset now (never wait for onend,
  // which iPhone Safari often never fires).
  const forceCleanup = () => {
    generationRef.current += 1;
    clearTimers();
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onresult = null; rec.onerror = null; rec.onstart = null; rec.onend = null;
      rec.onaudiostart = null; rec.onspeechstart = null;
      try { rec.abort(); } catch { /* already dead */ }
      lastSessionEndedAt = Date.now();
    }
    setListening(false);
    callbacksRef.current.onListeningChange?.(false);
  };

  // Graceful release after a successful final transcript: stop() (not
  // abort — aborting a live session is what poisons round 2 on iOS),
  // reset UI immediately, keep onend attached only to stamp cooldown.
  const gracefulRelease = () => {
    generationRef.current += 1;
    clearTimers();
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onresult = null; rec.onerror = null; rec.onstart = null;
      rec.onaudiostart = null; rec.onspeechstart = null;
      rec.onend = () => { lastSessionEndedAt = Date.now(); };
      try { rec.stop(); } catch { try { rec.abort(); } catch { /* noop */ } }
      lastSessionEndedAt = Date.now();
      // Fallback: if Safari never ends it, abort quietly later.
      setTimeout(() => { try { rec.abort(); } catch { /* noop */ } }, 1500);
    }
    setListening(false);
    callbacksRef.current.onListeningChange?.(false);
  };

  useEffect(() => {
    setSupported(getSpeechRecognitionCtor() !== null);
    return () => {
      generationRef.current += 1;
      if (watchdogRef.current) clearTimeout(watchdogRef.current);
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      if (rec) {
        rec.onresult = null; rec.onerror = null; rec.onstart = null; rec.onend = null;
        rec.onaudiostart = null; rec.onspeechstart = null;
        try { rec.stop(); } catch { try { rec.abort(); } catch { /* noop */ } }
        lastSessionEndedAt = Date.now();
      }
    };
  }, []);

  const toggleListening = () => {
    if (listening || recognitionRef.current) { forceCleanup(); return; }
    if (!getSpeechRecognitionCtor()) return;
    callbacksRef.current.onError?.(null);
    setListening(true);
    callbacksRef.current.onListeningChange?.(true);
    // Respect cross-instance cooldown before starting round 2+.
    const wait = Math.max(0, COOLDOWN_MS - (Date.now() - lastSessionEndedAt));
    if (wait > 0) {
      const gen = ++generationRef.current;
      retryRef.current = setTimeout(() => {
        if (generationRef.current === gen) startAttempt(0);
      }, wait);
    } else {
      startAttempt(0);
    }
  };

  const startAttempt = (attempt: number) => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) { forceCleanup(); return; }
    const generation = ++generationRef.current;
    const alive = () => generationRef.current === generation;
    const startedAt = Date.now();
    let latestTranscript = '';
    let submitted = false;
    let audioStarted = false;

    const recognition = new Ctor(); // fresh recognizer every attempt
    recognitionRef.current = recognition;
    recognition.lang = localeFor(lang);
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    const submit = (text: string) => {
      const clean = text.trim();
      if (!clean || submitted) return;
      submitted = true;
      gracefulRelease();
      callbacksRef.current.onFinalTranscript(clean);
    };

    // Instant silent end = Safari poisoned session, not user silence.
    // Auto-retry fresh after a beat (max 2 retries), UI stays listening.
    const maybeRetry = (): boolean => {
      const quick = Date.now() - startedAt < 1800;
      if (submitted || latestTranscript.trim() || !quick || attempt >= 2) return false;
      generationRef.current += 1;
      clearTimers();
      recognitionRef.current = null;
      lastSessionEndedAt = Date.now();
      retryRef.current = setTimeout(() => startAttempt(attempt + 1), 700);
      return true;
    };

    recognition.onresult = (event) => {
      if (!alive()) return;
      let finalText = '';
      let interim = '';
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript;
        else interim += result[0].transcript;
      }
      const live = `${finalText} ${interim}`.trim();
      if (live) {
        latestTranscript = live;
        callbacksRef.current.onTranscript(live);
      }
      if (finalText.trim()) submit(finalText);
    };
    recognition.onerror = (event) => {
      if (!alive() || submitted) return;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        forceCleanup();
        callbacksRef.current.onError?.('Microphone access was denied. Allow mic permission to use voice search, or type instead.');
        return;
      }
      if (maybeRetry()) return;
      if (latestTranscript.trim()) { submit(latestTranscript); return; }
      forceCleanup();
      callbacksRef.current.onError?.(
        event.error === 'no-speech'
          ? "Didn't catch that — tap the mic and try again."
          : 'Voice search hit a snag. Typing still works.'
      );
    };
    recognition.onstart = () => { if (alive()) { setListening(true); callbacksRef.current.onListeningChange?.(true); } };
    recognition.onaudiostart = () => { audioStarted = true; };
    recognition.onspeechstart = () => { audioStarted = true; };
    recognition.onend = () => {
      if (!alive() || submitted) return;
      if (maybeRetry()) return;
      if (latestTranscript.trim()) { submit(latestTranscript); return; }
      forceCleanup();
      callbacksRef.current.onError?.("Didn't catch that — tap the mic and try again.");
    };

    // No audio within 2.5s = hung/poisoned session: retry fresh.
    watchdogRef.current = setTimeout(() => {
      if (!alive() || submitted) return;
      if (!audioStarted && !latestTranscript.trim()) {
        if (attempt < 2) {
          generationRef.current += 1;
          recognitionRef.current = null;
          try { recognition.abort(); } catch { /* noop */ }
          lastSessionEndedAt = Date.now();
          retryRef.current = setTimeout(() => startAttempt(attempt + 1), 700);
        } else {
          forceCleanup();
          callbacksRef.current.onError?.("Didn't catch that — tap the mic and try again.");
        }
        return;
      }
      // Heard something but Safari never finalizes: submit at 10s mark
      // via a second watchdog.
      watchdogRef.current = setTimeout(() => {
        if (!alive() || submitted) return;
        if (latestTranscript.trim()) submit(latestTranscript);
        else {
          forceCleanup();
          callbacksRef.current.onError?.("Didn't catch that — tap the mic and try again.");
        }
      }, 7500);
    }, 2500);

    try {
      recognition.start();
    } catch {
      if (!maybeRetry()) {
        forceCleanup();
        callbacksRef.current.onError?.(t('voice.unsupported'));
      }
    }
  };

  if (supported === false) {
    return (
      <button
        type="button"
        onClick={() => callbacksRef.current.onError?.(t('voice.unsupported'))}
        title={t('voice.unsupported')}
        aria-label={t('voice.unsupported')}
        className="p-1.5 rounded-full text-muted-foreground/40"
      >
        <Mic className="h-[18px] w-[18px]" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleListening}
      title={listening ? 'Listening… tap to stop' : 'Voice search — try "surf report Le Moule"'}
      aria-label={listening ? t('voice.stop') : t('voice.start')}
      aria-pressed={listening}
      className={cn(
        'relative flex h-9 w-9 items-center justify-center rounded-full transition-colors',
        listening
          ? 'text-white bg-red-500 hover:bg-red-600'
          : 'text-muted-foreground/70 hover:text-foreground'
      )}
    >
      {listening && (
        <span className="absolute inset-0 rounded-full bg-red-500/60 animate-ping" aria-hidden />
      )}
      <Mic className={cn('relative h-[18px] w-[18px]', listening && 'animate-pulse')} />
    </button>
  );
}
