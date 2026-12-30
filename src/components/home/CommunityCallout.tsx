'use client';

/**
 * Community callouts (Luis, 2026-12-30): the spot/event/story invite
 * belongs under the forum; the feed gets its own invite for creators
 * to display their social account. Both route to the forum, where
 * people can introduce themselves and submit their details.
 *
 * Styling is the original simple treatment Luis liked — centered
 * muted line + small primary link — restored 2026-12-30 after the
 * teal gradient card version.
 */
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';

export function CommunityCallout({ variant }: { variant: 'forum' | 'feed' }) {
  const { t } = useLanguage();

  return (
    <div className="mt-8 text-center">
      <p className="text-sm text-muted-foreground mb-2">
        {t(variant === 'forum' ? 'callout.forum.title' : 'callout.feed.title')}
      </p>
      <Link href="/forum" className="text-primary hover:text-primary/80 text-xs transition-colors">
        {t(variant === 'forum' ? 'callout.forum.cta' : 'callout.feed.cta')} →
      </Link>
    </div>
  );
}
