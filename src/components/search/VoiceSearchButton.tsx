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
  start: () => void;
  stop: () => void;
  abort: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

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

  // Force-cleanup (Luis 2026-12-30, second voice round): iPhone Safari
  // may never fire onend after stop()/abort(), leaving the red UI and
  // browser mic indicator stuck and every retry calling stop() again.
  // Never wait for onend: detach handlers, abort, reset state now.
  const forceCleanup = () => {
    generationRef.current += 1;
    if (watchdogRef.current) { clearTimeout(watchdogRef.current); watchdogRef.current = null; }
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onresult = null; rec.onerror = null; rec.onstart = null; rec.onend = null;
      try { rec.abort(); } catch { /* already dead */ }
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
        try { rec.abort(); } catch { /* noop */ }
      }
    };
  }, []);

  const toggleListening = () => {
    if (listening || recognitionRef.current) { forceCleanup(); return; }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    const generation = ++generationRef.current;
    const alive = () => generationRef.current === generation;

    const recognition = new Ctor();
    recognitionRef.current = recognition;
    recognition.lang = localeFor(lang);
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let latestTranscript = '';
    let submitted = false;
    let hadError = false;
    const submit = (text: string) => {
      const clean = text.trim();
      if (!clean || submitted) return;
      submitted = true;
      // Release the mic BEFORE parent navigates/searches, so the next
      // page/round starts clean instead of inheriting a live session.
      forceCleanup();
      callbacksRef.current.onFinalTranscript(clean);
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
      if (!alive()) return;
      hadError = event.error !== 'aborted';
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        callbacksRef.current.onError?.('Microphone access was denied. Allow mic permission to use voice search, or type instead.');
      } else if (event.error === 'no-speech') {
        callbacksRef.current.onError?.("Didn't catch that — tap the mic and try again.");
      } else if (event.error !== 'aborted') {
        callbacksRef.current.onError?.('Voice search hit a snag. Typing still works.');
      }
      if (event.error !== 'aborted') forceCleanup();
    };
    recognition.onstart = () => {
      if (!alive()) return;
      setListening(true);
      callbacksRef.current.onListeningChange?.(true);
    };
    recognition.onend = () => {
      if (!alive()) return;
      const heard = latestTranscript;
      const err = hadError;
      forceCleanup();
      if (!err) submit(heard);
    };

    callbacksRef.current.onError?.(null);
    // Watchdog: Safari can hang a session with no result/end. After
    // 10s, submit what was heard or reset so the next tap works.
    watchdogRef.current = setTimeout(() => {
      if (!alive()) return;
      if (latestTranscript.trim() && !hadError) submit(latestTranscript);
      else {
        forceCleanup();
        callbacksRef.current.onError?.("Didn't catch that — tap the mic and try again.");
      }
    }, 10000);
    try {
      recognition.start();
      // Optimistic red state; onstart confirms. If start silently
      // no-ops, watchdog resets within 10s and toggle force-cleans.
      setListening(true);
      callbacksRef.current.onListeningChange?.(true);
    } catch {
      // Safari InvalidState right after an abort: retry once shortly.
      setTimeout(() => {
        if (!alive()) return;
        try {
          recognition.start();
          setListening(true);
          callbacksRef.current.onListeningChange?.(true);
        } catch {
          forceCleanup();
          callbacksRef.current.onError?.(t('voice.unsupported'));
        }
      }, 350);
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
