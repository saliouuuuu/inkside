import { useEffect, useRef, useState } from 'react';
import { PLACEHOLDER_NOTE } from '../assets';

/**
 * The mask canvas is rendered at a fraction of the hero's pixel size and then
 * stretched back over it with `maskSize: 100% 100%`. The mask is nothing but a
 * soft radial falloff, so the downscale is visually free — and it matters a
 * lot, because `toDataURL()` re-encodes the canvas as a PNG on every animation
 * frame. At full viewport size that encode alone would blow the frame budget.
 */
const MASK_MAX_EDGE = 512;

type Props = {
  image: string | null;
  /** Spotlight centre, in CSS pixels relative to the hero box. */
  x: number;
  y: number;
  radius: number;
  /** Hero box size in CSS pixels, tracked by the parent's ResizeObserver. */
  width: number;
  height: number;
};

export default function RevealLayer({ image, x, y, radius, width, height }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mask, setMask] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0 || height === 0) return;

    const k = Math.min(1, MASK_MAX_EDGE / Math.max(width, height));
    const cw = Math.max(1, Math.round(width * k));
    const ch = Math.max(1, Math.round(height * k));

    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cx = x * k;
    const cy = y * k;
    const r = Math.max(1, radius * k);

    ctx.clearRect(0, 0, cw, ch);

    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.4, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.6, 'rgba(255,255,255,0.75)');
    gradient.addColorStop(0.75, 'rgba(255,255,255,0.4)');
    gradient.addColorStop(0.88, 'rgba(255,255,255,0.12)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    setMask(canvas.toDataURL());
  }, [x, y, radius, width, height]);

  const maskStyle = mask
    ? {
        maskImage: `url(${mask})`,
        WebkitMaskImage: `url(${mask})`,
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
      }
    : // Before the first mask exists, keep the ink hidden rather than flashing
      // the whole reveal layer for a frame.
      { opacity: 0 };

  return (
    <>
      <canvas ref={canvasRef} style={{ display: 'none' }} aria-hidden="true" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-center bg-cover bg-no-repeat z-30 pointer-events-none"
        style={{
          ...maskStyle,
          backgroundImage: image ? `url(${image})` : undefined,
          backgroundColor: image ? undefined : '#EAE3D3',
        }}
      >
        {!image && (
          <span className="absolute right-5 top-5 font-mono text-[10px] tracking-[0.08em] text-muted">
            {PLACEHOLDER_NOTE}
          </span>
        )}
      </div>
    </>
  );
}
