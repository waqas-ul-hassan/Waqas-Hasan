import { useEffect, useState } from 'react';

const videoAvailabilityCache = new Map<string, boolean>();

/**
 * Checks whether a local campaign or reel MP4 file is actually served as a
 * video asset (not Vite's HTML SPA fallback). Also respects
 * `prefers-reduced-motion: reduce` so videos pause/fall back gracefully.
 */
export function useVideoAvailable(videoSrc?: string): {
  canPlayVideo: boolean;
  prefersReducedMotion: boolean;
} {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean>(() =>
    videoSrc ? Boolean(videoAvailabilityCache.get(videoSrc)) : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!videoSrc) {
      setIsAvailable(false);
      return;
    }

    if (videoAvailabilityCache.has(videoSrc)) {
      setIsAvailable(Boolean(videoAvailabilityCache.get(videoSrc)));
      return;
    }

    let cancelled = false;
    fetch(videoSrc, { method: 'HEAD' })
      .then((res) => {
        const contentType = res.headers.get('content-type') ?? '';
        const ok = res.ok && contentType.toLowerCase().startsWith('video/');
        videoAvailabilityCache.set(videoSrc, ok);
        if (!cancelled) setIsAvailable(ok);
      })
      .catch(() => {
        videoAvailabilityCache.set(videoSrc, false);
        if (!cancelled) setIsAvailable(false);
      });

    return () => {
      cancelled = true;
    };
  }, [videoSrc]);

  return {
    canPlayVideo: isAvailable && !prefersReducedMotion,
    prefersReducedMotion,
  };
}
