"""
Background-removes the tattoo equipment out of the studio photographs, into the
transparent PNGs the page lays over its headlines.

    pip install rembg onnxruntime pillow numpy
    python3 tools/make-cutouts.py

Notes from cutting the current set, worth knowing before re-running:

- Alpha matting produces a visibly better edge but is very slow on large
  inputs; it is enabled only for the small machine crop.
- Black nitrile gloves against a dark studio wall have almost no edge to cut
  on. The gloved-hands and needle-tip crops both came back muddy and are not
  shipped. Only re-add them if a better-lit source photo turns up.
- Anything with a hard-edged object behind the subject (a tablet, a bench)
  keeps a slab of it. The stylus crop is cleaned up afterwards with a
  luminance gate — see CLEAN_STYLUS below.
"""
import os

import numpy as np
from PIL import Image, ImageFilter
from rembg import new_session, remove

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets-source')
OUT = os.path.join(ROOT, 'public', 'media')

# name -> (source photo, crop box, alpha matting, upscale, clean the slab)
JOBS = {
    'tool-machine': ('IMG_2670.jpeg', (240, 600, 640, 1037), True, 2.0, False),
    'tool-stylus': ('IMG_2657.jpeg', (150, 330, 1179, 1050), False, 1.0, True),
}


def trim(im, floor=24):
    a = np.array(im.split()[-1])
    ys, xs = np.where(a > floor)
    return im if len(xs) == 0 else im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def clean_alpha(im, floor=24):
    """Drop the soft halo and re-stretch what is left back to full opacity.
    float32 throughout — an int16 version of this overflowed on the multiply
    and silently ate almost the entire cut-out."""
    arr = np.array(im).astype(np.float32)
    a = arr[..., 3]
    arr[..., 3] = np.clip(np.where(a < floor, 0.0, (a - floor) * (255.0 / (255.0 - floor))), 0, 255)
    return Image.fromarray(arr.astype(np.uint8), 'RGBA')


def drop_dark_slab(im):
    """Removes the tablet edge behind the drawing hand. Skin and the stylus are
    both bright, so a luminance gate over the lower-left takes the slab and
    leaves the subject."""
    arr = np.array(im).astype(np.float32)
    h, w = arr.shape[:2]
    lum = arr[..., :3].mean(axis=2)
    ys, xs = np.mgrid[0:h, 0:w]

    alpha = arr[..., 3]
    alpha[(xs < w * 0.52) & (ys > h * 0.30) & (lum < 62)] = 0.0
    # Feather, so the gate does not leave its own hard edge behind.
    alpha = np.array(
        Image.fromarray(alpha.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)),
        dtype=np.float32,
    )
    alpha[alpha < 18] = 0.0
    arr[..., 3] = alpha
    return Image.fromarray(arr.astype(np.uint8), 'RGBA')


session = new_session('isnet-general-use')

for name, (src, box, matting, scale, slab) in JOBS.items():
    crop = Image.open(os.path.join(SRC, src)).convert('RGB').crop(box)
    if not matting:
        crop.thumbnail((820, 820), Image.LANCZOS)

    out = remove(
        crop,
        session=session,
        alpha_matting=matting,
        alpha_matting_foreground_threshold=250,
        alpha_matting_background_threshold=15,
        alpha_matting_erode_size=8,
    )

    out = clean_alpha(trim(out))
    if slab:
        out = trim(drop_dark_slab(out))
    if scale != 1.0:
        out = out.resize((int(out.width * scale), int(out.height * scale)), Image.LANCZOS)

    dst = os.path.join(OUT, name + '.png')
    out.save(dst, optimize=True)
    print(f'{name:14s} {out.size[0]}x{out.size[1]}  {os.path.getsize(dst) // 1024}KB')
