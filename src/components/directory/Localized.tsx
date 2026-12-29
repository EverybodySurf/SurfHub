'use client';

// Localized directory content (Luis, 2026-12-29: go global) — story,
// detail, image note and fact values follow the site language with
// English fallback. Data comes through the one door in lib/directory.
import { useLanguage } from '@/lib/i18n';
import type { DirectoryEntry } from '@/lib/directory';

export function LocalizedStory({ entry, className }: { entry: DirectoryEntry; className?: string }) {
  const { lang } = useLanguage();
  return <p className={className}>{entry.storyI18n[lang] ?? entry.story}</p>;
}

export function LocalizedDetail({ entry }: { entry: DirectoryEntry }) {
  const { lang } = useLanguage();
  const detail = entry.detailI18n[lang] ?? entry.detail;
  const story = entry.storyI18n[lang] ?? entry.story;
  if (!detail || detail === story) return null;
  return <p className="mt-4 leading-relaxed">{detail}</p>;
}

export function LocalizedImageNote({ entry }: { entry: DirectoryEntry }) {
  const { lang } = useLanguage();
  const note = entry.imageNoteI18n?.[lang] ?? entry.imageNote;
  if (!note) return null;
  return <p className="mt-1 text-xs text-muted-foreground">{note}</p>;
}

export function LocalizedFactValue({ fact }: { fact: DirectoryEntry['facts'][number] }) {
  const { lang } = useLanguage();
  return <>{fact.valueI18n?.[lang] ?? fact.value}</>;
}
