import { useEffect, useRef, type ReactNode } from 'react';
import { subscribe } from '../lib/scroll';
import { usePrefersReducedMotion } from '../lib/hooks';

type Props = {
  children: ReactNode;
  className?: string;
  /** Delay this line behind the ones above it, 0..1 of the shared progress. */
  stagger?: number;
  /** Drive from a load animation instead of scroll — used by the hero. */
  onLoad?: boolean;
  as?: 'span' | 'div';
};

/**
 * A line of type that gets laid down left to right rather than fading in — the
 * mask edge reads as the needle passing over it. See `.ink-line` in index.css.
 */
export default function InkText({
  children,
  className = '',
  stagger = 0,
  onLoad = false,
  as = 'span',
}: Props) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reducedMotion) {
      el.style.setProperty('--ink-p', '100%');
      return;
    }

    // Each line finishes within its own slice of the run, so lines land in
    // sequence off one shared progress value.
    const apply = (p: number) => {
      const local = Math.max(0, Math.min(1, (p - stagger) / Math.max(0.05, 1 - stagger)));
      el.style.setProperty('--ink-p', `${(local * 100).toFixed(1)}%`);
    };

    if (onLoad) {
      const started = performance.now();
      const DURATION = 1500;
      let raf = 0;
      const step = (now: number) => {
        const t = Math.min(1, (now - started) / DURATION);
        // Same easing curve as the rest of the page's entrances.
        apply(1 - Math.pow(1 - t, 3));
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    }

    // Finishes well before the line reaches the middle of the screen: a
    // headline that is still half-drawn once you have stopped scrolling reads
    // as broken rather than as an effect.
    return subscribe(el, apply, { startAt: 0.95, endAt: 0.68 });
  }, [reducedMotion, stagger, onLoad]);

  const Tag = as;
  return (
    <Tag ref={ref as never} className={`ink-line ${className}`}>
      {children}
    </Tag>
  );
}
