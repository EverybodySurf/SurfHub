'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic } from 'lucide-react';
import { cn } from '@/lib/utils';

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
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  // Keep latest callbacks without re-creating the recognizer.
  const callbacksRef = useRef({ onTranscript, onFinalTranscript, onListeningChange, onError });
  callbacksRef.current = { onTranscript, onFinalTranscript, onListeningChange, onError };

  useEffect(() => {
    setSupported(getSpeechRecognitionCtor() !== null);
    return () => recognitionRef.current?.abort();
  }, []);

  const setListeningBoth = (value: boolean) => {
    setListening(value);
    callbacksRef.current.onListeningChange?.(value);
  };

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    const recognition = new Ctor();
    recognitionRef.current = recognition;
    recognition.lang = navigator.language || 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let finalTranscript = '';
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalTranscript += result[0].transcript;
        else interim += result[0].transcript;
      }
      const live = `${finalTranscript} ${interim}`.trim();
      if (live) callbacksRef.current.onTranscript(live);
      if (finalTranscript.trim()) {
        callbacksRef.current.onFinalTranscript(finalTranscript.trim());
      }
    };
    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        callbacksRef.current.onError?.(
          'Microphone access was denied. Allow mic permission to use voice search, or type instead.'
        );
      } else if (event.error === 'no-speech') {
        callbacksRef.current.onError?.("Didn't catch that — tap the mic and try again.");
      } else if (event.error !== 'aborted') {
        callbacksRef.current.onError?.('Voice search hit a snag. Typing still works.');
      }
    };
    recognition.onend = () => setListeningBoth(false);

    callbacksRef.current.onError?.(null);
    try {
      recognition.start();
      setListeningBoth(true);
    } catch {
      setListeningBoth(false);
    }
  };

  if (supported === false) {
    return (
      <button
        type="button"
        disabled
        title="Voice search isn't supported in this browser — try Chrome or Safari, or type instead"
        aria-label="Voice search isn't supported in this browser"
        className="p-1.5 rounded-full text-muted-foreground/40 cursor-not-allowed"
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
      aria-label={listening ? 'Stop voice search' : 'Start voice search'}
      aria-pressed={listening}
      className={cn(
        'relative p-1.5 rounded-full transition-colors',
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
