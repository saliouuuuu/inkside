import { useEffect, useRef, useState } from 'react';
import RevealLayer from './RevealLayer';
import { HERO_BASE, HERO_REVEAL, PLACEHOLDER_NOTE, STUDIO } from '../assets';
import { useHasHover, usePrefersReducedMotion } from '../lib/hooks';

const SPOTLIGHT_R = 220;

/**
 * 220px is the reference radius. Narrow viewports shrink it so the spotlight
 * never swallows the whole hero; wide ones grow it a little, because at 1440+
 * a fixed 220 reads as a keyhole lost in the middle of the screen.
 */
const radiusFor = (viewportWidth: number) =>
  Math.min(viewportWidth * 0.5, Math.max(SPOTLIGHT_R, viewportWidth * 0.2));

/** Mobile: the spotlight walks this diagonal as the hero scrolls past. */
const PATH_FROM = { x: 0.2, y: 0.3 };
const PATH_TO = { x: 0.8, y: 0.7 };

const LERP = 0.1;

/** Paper-toned glow that keeps ink type legible over the revealed photograph. */
const HALO = '0 0 18px rgba(243,238,228,0.9), 0 0 46px rgba(243,238,228,0.75)';

export default function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [spotlight, setSpotlight] = useState({ x: 0, y: 0 });

  const hasHover = useHasHover();
  const reducedMotion = usePrefersReducedMotion();

  /* ---- Track the hero's own box; the reveal canvas is sized off this. ---- */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    // ResizeObserver rather than window.resize: on mobile this section is not
    // locked to the viewport, so it can change size without the window doing so
    // (URL bar collapse, orientation change, font swap reflow).
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ width, height });
      setSpotlight((prev) =>
        prev.x === 0 && prev.y === 0 ? { x: width / 2, y: height / 2 } : prev,
      );
    });

    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---- Desktop: lerp toward the raw mouse position. ---- */
  useEffect(() => {
    if (reducedMotion || !hasHover) return;
    const el = sectionRef.current;
    if (!el) return;

    const rect = () => el.getBoundingClientRect();
    const mouse = { x: box.width / 2, y: box.height / 2 };
    const smooth = { x: mouse.x, y: mouse.y };
    let frame = 0;

    const onMouseMove = (e: MouseEvent) => {
      const r = rect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };

    const tick = () => {
      smooth.x += (mouse.x - smooth.x) * LERP;
      smooth.y += (mouse.y - smooth.y) * LERP;
      setSpotlight({ x: smooth.x, y: smooth.y });
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove);
    frame = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(frame);
    };
  }, [hasHover, reducedMotion, box.width, box.height]);

  /* ---- Touch: derive the spotlight from scroll progress through the hero. ---- */
  useEffect(() => {
    if (reducedMotion || hasHover) return;
    const el = sectionRef.current;
    if (!el) return;

    let visible = false;
    let frame = 0;
    let queued = false;
    let target = 0;
    let smooth = 0;

    const readProgress = () => {
      const r = el.getBoundingClientRect();
      if (r.height === 0) return;
      // 0 when the hero's top is at the viewport top, 1 once it has scrolled
      // its full height past it.
      target = Math.min(1, Math.max(0, -r.top / r.height));
    };

    const tick = () => {
      smooth += (target - smooth) * LERP;
      const r = el.getBoundingClientRect();
      setSpotlight({
        x: (PATH_FROM.x + (PATH_TO.x - PATH_FROM.x) * smooth) * r.width,
        y: (PATH_FROM.y + (PATH_TO.y - PATH_FROM.y) * smooth) * r.height,
      });

      // Keep animating while the easing is still catching up, even if scrolling
      // has stopped.
      if (visible && Math.abs(target - smooth) > 0.0005) {
        frame = requestAnimationFrame(tick);
      } else {
        queued = false;
        if (visible) smooth = target;
      }
    };

    // Scroll events are only ever used to *schedule* a frame, never to do work.
    const onScroll = () => {
      readProgress();
      if (!queued && visible) {
        queued = true;
        frame = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) onScroll();
      },
      { threshold: 0 },
    );

    io.observe(el);
    readProgress();
    smooth = target;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [hasHover, reducedMotion]);

  const radius = radiusFor(box.width || 1024);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden h-screen"
      style={{ height: '100dvh' }}
    >
      {/* 1. Base layer — the "before" surface. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-center bg-cover bg-no-repeat z-10 bg-paper-dim"
        style={HERO_BASE ? { backgroundImage: `url(${HERO_BASE})` } : undefined}
      >
        {!HERO_BASE && (
          // Top-left, clear of the meta bar that runs along the bottom edge.
          <span className="absolute left-5 top-5 font-mono text-[10px] tracking-[0.08em] text-muted">
            {PLACEHOLDER_NOTE}
          </span>
        )}
      </div>

      {/* 2. Reveal layer — the ink, masked to the spotlight. */}
      {reducedMotion ? (
        // Reduced motion: no tracking at all, just show the finished piece.
        <div
          aria-hidden="true"
          className="absolute inset-0 z-30 pointer-events-none"
          style={{ animation: 'heroReveal 0.6s ease forwards' }}
        >
          <div
            className="absolute inset-0 bg-center bg-cover bg-no-repeat"
            style={{
              backgroundImage: HERO_REVEAL ? `url(${HERO_REVEAL})` : undefined,
              backgroundColor: HERO_REVEAL ? undefined : '#EAE3D3',
            }}
          />
          {/* With the whole photograph exposed there is no paper left behind
              the type, and the halo alone can't carry ink over a dark tattoo.
              This paper scrim restores the contrast, heaviest at the two edges
              where the type actually sits and lightest across the middle so the
              piece itself still reads. */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(243,238,228,0.88) 0%, rgba(243,238,228,0.5) 38%, rgba(243,238,228,0.5) 58%, rgba(243,238,228,0.92) 100%)',
            }}
          />
        </div>
      ) : (
        <RevealLayer
          image={HERO_REVEAL}
          x={spotlight.x}
          y={spotlight.y}
          radius={radius}
          width={box.width}
          height={box.height}
        />
      )}

      {/* 3. Heading.
          Contrast: the brief offered `mix-blend-mode: difference` with white
          text or an ink-coloured shadow, and asked which tested cleaner. It's
          the shadow — comfortably. Difference is fine while the type sits over
          the paper base, but the moment the spotlight crosses it the skin tones
          of the photo invert to a steel cyan: legible, but a colour that exists
          nowhere in the palette and reads as a rendering fault rather than an
          effect. Ink type over a soft paper halo holds the same near-black in
          both states, stays inside the token set, and separates cleanly from
          the dark ink of the tattoo underneath. */}
      <h1
        data-heading
        className="absolute top-[14%] left-0 right-0 flex flex-col items-center text-center px-5 pointer-events-none z-50"
        style={{ textShadow: HALO }}
      >
        {/* The studio's name is what a screen reader needs first; the slogan is
            the visible headline. Both live in the one h1 rather than hiding the
            slogan from assistive tech behind an sr-only substitute. */}
        <span className="sr-only">InkSide, studio di tatuaggi a Cuneo — </span>
        <span
          className="hero-anim hero-reveal font-serif-i text-5xl sm:text-7xl md:text-8xl leading-[0.95] text-ink"
          style={{ animationDelay: '0.2s' }}
        >
          Il segno resta.
        </span>
        <span
          className="hero-anim hero-reveal font-serif text-5xl sm:text-7xl md:text-8xl leading-[0.95] -mt-1 text-ink"
          style={{ animationDelay: '0.4s' }}
        >
          Il resto è dettaglio.
        </span>
      </h1>

      {/* 5. CTA row. */}
      <div
        className="hero-anim hero-reveal absolute left-0 right-0 bottom-24 sm:bottom-28 z-50 flex flex-wrap items-center justify-center gap-3 px-5"
        style={{ animationDelay: '0.75s' }}
      >
        <a
          href={STUDIO.phoneHref}
          className="bg-ink text-paper px-6 py-3 text-sm tracking-wide transition-opacity hover:opacity-85"
        >
          Chiama lo studio
        </a>
        <a
          href="#portfolio"
          // The ghost button can end up sitting over the revealed photograph, so
          // it carries its own translucent paper ground rather than relying on
          // whatever happens to be behind it.
          className="border border-ink bg-paper/70 text-ink px-6 py-3 text-sm tracking-wide transition-colors hover:bg-ink hover:text-paper"
        >
          Guarda i lavori
        </a>
      </div>

      {/* 4. Meta bar. */}
      <div
        className="hero-anim hero-reveal absolute left-0 right-0 bottom-6 z-50 px-5 font-mono text-xs sm:text-sm text-ink"
        style={{ textShadow: HALO, animationDelay: '0.6s' }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-1 text-center sm:justify-between sm:text-left">
          <span>{STUDIO.name}</span>
          <span>
            {STUDIO.rating} — {STUDIO.reviews}
          </span>
          <span className="hidden sm:inline">
            {STUDIO.street}, {STUDIO.city}
          </span>
          <span>{STUDIO.phoneDisplay}</span>
        </div>
      </div>
    </section>
  );
}
