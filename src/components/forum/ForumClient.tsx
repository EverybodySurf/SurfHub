'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { MessageSquare, Pin, Send, Trash2, Waves } from 'lucide-react';
import { FORUM_TOPICS, type ForumThread, type ForumTopicId } from '@/lib/forum-topics';
import { cn } from '@/lib/utils';
import { localeFor, translate, useLanguage, type I18nKey, type Lang } from '@/lib/i18n';

/**
 * Forum MVP (Luis, 2026-12-28): speak your truth. Seeded topics,
 * threads + replies, name + message — no account wall. Admin
 * pin/delete appears after entering the admin key (server-gated by
 * FORUM_ADMIN_KEY; disabled until Luis sets it in Vercel).
 */

const inputClass =
  'w-full rounded-xl bg-muted/60 px-3.5 py-2.5 text-sm outline-none transition-all placeholder:text-muted-foreground/60 focus:bg-muted/80 focus:ring-2 focus:ring-teal-400/50 focus:ring-inset';

function timeAgo(iso: string, lang: Lang = 'en'): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return translate(lang, 'forum.justNow');
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(localeFor(lang));
}

export function ForumClient() {
  const { lang, t: tr } = useLanguage();
  const [threads, setThreads] = useState<ForumThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [topicFilter, setTopicFilter] = useState<ForumTopicId | 'all'>('all');
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [adminEnabled, setAdminEnabled] = useState(false);

  // New thread form
  const [formTopic, setFormTopic] = useState<ForumTopicId>('conditions');
  const [formTitle, setFormTitle] = useState('');
  const [formBody, setFormBody] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [posting, setPosting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Reply form (per open thread)
  const [replyBody, setReplyBody] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/forum', { cache: 'no-store' });
      if (!res.ok) throw new Error(`API responded with ${res.status}`);
      const data = await res.json();
      setThreads(Array.isArray(data.threads) ? data.threads : []);
      setAdminEnabled(!!data.adminEnabled);
      setLoadError(null);
    } catch {
      setLoadError(tr('forum.loadError'));
    } finally {
      setLoading(false);
    }
  }, [tr]);

  useEffect(() => {
    setName(localStorage.getItem('surfhub-forum-name') || '');
    setAdminKey(sessionStorage.getItem('surfhub-forum-admin') || '');
    void load();
  }, [load]);

  const rememberName = (value: string) => {
    setName(value);
    localStorage.setItem('surfhub-forum-name', value);
  };

  const visibleThreads = useMemo(
    () => threads.filter((t) => topicFilter === 'all' || t.topic === topicFilter),
    [threads, topicFilter]
  );

  const post = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/forum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Posting failed — try again');
    return data;
  };

  const submitThread = async (e: React.FormEvent) => {
    e.preventDefault();
    setPosting(true);
    setFormError(null);
    try {
      const data = await post({
        action: 'thread', topic: formTopic, title: formTitle,
        body: formBody, name, website: honeypot,
      });
      setFormTitle('');
      setFormBody('');
      await load();
      if (data.thread?.id) setOpenThreadId(data.thread.id);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Posting failed');
    } finally {
      setPosting(false);
    }
  };

  const submitReply = async (e: React.FormEvent, threadId: string) => {
    e.preventDefault();
    setReplyError(null);
    try {
      await post({ action: 'reply', threadId, body: replyBody, name, website: honeypot });
      setReplyBody('');
      await load();
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Reply failed');
    }
  };

  const adminAction = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/forum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forum-admin-key': adminKey },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      alert(data.error || 'Admin action failed');
      return;
    }
    await load();
  };

  const enableAdmin = () => {
    const key = window.prompt('Admin key (FORUM_ADMIN_KEY):');
    if (key) {
      setAdminKey(key);
      sessionStorage.setItem('surfhub-forum-admin', key);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-24 sm:px-6">
      <header className="text-center">
        <Waves className="mx-auto h-10 w-10 text-teal-400" aria-hidden />
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight">{tr('forum.pageTitle')}</h1>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          {tr('forum.headerIntro')}{' '}
          <Link href="/guide" className="font-medium text-primary hover:underline">
            {tr('forum.guideLink')}
          </Link>{' '}
          {tr('forum.first')}
        </p>
      </header>

      {/* Topic filter */}
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <button
          onClick={() => setTopicFilter('all')}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
            topicFilter === 'all'
              ? 'bg-teal-500 text-white'
              : 'bg-muted/70 text-muted-foreground hover:text-foreground'
          )}
        >
          {tr('forum.allTopics')}
        </button>
        {FORUM_TOPICS.map((topic) => (
          <button
            key={topic.id}
            onClick={() => setTopicFilter(topic.id)}
            title={topic.blurb}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
              topicFilter === topic.id
                ? 'bg-teal-500 text-white'
                : 'bg-muted/70 text-muted-foreground hover:text-foreground'
            )}
          >
            {tr(`topic.${topic.id}` as I18nKey)}
          </button>
        ))}
      </div>
      {topicFilter !== 'all' && (
        <p className="mt-3 text-center text-sm text-muted-foreground">
          {FORUM_TOPICS.find((t) => t.id === topicFilter)?.blurb}
        </p>
      )}

      {/* New thread */}
      <form
        onSubmit={submitThread}
        className="mt-8 space-y-3 rounded-2xl border bg-card p-5 shadow-sm"
      >
        <h2 className="font-bold">{tr('forum.startThread')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={name}
            onChange={(e) => rememberName(e.target.value)}
            placeholder={tr('forum.yourName')}
            maxLength={40}
            required
            aria-label={tr('forum.yourName')}
            className={inputClass}
          />
          <select
            value={formTopic}
            onChange={(e) => setFormTopic(e.target.value as ForumTopicId)}
            aria-label={tr('forum.topic')}
            className={inputClass}
          >
            {FORUM_TOPICS.map((topic) => (
              <option key={topic.id} value={topic.id}>{tr(`topic.${topic.id}` as I18nKey)}</option>
            ))}
          </select>
        </div>
        <input
          value={formTitle}
          onChange={(e) => setFormTitle(e.target.value)}
          placeholder={tr('forum.threadTitlePlaceholder')}
          maxLength={120}
          required
          aria-label={tr('forum.threadTitle')}
          className={inputClass}
        />
        <textarea
          value={formBody}
          onChange={(e) => setFormBody(e.target.value)}
          placeholder={tr('forum.messagePlaceholder')}
          maxLength={2000}
          required
          rows={3}
          aria-label={tr('forum.message')}
          className={inputClass}
        />
        {/* Honeypot — humans never see or fill this */}
        <input
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="hidden"
        />
        {formError && <p className="text-sm text-red-500" role="alert">{formError}</p>}
        <button
          type="submit"
          disabled={posting}
          className="inline-flex items-center gap-2 rounded-full bg-teal-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-600 disabled:opacity-60"
        >
          <Send className="h-4 w-4" /> {posting ? tr('forum.posting') : tr('forum.postThread')}
        </button>
      </form>

      {/* Threads */}
      <section className="mt-8 space-y-3">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">{tr('forum.loadingConversation')}</p>
        ) : loadError ? (
          <p className="py-10 text-center text-sm text-red-500" role="alert">{loadError}</p>
        ) : visibleThreads.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {tr('forum.empty')}
          </p>
        ) : (
          visibleThreads.map((thread) => {
            const open = openThreadId === thread.id;
            const topic = FORUM_TOPICS.find((t) => t.id === thread.topic);
            return (
              <article key={thread.id} className="rounded-2xl border bg-card shadow-sm">
                <button
                  onClick={() => setOpenThreadId(open ? null : thread.id)}
                  className="w-full px-5 py-4 text-left"
                  aria-expanded={open}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold leading-snug">
                      {thread.pinned && (
                        <Pin className="mr-1.5 inline h-3.5 w-3.5 text-teal-500" aria-label={tr('forum.pinned')} />
                      )}
                      {thread.title}
                    </h3>
                    <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                      <MessageSquare className="h-3.5 w-3.5" /> {thread.replies.length}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {topic ? tr(`topic.${topic.id}` as I18nKey) : ''} · {thread.name} · {timeAgo(thread.createdAt, lang)}
                  </p>
                  {!open && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{thread.body}</p>
                  )}
                </button>

                {open && (
                  <div className="border-t px-5 py-4">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{thread.body}</p>
                    {thread.topic === 'spot-stories' && (
                      <p className="mt-3 text-xs text-muted-foreground">
                        Stories shared here feed the living archive in the{' '}
                        <Link href="/guide" className="font-medium text-primary hover:underline">
                          Social Surf Guide
                        </Link>.
                      </p>
                    )}

                    {adminKey && (
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => adminAction({ action: 'pin', threadId: thread.id })}
                          className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs font-medium hover:bg-muted/80"
                        >
                          <Pin className="h-3 w-3" /> {thread.pinned ? 'Unpin' : 'Pin'}
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Delete this thread?')) {
                              void adminAction({ action: 'deleteThread', threadId: thread.id });
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-3 w-3" /> Delete thread
                        </button>
                      </div>
                    )}

                    {thread.replies.length > 0 && (
                      <ul className="mt-4 space-y-3">
                        {thread.replies.map((reply) => (
                          <li key={reply.id} className="rounded-xl bg-muted/50 px-4 py-3">
                            <p className="text-xs font-semibold">
                              {reply.name}{' '}
                              <span className="font-normal text-muted-foreground">
                                · {timeAgo(reply.createdAt, lang)}
                              </span>
                            </p>
                            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{reply.body}</p>
                            {adminKey && (
                              <button
                                onClick={() => adminAction({ action: 'deleteReply', threadId: thread.id, replyId: reply.id })}
                                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                              >
                                <Trash2 className="h-3 w-3" /> Delete reply
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}

                    <form onSubmit={(e) => submitReply(e, thread.id)} className="mt-4 space-y-2">
                      <textarea
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder={name ? tr('forum.replyAs', { name }) : tr('forum.replyNeedName')}
                        maxLength={1000}
                        required
                        rows={2}
                        aria-label={tr('forum.replyAria')}
                        className={inputClass}
                      />
                      {replyError && <p className="text-sm text-red-500" role="alert">{replyError}</p>}
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-600"
                      >
                        <Send className="h-3.5 w-3.5" /> {tr('forum.replyAria')}
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>

      <footer className="mt-10 text-center text-xs text-muted-foreground">
        <p>{tr('forum.footer')}</p>
        {adminEnabled && !adminKey && (
          <button onClick={enableAdmin} className="mt-2 underline-offset-2 hover:underline">
            Admin
          </button>
        )}
        {adminKey && <p className="mt-2">Admin mode on — pin/delete controls visible.</p>}
      </footer>
    </div>
  );
}
