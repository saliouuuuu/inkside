import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SectionHeading } from './Sections';
import {
  ARM_STORY_ASPECT,
  ARM_STORY_IMAGE,
  ARM_STORY_OVERSCAN,
  ARM_STORY_STENCIL,
  ARM_STORY_STOPS,
  PLACEHOLDER_NOTE,
  type Focus,
  type StoryStop,
} from '../assets';
import { subscribe } from '../lib/scroll';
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
function applyCamera(panel: HTMLElement, camera: HTMLElement, cam: Cam) {
  const pw = panel.clientWidth;
  const ph = panel.clientHeight;
  const ow = camera.offsetWidth;
  const oh = camera.offsetHeight;
  if (!pw || !ph || !ow || !oh) return;

  const sw = ow * cam.scale;
  const sh = oh * cam.scale;

  const clamp = (value: number, scaled: number, panelSize: number) =>
    scaled <= panelSize
      ? (panelSize - scaled) / 2 // too small to cover: centre it
      : Math.min(0, Math.max(panelSize - scaled, value));

  const tx = clamp(pw / 2 - cam.x * sw, sw, pw);
  const ty = clamp(ph / 2 - cam.y * sh, sh, ph);

  camera.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${cam.scale})`;
}

function Placeholder() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-concrete-hi">
      <span className="px-4 text-center font-mono text-[10px] tracking-[0.08em] text-muted">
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
  const frameRef = useRef<HTMLDivElement | null>(null);
  const photoRef = useRef<HTMLImageElement | null>(null);
  const lineRef = useRef<HTMLImageElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const crop = staticCrop(stop.focus);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    if (reducedMotion) {
      if (photoRef.current) photoRef.current.style.opacity = '1';
      if (lineRef.current) lineRef.current.style.opacity = '0';
      return;
    }

    return subscribe(frame, (p) => {
      const line = lineRef.current;
      const photo = photoRef.current;
      if (line) {
        line.style.setProperty('--wipe-p', `${Math.min(1, p / 0.55) * 100}%`);
        line.style.opacity = String(1 - Math.max(0, Math.min(1, (p - 0.62) / 0.38)));
      }
      if (photo) photo.style.opacity = String(Math.max(0, Math.min(1, (p - 0.45) / 0.55)));
    });
  }, [reducedMotion]);

  return (
    <div ref={ref} className="fade-up relative">
      <div ref={frameRef} className="relative aspect-[4/3] w-full overflow-hidden rounded-card bg-concrete-hi">
        {ARM_STORY_IMAGE ? (
          <>
            <img
              ref={photoRef}
              src={ARM_STORY_IMAGE}
              alt=""
              aria-hidden="true"
              className="mono absolute max-w-none"
              style={{ ...crop, height: 'auto', opacity: 0 }}
            />
            {ARM_STORY_STENCIL && (
              <img
                ref={lineRef}
                src={ARM_STORY_STENCIL}
                alt=""
                aria-hidden="true"
                className="mono stencil-wipe absolute max-w-none"
                style={{ ...crop, height: 'auto' }}
              />
            )}
          </>
        ) : (
          <Placeholder />
        )}
      </div>

      <div className="glass relative -mt-10 mx-3 rounded-card p-6">
        <p className="font-mono text-xs uppercase tracking-[0.1em] text-bronze">
          <span className="mr-3 text-muted">
            {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
          </span>
          {stop.anatomicalLabel}
        </p>
        <p className="mt-3 font-serif-i text-xl leading-snug text-bone">{stop.caption}</p>
        {stop.placeholder && (
          <p className="mt-2 font-mono text-[10px] tracking-[0.08em] text-muted">
            {PLACEHOLDER_NOTE}
          </p>
        )}
      </div>
    </div>
  );
}

function StaticStory() {
  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-6">
      <div className="flex flex-col gap-16">
        {ARM_STORY_STOPS.map((stop, i) => (
          <StoryBlock
            key={stop.anatomicalLabel}
            stop={stop}
            index={i}
            total={ARM_STORY_STOPS.length}
          />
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
  const cameraRef = useRef<HTMLDivElement | null>(null);
  const photoRef = useRef<HTMLImageElement | null>(null);
  const lineRef = useRef<HTMLImageElement | null>(null);
  const captionsRef = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const panel = panelRef.current;
    const camera = cameraRef.current;
    if (!wrapper || !panel || !camera) return;

    const ctx = gsap.context(() => {
      const stops = ARM_STORY_STOPS;
      const cam: Cam = {
        x: stops[0].focus.x,
        y: stops[0].focus.y,
        // Open slightly wider than the first stop so the sequence starts on an
        // establishing shot and settles into the first tattoo.
        scale: stops[0].focus.scale * 0.9,
      };
      // The stencil-to-ink pass, scrubbed alongside the camera: the arm is
      // drawn in line first, then the photograph fills underneath it.
      const ink = { wipe: 0, fill: 0, lift: 0 };

      const captions = captionsRef.current.filter(Boolean) as HTMLDivElement[];
      gsap.set(captions, { opacity: 0, y: 14 });
      gsap.set(progressRef.current, { scaleY: 0, transformOrigin: '50% 0%' });

      const applyInk = () => {
        const line = lineRef.current;
        const photo = photoRef.current;
        if (line) {
          line.style.setProperty('--wipe-p', `${(ink.wipe * 100).toFixed(1)}%`);
          line.style.opacity = String(1 - ink.lift);
        }
        if (photo) photo.style.opacity = String(ink.fill);
      };

      const timeline = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          applyCamera(panel, camera, cam);
          applyInk();
        },
      });

      // The opening: line laid down, then filled, before the camera moves off.
      timeline.to(ink, { wipe: 1, duration: MOVE * 0.55, ease: 'none' }, 0);
      timeline.to(ink, { fill: 1, duration: MOVE * 0.5, ease: 'power1.out' }, MOVE * 0.3);
      timeline.to(ink, { lift: 1, duration: MOVE * 0.35, ease: 'power1.in' }, MOVE * 0.6);

      stops.forEach((stop, i) => {
        timeline.addLabel(`stop-${i}`);
        timeline.to(cam, { ...stop.focus, duration: MOVE }, i === 0 ? MOVE * 0.35 : '>');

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

      applyCamera(panel, camera, cam);
      applyInk();

      const onResize = () => applyCamera(panel, camera, cam);
      // The camera has no measurable height until the photo decodes, so the
      // first framing has to wait for the load event.
      const onLoad = () => {
        applyCamera(panel, camera, cam);
        ScrollTrigger.refresh();
      };

      const photo = photoRef.current;
      if (photo && !photo.complete) photo.addEventListener('load', onLoad);
      window.addEventListener('resize', onResize);

      return () => {
        photo?.removeEventListener('load', onLoad);
        window.removeEventListener('resize', onResize);
      };
    }, wrapper);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative"
      // Was (stops + 1) * 100vh, which alone accounted for 4500px of a 11500px
      // page and made the section feel like it would never end. 60vh per stop
      // is roughly half a screen of scroll per tattoo — still enough for the
      // move and the hold to read at scrub speed, without the section becoming
      // the whole site.
      style={{ height: `${ARM_STORY_STOPS.length * 60 + 25}vh` }}
    >
      <div ref={panelRef} className="sticky top-0 h-screen overflow-hidden">
        {ARM_STORY_IMAGE ? (
          <div
            ref={cameraRef}
            className="absolute left-0 top-0"
            style={{
              width: `${ARM_STORY_OVERSCAN * 100}%`,
              transformOrigin: '0 0',
              willChange: 'transform',
            }}
          >
            <img
              ref={photoRef}
              src={ARM_STORY_IMAGE}
              alt=""
              aria-hidden="true"
              className="mono block w-full"
              style={{ opacity: 0 }}
            />
            {ARM_STORY_STENCIL && (
              <img
                ref={lineRef}
                src={ARM_STORY_STENCIL}
                alt=""
                aria-hidden="true"
                className="mono stencil-wipe absolute inset-0 h-full w-full"
              />
            )}
          </div>
        ) : (
          <Placeholder />
        )}

        {/* Vignette — keeps the eye on whatever the camera has framed. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(5,5,5,0) 30%, rgba(5,5,5,0.55) 72%, rgba(5,5,5,0.95) 100%)',
          }}
        />

        {/* Progress line — the same ink rule the paper sections use. */}
        <div
          aria-hidden="true"
          className="absolute left-6 top-1/2 h-[38vh] w-px -translate-y-1/2 bg-bronze/20 lg:left-10"
        >
          <div ref={progressRef} className="h-full w-full bg-bronze" />
        </div>

        {/* Captions — stacked, only one visible at a time. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-14 pb-14 lg:px-20 lg:pb-16">
          <div className="relative min-h-[12rem] max-w-[42ch]">
            {ARM_STORY_STOPS.map((stop, i) => (
              <div
                key={stop.anatomicalLabel}
                ref={(el) => {
                  captionsRef.current[i] = el;
                }}
                className="glass absolute bottom-0 left-0 w-full rounded-card p-7 sm:p-8"
              >
                <p className="font-mono text-xs uppercase tracking-[0.1em] text-bronze">
                  {stop.anatomicalLabel}
                </p>
                <p className="mt-3 font-serif-i text-xl leading-snug text-bone sm:text-2xl">
                  {stop.caption}
                </p>
                {stop.placeholder && (
                  <p className="mt-2 font-mono text-[10px] tracking-[0.08em] text-muted">
                    {PLACEHOLDER_NOTE}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* The captions above are animated and overlap; this ordered copy is what
          assistive tech reads. */}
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
    <section id="storie" className="relative">
      <div ref={headingRef} className="fade-up mx-auto max-w-7xl px-5 pt-20 lg:px-10 lg:pt-28">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-bronze">
          Storie sulla pelle
        </p>
        <SectionHeading width="max-w-[22ch]">
          Un braccio, quattro storie, un ordine che non si sceglie.
        </SectionHeading>
        <p className="mt-6 max-w-[52ch] text-sm leading-relaxed text-muted">
          Scorri: la macchina fotografica scende lungo il braccio e si ferma su
          ogni pezzo, uno alla volta.
        </p>
      </div>

      {scrubbed ? <ScrubbedStory /> : <StaticStory />}
    </section>
  );
}
