'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { youtubeThumbnailFallbackUrl } from '@/lib/youtube-utils';
import { VideoModal } from './VideoModal';

// Card import removed — thumbnail is standalone rounded, channel info below

interface YouTubePlayerProps {
  videoId: string;
  title: string;
  thumbnail: string;
  channelTitle?: string;
  isShort?: boolean;
  /** Masonry tile aspect (Pinterest layout); defaults by isShort. */
  aspectClass?: string;
}

/**
 * YouTube video card — clean thumbnail + channel info below, like YouTube.
 *
 * - **Hover**: after a brief delay, loads & plays the video muted
 * - **Click**: opens full-screen modal with sound
 */
export function YouTubePlayer({
  videoId,
  title,
  thumbnail,
  channelTitle,
  isShort: propIsShort,
  aspectClass,
}: YouTubePlayerProps) {
  const [hoverPlaying, setHoverPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const isShort = propIsShort ?? false;
  // Full-bleed thumbnail: primary is the true-aspect variant (hq720 /
  // oar2, no baked-in bars). If YouTube has no such variant it 404s and
  // we fall back to the 4:3 sddefault, zoom-cropped so its black bars
  // are pushed out of the tile (see className below).
  const [thumbSrc, setThumbSrc] = useState(thumbnail);
  const [usingFallbackThumb, setUsingFallbackThumb] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setThumbSrc(thumbnail);
    setUsingFallbackThumb(false);
  }, [thumbnail, videoId]);

  const handleThumbError = useCallback(() => {
    setThumbSrc((current) => {
      const fallback = youtubeThumbnailFallbackUrl(videoId);
      if (current === fallback) return current;
      setUsingFallbackThumb(true);
      return fallback;
    });
  }, [videoId]);

  const clearTimer = useCallback(() => {
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  }, []);

  const handleMouseEnter = useCallback(() => {
    clearTimer();
    hoverTimer.current = setTimeout(() => {
      setHoverPlaying(true);
      setHasInteracted(true);
    }, 300);
  }, [clearTimer]);

  const handleMouseLeave = useCallback(() => {
    clearTimer();
    setHoverPlaying(false);
  }, [clearTimer]);

  const handleClick = useCallback(() => {
    setShowModal(true);
  }, []);

  return (
    <>
      <div
        className="group cursor-pointer"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      >
        {/* ─── Video / Thumbnail — natural ratio container ─── */}
        {/* Pinterest masonry tile: aspect varies per tile, object-cover
            handles the gentle crop. */}
        <div
          className={cn(
            'relative w-full bg-black rounded-2xl overflow-hidden shadow-sm group-hover:shadow-lg group-hover:-translate-y-0.5',
            aspectClass ?? (isShort ? 'aspect-[9/16]' : 'aspect-video'),
            'ring-1 ring-border/40 group-hover:ring-primary/40 transition-all duration-300'
          )}
        >
          {hoverPlaying ? (
            <>
              <iframe
                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${soundEnabled ? '0' : '1'}&controls=0&modbranding=1&rel=0&showinfo=0&playsinline=1`}
                className="absolute inset-0 w-full h-full pointer-events-none"
                allow="autoplay; encrypted-media"
                title={title}
              />
              {/* Sound toggle */}
              <button
                onClick={(e) => { e.stopPropagation(); setSoundEnabled(!soundEnabled); }}
                className="absolute bottom-2 right-2 z-10 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition-colors pointer-events-auto"
                aria-label={soundEnabled ? 'Mute' : 'Unmute'}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {soundEnabled ? (
                    <>
                      <path d="M11 5 6 9H2v6h4l5 4V5z" />
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                    </>
                  ) : (
                    <>
                      <path d="M11 5 6 9H2v6h4l5 4V5z" />
                      <path d="M22 9l-6 6M16 9l6 6" />
                    </>
                  )}
                </svg>
              </button>
            </>
          ) : (
            <>
              <Image
                src={thumbSrc}
                alt={title}
                fill
                onError={handleThumbError}
                className={cn(
                  'object-cover object-center transition-transform duration-500',
                  // sddefault fallback is a 4:3 canvas: landscape frames
                  // occupy the middle 75% of its height, Shorts the
                  // middle ~42% of its width. Zoom-crop past the bars
                  // so the photo still bleeds edge to edge.
                  usingFallbackThumb
                    ? isShort
                      ? 'scale-[1.45] group-hover:scale-[1.52]'
                      : 'scale-[1.34] group-hover:scale-[1.41]'
                    : 'group-hover:scale-105'
                )}
                sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
              />

              {/* Gradient overlay for title readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />

              {/* Title overlay */}
              <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
                <p className="text-sm text-white font-medium line-clamp-2 drop-shadow-lg">
                  {title}
                </p>
                {channelTitle && (
                  <p className="text-[11px] text-white/70 line-clamp-1 drop-shadow-lg">
                    {channelTitle}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

      </div>

      {/* ─── Full-screen modal ─── */}
      {showModal && (
        <VideoModal
          videoId={videoId}
          title={title}
          isShort={isShort}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
