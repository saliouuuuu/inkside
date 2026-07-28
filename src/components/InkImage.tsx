import { useEffect, useRef } from 'react';
import { refreshScroll, subscribe } from '../lib/scroll';
import { usePrefersReducedMotion } from '../lib/hooks';
import { PLACEHOLDER_NOTE } from '../assets';

type Props = {
  src: string | null;
  /** Line-art companion generated from the same photo. */
  stencil: string | null;
  alt: string;
  className?: string;
  /** Tailwind aspect class for the frame, e.g. "aspect-[3/4]". */
  ratio?: string;
  /** Where in the viewport the sequence runs. */
  startAt?: number;
  endAt?: number;
  children?: React.ReactNode;
};

/**
 * A photograph that arrives the way the work itself does: the stencil is drawn
 * in first, top to bottom, then the real photograph fills in underneath it and
 * the lines lift away.
 *
 * Progress 0 ..0.55  stencil wipes in
 *          0.45..1   photograph fills
 *          0.62..1   stencil lifts
 */
export default function InkImage({
  src,
  stencil,
  alt,
  className = '',
  ratio = 'aspect-[3/4]',
  startAt,
  endAt,
  children,
}: Props) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const photoRef = useRef<HTMLImageElement | null>(null);
  const stencilRef = useRef<HTMLImageElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const frame = frameRef.current;
    const photo = photoRef.current;
    const line = stencilRef.current;
    if (!frame) return;

    if (reducedMotion) {
      if (photo) photo.style.opacity = '1';
      if (line) line.style.opacity = '0';
      return;
    }

    const apply = (p: number) => {
      if (line) {
        const wipe = Math.min(1, p / 0.55);
        line.style.setProperty('--wipe-p', `${(wipe * 100).toFixed(1)}%`);
        const lift = Math.max(0, Math.min(1, (p - 0.62) / 0.38));
        line.style.opacity = String(1 - lift);
      }
      if (photo) {
        const fill = Math.max(0, Math.min(1, (p - 0.45) / 0.55));
        photo.style.opacity = String(fill);
      }
    };

    apply(0);
    return subscribe(frame, apply, { startAt: startAt ?? 0.95, endAt: endAt ?? 0.45 });
  }, [reducedMotion, startAt, endAt]);

  return (
    <div ref={frameRef} className={`relative overflow-hidden rounded-card bg-concrete-hi ${ratio} ${className}`}>
      {src ? (
        <img
          ref={photoRef}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={refreshScroll}
          className="mono absolute inset-0 h-full w-full object-cover"
          style={{ opacity: 0 }}
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center px-3 text-center font-mono text-[10px] tracking-[0.08em] text-muted">
          {PLACEHOLDER_NOTE}
        </span>
      )}

      {stencil && (
        <img
          ref={stencilRef}
          src={stencil}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          onLoad={refreshScroll}
          className="stencil-wipe pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      )}

      {children}
    </div>
  );
}
