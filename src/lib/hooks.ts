import { useEffect, useRef, useState } from 'react';

/** Subscribes to a media query and re-renders when it flips. */
function useMediaQuery(query: string, initial = false): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? initial : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/**
 * True when the visitor has asked for reduced motion. Every animated mechanic
 * on this page checks this and falls back to static, fully-visible content.
 */
export const usePrefersReducedMotion = () =>
  useMediaQuery('(prefers-reduced-motion: reduce)');

/** True on devices with a real hovering pointer — gates the mouse spotlight. */
export const useHasHover = () => useMediaQuery('(hover: hover)');

/** True at >= 768px. Below it the scrollytelling camera is swapped for blocks. */
export const useIsDesktopWidth = () => useMediaQuery('(min-width: 768px)');

/**
 * Adds `is-visible` to a `.fade-up` element the first time it enters view.
 * Used by the static sections and the mobile story blocks.
 */
export function useRevealOnScroll<T extends HTMLElement>(rootMargin = '-12% 0px') {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('is-visible');
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);

  return ref;
}
