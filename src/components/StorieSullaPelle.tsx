import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ARM_STORY_ASPECT,
  ARM_STORY_IMAGE,
  ARM_STORY_OVERSCAN,
  ARM_STORY_STOPS,
  PLACEHOLDER_NOTE,
  type Focus,
  type StoryStop,
} from '../assets';
import { useIsDesktopWidth, usePrefersReducedMotion, useRevealOnScroll } from '../lib/hooks';

gsap.registerPlugin(ScrollTrigger);

/** Scroll length of one eased move between stops, in timeline units. */
const MOVE = 1;
/** Flat hold at each stop — this is what gives the discrete, slide-like feel. */
const HOLD = 0.75;

type Cam = { x: number; y: number; scale: number };

/**
 * Places the camera so `focus` sits in the middle of the panel at `scale`,
 * then clamps the result so an image edge can never travel inside the frame.
 * Read live from the DOM on every tick, so resizing mid-scroll stays correct.
 */
function applyCamera(panel: HTMLElement, img: HTMLElement, cam: Cam) {
  const pw = panel.clientWidth;
  const ph = panel.clientHeight;
  const ow = img.offsetWidth;
  const oh = img.offsetHeight;
  if (!pw || !ph || !ow || !oh) return;

  const sw = ow * cam.scale;
  const sh = oh * cam.scale;

  const clamp = (value: number, scaled: number, panelSize: number) =>
    scaled <= panelSize
      ? (panelSize - scaled) / 2 // too small to cover: centre it
      : Math.min(0, Math.max(panelSize - scaled, value));

  const tx = clamp(pw / 2 - cam.x * sw, sw, pw);
  const ty = clamp(ph / 2 - cam.y * sh, sh, ph);

  img.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${cam.scale})`;
}

function Placeholder({ className = '' }: { className?: string }) {
  return (
    <div className={`flex h-full w-full items-center justify-center bg-dark-bg ${className}`}>
      <span className="font-mono text-[10px] tracking-[0.08em] text-dark-muted px-4 text-center">
        {PLACEHOLDER_NOTE}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Mobile / reduced-motion: one static cropped block per stop
 * ------------------------------------------------------------------ */

/** Container aspect of a static story block, as height / width. */
const BLOCK_H = 3 / 4;

/**
 * The desktop camera's framing maths, solved once for a fixed 4:3 block instead
 * of per animation frame. Works in container-width units, then converts to the
 * percentage bases CSS actually uses (`left` on width, `top` on height).
 */
function staticCrop({ x, y, scale }: Focus) {
  const imgW = scale;
  const imgH = scale / ARM_STORY_ASPECT;

  const place = (want: number, img: number, box: number) =>
    img <= box ? (box - img) / 2 : Math.min(0, Math.max(box - img, want));

  const left = place(0.5 - x * imgW, imgW, 1);
  const top = place(BLOCK_H / 2 - y * imgH, imgH, BLOCK_H);

  return {
    width: `${imgW * 100}%`,
    left: `${left * 100}%`,
    top: `${(top / BLOCK_H) * 100}%`,
  };
}

function StoryBlock({ stop, index, total }: { stop: StoryStop; index: number; total: number }) {
  const ref = useRevealOnScroll<HTMLDivElement>();
  const crop = staticCrop(stop.focus);

  return (
    <div ref={ref} className="fade-up border-t border-dark-line/25 pt-8">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-dark-bg">
        {ARM_STORY_IMAGE ? (
          <img
            src={ARM_STORY_IMAGE}
            alt=""
            aria-hidden="true"
            className="absolute max-w-none"
            style={{ ...crop, height: 'auto' }}
          />
        ) : (
          <Placeholder />
        )}
      </div>

      <div className="mt-4">
        <p className="font-mono text-xs uppercase tracking-[0.1em] text-dark-line">
          <span className="mr-3 text-dark-muted">
            {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
          </span>
          {stop.anatomicalLabel}
        </p>
        <p className="mt-2 font-serif-i text-xl leading-snug text-dark-ink">{stop.caption}</p>
        {stop.placeholder && (
          <p className="mt-2 font-mono text-[10px] tracking-[0.08em] text-dark-muted">
            {PLACEHOLDER_NOTE}
          </p>
        )}
      </div>
    </div>
  );
}

function StaticStory() {
  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-4">
      <div className="flex flex-col gap-14">
        {ARM_STORY_STOPS.map((stop, i) => (
          <StoryBlock key={stop.anatomicalLabel} stop={stop} index={i} total={ARM_STORY_STOPS.length} />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Desktop: sticky panel with a scrubbed camera
 * ------------------------------------------------------------------ */

function ScrubbedStory() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const captionsRef = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const panel = panelRef.current;
    const img = imgRef.current;
    if (!wrapper || !panel || !img) return;

    const ctx = gsap.context(() => {
      const stops = ARM_STORY_STOPS;
      const cam: Cam = {
        x: stops[0].focus.x,
        y: stops[0].focus.y,
        // Open slightly wider than the first stop so the sequence starts on an
        // establishing shot and settles into the first tattoo.
        scale: stops[0].focus.scale * 0.9,
      };

      const captions = captionsRef.current.filter(Boolean) as HTMLDivElement[];
      gsap.set(captions, { opacity: 0, y: 14 });
      gsap.set(progressRef.current, { scaleY: 0, transformOrigin: '50% 0%' });

      const timeline = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
        onUpdate: () => applyCamera(panel, img, cam),
      });

      stops.forEach((stop, i) => {
        timeline.addLabel(`stop-${i}`);
        timeline.to(cam, { ...stop.focus, duration: MOVE });

        const holdStart = timeline.duration();

        // Caption arrives just before the camera settles, leaves as it moves on.
        if (captions[i]) {
          timeline.to(
            captions[i],
            { opacity: 1, y: 0, duration: MOVE * 0.4, ease: 'power2.out' },
            holdStart - MOVE * 0.45,
          );
        }

        timeline.to(
          progressRef.current,
          { scaleY: (i + 1) / stops.length, duration: MOVE * 0.5, ease: 'none' },
          holdStart - MOVE * 0.45,
        );

        // The flat hold: nothing moves, the reader reads.
        timeline.to({}, { duration: HOLD });

        if (captions[i] && i < stops.length - 1) {
          timeline.to(captions[i], {
            opacity: 0,
            y: -14,
            duration: MOVE * 0.35,
            ease: 'power2.in',
          });
        }
      });

      applyCamera(panel, img, cam);

      const onResize = () => applyCamera(panel, img, cam);
      // `height: auto` means the element has no measurable height until the
      // photo decodes, so the first framing has to wait for the load event.
      const onLoad = () => {
        applyCamera(panel, img, cam);
        ScrollTrigger.refresh();
      };

      if (!img.complete) img.addEventListener('load', onLoad);
      window.addEventListener('resize', onResize);

      return () => {
        img.removeEventListener('load', onLoad);
        window.removeEventListener('resize', onResize);
      };
    }, wrapper);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative"
      style={{ height: `${(ARM_STORY_STOPS.length + 1) * 100}vh` }}
    >
      <div ref={panelRef} className="sticky top-0 h-screen overflow-hidden">
        {ARM_STORY_IMAGE ? (
          <img
            ref={imgRef}
            src={ARM_STORY_IMAGE}
            alt=""
            aria-hidden="true"
            className="absolute left-0 top-0 max-w-none"
            style={{
              width: `${ARM_STORY_OVERSCAN * 100}%`,
              height: 'auto',
              transformOrigin: '0 0',
              willChange: 'transform',
            }}
          />
        ) : (
          <Placeholder />
        )}

        {/* Vignette — keeps the eye on whatever the camera has framed. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(18,16,9,0) 30%, rgba(18,16,9,0.55) 72%, rgba(18,16,9,0.92) 100%)',
          }}
        />

        {/* Progress line — the paper sections' ink rule, inverted for the dark. */}
        <div
          aria-hidden="true"
          className="absolute left-6 top-1/2 h-[38vh] w-px -translate-y-1/2 bg-dark-line/20 lg:left-10"
        >
          <div ref={progressRef} className="h-full w-full bg-dark-line" />
        </div>

        {/* Captions — stacked, only one visible at a time. */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 px-14 pb-16 lg:px-20 lg:pb-20">
          <div className="relative min-h-[9rem] max-w-[36ch]">
            {ARM_STORY_STOPS.map((stop, i) => (
              <div
                key={stop.anatomicalLabel}
                ref={(el) => {
                  captionsRef.current[i] = el;
                }}
                className="absolute bottom-0 left-0"
              >
                <p className="font-mono text-xs uppercase tracking-[0.1em] text-dark-line">
                  {stop.anatomicalLabel}
                </p>
                <p className="mt-2 max-w-[36ch] font-serif-i text-xl leading-snug text-dark-ink sm:text-2xl">
                  {stop.caption}
                </p>
                {stop.placeholder && (
                  <p className="mt-2 font-mono text-[10px] tracking-[0.08em] text-dark-muted">
                    {PLACEHOLDER_NOTE}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* The captions above are decorative duplicates of this list for AT: the
          scrubbed versions are animated and overlap, this one reads in order. */}
      <div className="sr-only">
        {ARM_STORY_STOPS.map((stop) => (
          <p key={stop.anatomicalLabel}>
            {stop.anatomicalLabel}. {stop.caption}
          </p>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export default function StorieSullaPelle() {
  const isDesktop = useIsDesktopWidth();
  const reducedMotion = usePrefersReducedMotion();
  const headingRef = useRevealOnScroll<HTMLDivElement>();

  const scrubbed = isDesktop && !reducedMotion;

  return (
    <section id="storie" className="on-dark relative bg-dark-bg">
      {/* Bleed strips: the paper→dark→paper change happens across a 20vh
          gradient on each side, so the mood shift reads as a crossfade of the
          page surface rather than a hard edge between two sections. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-[20vh] h-[20vh] bg-gradient-to-b from-paper to-dark-bg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[20vh] h-[20vh] bg-gradient-to-b from-dark-bg to-paper"
      />

      <div ref={headingRef} className="fade-up mx-auto max-w-6xl px-5 pt-24 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-dark-line">
          Storie sulla pelle
        </p>
        <h2 className="mt-4 max-w-[22ch] font-serif-i text-3xl leading-tight text-dark-ink sm:text-4xl md:text-5xl">
          Un braccio, quattro storie, un ordine che non si sceglie.
        </h2>
        <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-dark-muted">
          Scorri: la macchina fotografica scende lungo il braccio e si ferma su
          ogni pezzo, uno alla volta.
        </p>
      </div>

      {scrubbed ? <ScrubbedStory /> : <StaticStory />}
    </section>
  );
}
