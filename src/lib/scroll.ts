/**
 * One scroll listener and one RAF for the entire page.
 *
 * Every inked heading and every stencil-to-ink photograph subscribes here
 * instead of attaching its own listener. With a dozen or more of them on the
 * page that difference is the whole frame budget.
 */

type Entry = {
  el: HTMLElement;
  /** Called with 0..1 progress as the element crosses the viewport. */
  fn: (progress: number) => void;
  /** Viewport fraction where progress starts (1 = the bottom edge). */
  startAt: number;
  /** Viewport fraction where progress reaches 1. */
  endAt: number;
  last: number;
};

const entries = new Set<Entry>();
let frame = 0;
let queued = false;
let listening = false;

function tick() {
  queued = false;
  const vh = window.innerHeight || 1;

  for (const entry of entries) {
    const { top } = entry.el.getBoundingClientRect();
    const from = entry.startAt * vh;
    const span = Math.max(1, (entry.startAt - entry.endAt) * vh);
    const raw = (from - top) / span;
    const progress = raw < 0 ? 0 : raw > 1 ? 1 : raw;

    // Quantised before comparing: unquantised values differ on every frame and
    // the skip never fires.
    const next = Math.round(progress * 500) / 500;
    if (next === entry.last) continue;
    entry.last = next;
    entry.fn(next);
  }
}

function schedule() {
  if (queued) return;
  queued = true;
  frame = requestAnimationFrame(tick);
}

function ensureListening() {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
}

function stopListening() {
  if (!listening || entries.size > 0) return;
  listening = false;
  window.removeEventListener('scroll', schedule);
  window.removeEventListener('resize', schedule);
  cancelAnimationFrame(frame);
  queued = false;
}

export function subscribe(
  el: HTMLElement,
  fn: (progress: number) => void,
  options: { startAt?: number; endAt?: number } = {},
) {
  const entry: Entry = {
    el,
    fn,
    startAt: options.startAt ?? 0.95,
    endAt: options.endAt ?? 0.45,
    last: -1,
  };

  entries.add(entry);
  ensureListening();
  schedule();

  return () => {
    entries.delete(entry);
    stopListening();
  };
}

/** Forces a recompute — used after images load and change layout. */
export const refreshScroll = schedule;
