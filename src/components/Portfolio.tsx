import { useEffect, useRef } from 'react';
import { PLACEHOLDER_NOTE, PORTFOLIO_IMAGES } from '../assets';
import { usePrefersReducedMotion, useRevealOnScroll } from '../lib/hooks';

export default function Portfolio() {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const headingRef = useRevealOnScroll<HTMLDivElement>();

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-card]'));

    if (reducedMotion) {
      for (const card of cards) card.style.transform = '';
      return;
    }

    // One listener and one RAF for the whole grid — never one per card.
    const lastScale = new WeakMap<HTMLElement, number>();
    let frame = 0;
    let queued = false;

    const tick = () => {
      queued = false;
      const vh = window.innerHeight;

      for (const card of cards) {
        const { top, bottom } = card.getBoundingClientRect();

        const enter = Math.min(1, (vh - top) / (vh * 0.5));
        const exit = Math.min(1, bottom / (vh * 0.35));
        const scale = Math.max(0, Math.min(enter, exit));

        // Rounded before comparing: sub-pixel churn would otherwise write a
        // new transform on every single frame and defeat the check.
        const next = Math.round(scale * 1000) / 1000;
        if (lastScale.get(card) === next) continue;

        lastScale.set(card, next);
        card.style.transform = `scale(${next})`;
      }
    };

    const schedule = () => {
      if (queued) return;
      queued = true;
      frame = requestAnimationFrame(tick);
    };

    tick();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  return (
    <section id="portfolio" className="bg-paper py-24 lg:py-32">
      <div ref={headingRef} className="fade-up mx-auto max-w-6xl px-5 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-line">Portfolio</p>
        <h2 className="mt-4 max-w-[20ch] font-serif-i text-3xl leading-tight sm:text-4xl md:text-5xl">
          Quello che esce dallo studio.
        </h2>
      </div>

      {/* The hairline colour lives on the grid itself and is only ever seen
          through the 2px gaps — hence the separate padding wrapper. */}
      <div className="mx-auto mt-12 max-w-6xl px-5 lg:px-10">
        <div ref={gridRef} className="grid grid-cols-2 gap-[2px] bg-hairline sm:grid-cols-3">
          {PORTFOLIO_IMAGES.map((image, i) => (
            // The cell keeps the paper tone and holds the aspect ratio; only the
            // frame inside it scales, so a card that has shrunk away leaves
            // paper behind rather than a slab of hairline colour.
            <div
              key={`${image.src ?? 'placeholder'}-${i}`}
              className="group relative aspect-[3/4] overflow-hidden bg-paper"
            >
              <figure
                data-card
                className="absolute inset-0 overflow-hidden bg-paper-dim"
                style={{ willChange: 'transform', transformOrigin: 'center' }}
              >
                {image.src ? (
                  <img
                    src={image.src}
                    alt={image.label}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center px-3 text-center font-mono text-[10px] tracking-[0.08em] text-muted">
                    {PLACEHOLDER_NOTE}
                  </span>
                )}

                <figcaption
                  className="pointer-events-none absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink/70 to-transparent p-3 font-mono text-[10px] leading-tight tracking-[0.06em] text-paper
                             opacity-60 transition-opacity duration-300
                             md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
                >
                  {image.label}
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
