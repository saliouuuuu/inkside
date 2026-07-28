import { useEffect, useRef } from 'react';
import InkText from './InkText';
import { HERO_IMAGE, HERO_STENCIL, PLACEHOLDER_NOTE, STUDIO, TOOL_MACHINE } from '../assets';
import { useHasHover, usePrefersReducedMotion } from '../lib/hooks';

const NAV = [
  { href: '#filosofia', label: 'Filosofia' },
  { href: '#storie', label: 'Storie' },
  { href: '#portfolio', label: 'Portfolio' },
  { href: '#servizi', label: 'Servizi' },
  { href: '#contatti', label: 'Contatti' },
];

export default function Hero() {
  const photoRef = useRef<HTMLImageElement | null>(null);
  const stencilRef = useRef<HTMLImageElement | null>(null);
  const toolRef = useRef<HTMLImageElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const hasHover = useHasHover();

  /* ---- Load sequence: the stencil is drawn, then the photograph fills. ---- */
  useEffect(() => {
    const photo = photoRef.current;
    const line = stencilRef.current;

    if (reducedMotion) {
      if (photo) photo.style.opacity = '1';
      if (line) line.style.opacity = '0';
      return;
    }

    const DURATION = 2600;
    const started = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - started) / DURATION);
      const p = 1 - Math.pow(1 - t, 3);

      if (line) {
        line.style.setProperty('--wipe-p', `${Math.min(1, p / 0.5) * 100}%`);
        line.style.opacity = String(1 - Math.max(0, Math.min(1, (p - 0.55) / 0.45)));
      }
      if (photo) {
        photo.style.opacity = String(Math.max(0, Math.min(1, (p - 0.35) / 0.65)));
      }

      if (t < 1) raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  /* ---- The machine drifts against the pointer, so it reads as a real object
         sitting in front of the type rather than a sticker on it. ---- */
  useEffect(() => {
    if (reducedMotion || !hasHover) return;
    const tool = toolRef.current;
    if (!tool) return;

    const target = { x: 0, y: 0 };
    const smooth = { x: 0, y: 0 };
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * -34;
      target.y = (e.clientY / window.innerHeight - 0.5) * -22;
    };

    const tick = () => {
      smooth.x += (target.x - smooth.x) * 0.06;
      smooth.y += (target.y - smooth.y) * 0.06;
      // Must repeat the resting rotation — writing `transform` here replaces
      // the inline one wholesale.
      tool.style.transform = `translate3d(${smooth.x.toFixed(2)}px, ${smooth.y.toFixed(2)}px, 0) rotate(-9deg)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion, hasHover]);

  return (
    <section
      className="relative w-full overflow-hidden h-screen"
      style={{ height: '100dvh' }}
    >
      {/* Photograph, held well back so the type carries the frame. */}
      <div aria-hidden="true" className="absolute inset-0 z-0">
        {HERO_IMAGE ? (
          <>
            <img
              ref={photoRef}
              src={HERO_IMAGE}
              alt=""
              className="mono absolute inset-0 h-full w-full object-cover"
              style={{ opacity: 0 }}
            />
            {HERO_STENCIL && (
              <img
                ref={stencilRef}
                src={HERO_STENCIL}
                alt=""
                className="mono stencil-wipe absolute inset-0 h-full w-full object-cover opacity-70"
              />
            )}
          </>
        ) : (
          <span className="absolute left-5 top-24 font-mono text-[10px] tracking-[0.08em] text-muted">
            {PLACEHOLDER_NOTE}
          </span>
        )}
      </div>

      {/* Scrim: concrete reclaiming the photograph so the type stays first. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,5,5,0.9) 0%, rgba(5,5,5,0.6) 34%, rgba(5,5,5,0.68) 62%, rgba(5,5,5,0.97) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(5,5,5,0) 20%, rgba(5,5,5,0.55) 70%, rgba(5,5,5,0.92) 100%)',
        }}
      />

      {/* Top bar */}
      <header className="absolute inset-x-0 top-0 z-40 px-5 pt-6 lg:px-10 lg:pt-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6">
          <a
            href="#top"
            className="font-mono text-sm tracking-[0.22em] text-bone transition-colors hover:text-bronze"
          >
            INK<span className="text-bronze">SIDE</span>
          </a>
          <nav aria-label="Sezioni">
            <ul className="hidden items-center gap-7 md:flex">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-bone"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={STUDIO.phoneHref}
              className="glass rounded-pill px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-bronze md:hidden"
            >
              Chiama
            </a>
          </nav>
        </div>
        <div className="mx-auto mt-6 h-px max-w-7xl bg-bone/15" />
      </header>

      {/* Headline, with the machine sitting across it. */}
      <div className="absolute inset-x-0 top-1/2 z-30 -translate-y-1/2 px-5 lg:px-10">
        <div className="relative mx-auto max-w-7xl">
          <h1 className="flex flex-col text-center">
            <span className="sr-only">InkSide, studio di tatuaggi a Cuneo — </span>
            <InkText onLoad stagger={0} className="font-serif-i text-mega">
              Il segno resta.
            </InkText>
            <InkText onLoad stagger={0.34} className="font-serif text-mega">
              Il resto è dettaglio.
            </InkText>
          </h1>

          {TOOL_MACHINE && (
            // Lies across the break between the two lines, so it reads as an
            // object resting on the type rather than decoration parked beside
            // it. Shot on a clean backdrop, so unlike the studio-photo crop it
            // needs no brightness lift to separate from the concrete — only a
            // faint bronze glow and a real shadow to seat it.
            //
            // At 375px the headline uses every line it has and there is no
            // slack over it, so the machine drops below the block and hangs off
            // the right edge. Wider viewports give it room to lie on the words,
            // which is the point of it.
            <img
              ref={toolRef}
              src={TOOL_MACHINE}
              alt=""
              aria-hidden="true"
              // Hangs off the right edge and crosses the tail of the last line
              // rather than sitting over the middle of one: at this type size a
              // centred machine swallows a whole word, and a buried word in a
              // three-word headline is a broken headline.
              className="pointer-events-none absolute -right-[30%] top-[84%] w-[62vw] max-w-[330px] sm:-right-[16%] sm:top-[62%] sm:w-[50vw] lg:-right-[13%] lg:top-[56%] lg:max-w-[540px]"
              style={{
                transform: 'rotate(-9deg)',
                filter:
                  'grayscale(1) contrast(1.1) drop-shadow(0 0 38px rgba(201,151,79,0.26)) drop-shadow(0 26px 48px rgba(0,0,0,0.92))',
              }}
            />
          )}
        </div>
      </div>

      {/* Bottom: CTAs over the meta line. */}
      <div className="absolute inset-x-0 bottom-0 z-40 px-5 pb-6 lg:px-10 lg:pb-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <a
              href={STUDIO.phoneHref}
              className="rounded-pill bg-bone px-7 py-3.5 text-sm tracking-wide text-concrete transition-all duration-300 hover:-translate-y-0.5 hover:bg-bronze hover:shadow-[0_16px_36px_-12px_rgba(201,151,79,0.55)]"
            >
              Chiama lo studio
            </a>
            <a
              href="#portfolio"
              className="glass glass-lift rounded-pill px-7 py-3.5 text-sm tracking-wide text-bone"
            >
              Guarda i lavori
            </a>
          </div>

          <div className="h-px w-full bg-bone/15" />

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-center font-mono text-[11px] tracking-[0.08em] text-muted sm:justify-between sm:text-left">
            <span className="text-bronze">
              {STUDIO.rating} — {STUDIO.reviews}
            </span>
            <span className="hidden sm:inline">
              {STUDIO.street}, {STUDIO.city}
            </span>
            <span>{STUDIO.phoneDisplay}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
