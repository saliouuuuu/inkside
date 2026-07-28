import { useEffect, useRef } from 'react';
import { PLACEHOLDER_NOTE, STUDIO, TOOL_MACHINE } from '../assets';
import { subscribe } from '../lib/scroll';
import { usePrefersReducedMotion, useRevealOnScroll } from '../lib/hooks';

/**
 * A held beat between the philosophy and the stories: its own screen, on its own
 * gradient, with the wordmark ghosted across the full width and the machine
 * standing in front of it.
 *
 * The word is set at the size of the panel rather than at a type size — it is
 * closer to a texture than to a headline, which is why it is `aria-hidden` and
 * the readable line lives underneath it.
 */
export default function Statement() {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLSpanElement | null>(null);
  const toolRef = useRef<HTMLImageElement | null>(null);
  const copyRef = useRevealOnScroll<HTMLDivElement>();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || reducedMotion) return;

    // The word and the machine travel at different rates as the panel crosses
    // the viewport, which is what gives the screen its depth — the machine
    // reads as standing well in front of the lettering.
    return subscribe(
      panel,
      (p) => {
        const t = p * 2 - 1; // -1 .. 1 across the pass
        if (wordRef.current) {
          wordRef.current.style.transform = `translate3d(${(-t * 5).toFixed(2)}%, 0, 0)`;
        }
        if (toolRef.current) {
          toolRef.current.style.transform = `translate3d(${(t * 3.5).toFixed(2)}%, ${(t * -2).toFixed(2)}%, 0) rotate(-7deg)`;
        }
      },
      { startAt: 1.1, endAt: -0.2 },
    );
  }, [reducedMotion]);

  return (
    <section
      ref={panelRef}
      aria-label="InkSide"
      className="relative flex min-h-[92vh] items-center overflow-hidden py-16"
    >
      {/* This screen gets its own light: a bronze bloom rising from the floor,
          separate from the page-wide aurora, so the panel reads as a room of
          its own rather than more of the same wall. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 118%, rgba(201,151,79,0.20) 0%, rgba(201,151,79,0.06) 34%, rgba(5,5,5,0) 70%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-7xl px-5 lg:px-10">
        {/* Ghost wordmark. */}
        <span
          ref={wordRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-serif-i leading-none text-bone/[0.07]"
          style={{ fontSize: 'clamp(5rem, 25vw, 24rem)', willChange: 'transform' }}
        >
          InkSide
        </span>

        {/* Machine, in front of the word. */}
        <div className="relative flex justify-center">
          {TOOL_MACHINE ? (
            <img
              ref={toolRef}
              src={TOOL_MACHINE}
              alt=""
              aria-hidden="true"
              loading="lazy"
              // Has to fit the panel with the copy below it: at 820px the stack
              // ran taller than the screen and overflow-hidden sheared the top
              // off the machine.
              className="mono w-[72%] max-w-[660px]"
              style={{
                transform: 'rotate(-7deg)',
                willChange: 'transform',
                filter:
                  'grayscale(1) contrast(1.1) drop-shadow(0 0 60px rgba(201,151,79,0.28)) drop-shadow(0 40px 70px rgba(0,0,0,0.95))',
              }}
            />
          ) : (
            <span className="font-mono text-[10px] tracking-[0.08em] text-muted">
              {PLACEHOLDER_NOTE}
            </span>
          )}
        </div>

        {/* The readable line. */}
        {/* Eyebrow is the real address; the line under it is studio copy, and
            it deliberately asserts nothing checkable — no founding year, no
            count of artists, nothing we would be inventing on their behalf. */}
        <div ref={copyRef} className="fade-up relative mt-10 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-bronze">
            {STUDIO.street} — Cuneo
          </p>
          <p className="mx-auto mt-5 max-w-[30ch] font-serif-i text-3xl leading-tight text-bone sm:text-4xl md:text-5xl">
            Il tempo che serve, non quello che conviene.
          </p>
        </div>
      </div>
    </section>
  );
}
