'use client';

/**
 * Report dates (Luis, 2026-12-31: "let's add the date to the surf
 * reports"). One door for how surf-report surfaces show "today" and
 * "updated at": localized via localeFor, always Guadeloupe time —
 * the reports' home timezone — so the homepage eyebrow, the
 * four-spot header and the single-spot hero agree with each other.
 */
import { useEffect, useState } from 'react';
import { localeFor, type Lang } from '@/lib/i18n';

const TZ = 'America/Guadeloupe';

/** "Thursday, December 31" / "jeudi 31 décembre" for the eyebrow line. */
export function formatReportDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(localeFor(lang), {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: TZ,
  }).format(date);
}

/** "Thu, Dec 31 · 11:44 AM" / "jeu. 31 déc. · 11:44" for Updated lines. */
export function formatUpdatedAt(date: Date, lang: Lang): string {
  const day = new Intl.DateTimeFormat(localeFor(lang), {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: TZ,
  }).format(date);
  const time = new Intl.DateTimeFormat(localeFor(lang), {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: TZ,
  }).format(date);
  return `${day} · ${time}`;
}

/**
 * Today's eyebrow date, client-only: starts empty so SSR and first
 * client render match (no hydration mismatch), fills in on mount,
 * reformats on language switch, and rolls over at Guadeloupe
 * midnight if the page stays open.
 */
export function useReportToday(lang: Lang): string {
  const [label, setLabel] = useState('');
  useEffect(() => {
    const update = () => setLabel(formatReportDate(new Date(), lang));
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [lang]);
  return label;
}
