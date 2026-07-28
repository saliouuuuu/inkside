"""
Generates the dark concrete surface the whole page sits on, as a seamlessly
tileable PNG.

    python3 tools/make-concrete.py

Procedural rather than photographic: a photo of a wall tiles with a visible seam
and carries its own lighting, which fights the page's. The octave weights below
are tuned toward the small lattices — leaning on the large ones reads as
drifting smoke rather than as a wall.
"""
import os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'media')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

SIZE = 512


def tileable_noise(size, octaves):
    """Value noise summed over octaves; wraps because each octave is built from
    a lattice that divides the tile exactly."""
    acc = np.zeros((size, size), dtype=np.float64)
    total = 0.0
    for period, amp in octaves:
        cells = max(1, size // period)
        lattice = rng.random((cells, cells))
        # np.roll-friendly bilinear upsample: wrap by tiling the lattice edge.
        big = np.zeros((size, size))
        ys = np.arange(size) / period
        xs = np.arange(size) / period
        y0 = np.floor(ys).astype(int) % cells
        x0 = np.floor(xs).astype(int) % cells
        y1 = (y0 + 1) % cells
        x1 = (x0 + 1) % cells
        fy = (ys - np.floor(ys))[:, None]
        fx = (xs - np.floor(xs))[None, :]
        # Smoothstep for a softer, more plaster-like falloff.
        fy = fy * fy * (3 - 2 * fy)
        fx = fx * fx * (3 - 2 * fx)
        top = lattice[np.ix_(y0, x0)] * (1 - fx) + lattice[np.ix_(y0, x1)] * fx
        bot = lattice[np.ix_(y1, x0)] * (1 - fx) + lattice[np.ix_(y1, x1)] * fx
        big = top * (1 - fy) + bot * fy
        acc += big * amp
        total += amp
    return acc / total


# Weighted toward the small octaves: the first pass leaned on the 256/128
# lattices and read as drifting smoke rather than a wall. Concrete is mostly
# fine aggregate with only slight broad mottling over it.
base = tileable_noise(SIZE, [(256, 0.35), (128, 0.3), (64, 0.5), (32, 0.8), (16, 1.0), (8, 0.9)])
grit = rng.random((SIZE, SIZE))

field = base * 0.6 + grit * 0.4
field = (field - field.min()) / (field.max() - field.min())

# Map into a narrow band just above pure black: the texture must read as
# surface, never as content competing with the photographs.
lo, hi = 13, 38
grey = (lo + field * (hi - lo)).astype(np.uint8)

img = Image.fromarray(grey, mode='L').filter(ImageFilter.GaussianBlur(0.25))
arr = np.array(img).astype(np.int16)

# Warm the greys very slightly so the concrete sits in the same family as the
# bronze accent rather than going blue.
rgb = np.stack([arr + 2, arr + 1, arr - 1], axis=-1).clip(0, 255).astype(np.uint8)
Image.fromarray(rgb, mode='RGB').save(f'{OUT}/concrete.png', optimize=True)

size_kb = os.path.getsize(f'{OUT}/concrete.png') // 1024
print(f'concrete.png {SIZE}x{SIZE} {size_kb}KB  grey range {grey.min()}-{grey.max()}')
