'use client';

/**
 * Community callouts (Luis, 2026-12-30): the spot/event/story invite
 * belongs under the forum; the feed gets its own invite for creators
 * to display their social account. Both route to the forum, where
 * people can introduce themselves and submit their details.
 */
import Link from 'next/link';
import { ArrowRight, AtSign, MapPin } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export function CommunityCallout({ variant }: { variant: 'forum' | 'feed' }) {
  const { t } = useLanguage();
  const Icon = variant === 'forum' ? MapPin : AtSign;

  return (
    <div className="mx-auto mt-8 max-w-6xl rounded-3xl border border-teal-500/20 bg-gradient-to-br from-teal-500/10 via-cyan-500/5 to-transparent px-5 py-6 text-center shadow-sm sm:px-8">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-300">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-lg font-bold tracking-tight sm:text-xl">
        {t(variant === 'forum' ? 'callout.forum.title' : 'callout.feed.title')}
      </h3>
      <p className="mx-auto mt-1.5 max-w-xl text-sm text-muted-foreground">
        {t(variant === 'forum' ? 'callout.forum.body' : 'callout.feed.body')}
      </p>
      <Link
        href="/forum"
        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background shadow transition hover:opacity-85"
      >
        {t(variant === 'forum' ? 'callout.forum.cta' : 'callout.feed.cta')}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
