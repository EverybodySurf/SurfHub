'use client';

/**
 * Homepage forum teaser (Luis, 2026-12-29): after surf reports,
 * before the feed. Latest threads via the existing /api/forum door,
 * fetched lazily near the viewport. Full forum at /forum.
 */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Pin } from 'lucide-react';
import { FORUM_TOPICS, type ForumThread } from '@/lib/forum-topics';
import { useLanguage, type I18nKey } from '@/lib/i18n';

const topicKey = (id: string): I18nKey =>
  (`topic.${id}` as I18nKey);

export function HomeForumTeaser() {
  const { t: tr } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const [threads, setThreads] = useState<ForumThread[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        fetch('/api/forum')
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
          .then((d) => setThreads((d.threads ?? []).slice(0, 4)))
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
            {tr('forum.eyebrow')}
          </p>
          <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
            {tr('forum.title')}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
            {tr('forum.intro')}
          </p>
        </div>
        <Link
          href="/forum"
          className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background shadow transition hover:opacity-85"
        >
          {tr('forum.join')} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FORUM_TOPICS.map((t) => (
          <Link
            key={t.id}
            href="/forum"
            className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-semibold transition hover:bg-muted"
          >
            {tr(topicKey(t.id))}
          </Link>
        ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {error && (
          <Link href="/forum" className="rounded-3xl border border-border bg-muted/40 p-5 text-sm text-muted-foreground sm:col-span-2">
            {tr('forum.open')}
          </Link>
        )}
        {!error && (threads ?? Array.from({ length: 4 }, () => null)).map((t, i) => (
          <Link
            key={t?.id ?? i}
            href="/forum"
            className="group rounded-3xl border border-border bg-card p-5 shadow-sm transition hover:shadow-md"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-300">
              {t?.pinned && <Pin className="h-3.5 w-3.5" />}
              {t ? tr(topicKey(t.topic)) : tr('nav.forum')}
            </p>
            <h3 className="mt-1.5 font-bold leading-snug group-hover:underline">
              {t?.title ?? tr('forum.loadingThreads')}
            </h3>
            {t && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <MessageCircle className="h-3.5 w-3.5" />
                {t.replies.length} {t.replies.length === 1 ? tr('forum.reply') : tr('forum.replies')}
                {' · '}{tr('forum.by', { name: t.name })}
              </p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
