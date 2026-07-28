"""
Produces a stencil (line-art) companion for each photograph in public/media.

This is the whole point of the register: a piece starts as a stencil and gets
filled in, so on the page every photo draws itself in line first and then
resolves into the real photograph as you scroll — the studio's own sequence.

    python3 tools/make-stencils.py

Run it after adding or replacing anything in public/media; every *.jpg there
gets a matching *-stencil.png.

On the method: a difference-of-gaussians was tried first and gave an embossed
relief rather than linework — flat regions produce a mid-range response, so the
whole frame ends up half-opaque. What ships is a plain high-pass keyed on the
*dark* side only, which is where a drawn line actually is, hard-thresholded so
skin grain and studio clutter fall away to full transparency.
"""
import os

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'public', 'media')

# Tuned against work-realismo-01: high enough to drop denim weave and skin
# grain, low enough to keep fine-line work.
SIGMA = 4.5
THRESHOLD = 18
SPAN = 38
MAX_EDGE = 900


def blur(a, sigma):
    return np.array(
        Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(sigma)),
        dtype=np.float64,
    )


def stencil(path):
    im = Image.open(path).convert('L')
    im.thumbnail((MAX_EDGE, MAX_EDGE), Image.LANCZOS)
    a = np.array(im, dtype=np.float64)

    # Positive where the pixel is darker than its neighbourhood — a line.
    high_pass = blur(a, SIGMA) - a
    alpha = np.clip((high_pass - THRESHOLD) / SPAN, 0, 1)
    alpha = np.array(
        Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5))
    )

    # Bone-white strokes on transparent — the stencil reads as drawn on skin.
    h, w = alpha.shape
    rgb = np.zeros((h, w, 3), dtype=np.uint8)
    rgb[..., 0], rgb[..., 1], rgb[..., 2] = 0xF3, 0xEE, 0xE4

    return Image.fromarray(np.dstack([rgb, alpha]), mode='RGBA')


total = 0
for filename in sorted(os.listdir(SRC)):
    if not filename.endswith('.jpg'):
        continue
    out = stencil(os.path.join(SRC, filename))
    name = filename.replace('.jpg', '-stencil.png')
    out.save(os.path.join(SRC, name), optimize=True)
    kb = os.path.getsize(os.path.join(SRC, name)) // 1024
    total += kb
    print(f'{name:34s} {out.size[0]}x{out.size[1]}  {kb}KB')

print(f'total: {total}KB')
