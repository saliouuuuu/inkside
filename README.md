# InkSide

One-page site for **InkSide**, tattoo studio in Cuneo.
React 18 + TypeScript + Vite + Tailwind CSS, with GSAP 3 / ScrollTrigger driving
the one scrubbed section.

```bash
npm install
npm run dev        # local dev server
npm run build      # typecheck + production build into dist/
npm run typecheck  # types only
```

## The register

Dark concrete throughout, warm bone type, bronze accent. Display face is
**Bodoni Moda** at very large sizes; body is **Inter**; meta, labels and
captions are **IBM Plex Mono**.

Two ideas carry the page:

- **Stencil to ink.** Every photograph arrives the way the work itself does —
  the stencil is drawn in line first, top to bottom, then the real photograph
  fills in underneath and the lines lift away. Headlines get the same treatment
  horizontally, laid down left to right behind a soft leading edge rather than
  faded up.
- **Equipment on the type.** Cut-outs of the studio's own machine and drawing
  hand lie across the headlines, lit and shadowed so they read as objects
  resting on the words rather than stickers.

Text sits on glass panes — blurred, gradient-lit, with a specular top edge and
a long shadow — so the copy has depth against the wall instead of floating flat
on it.

## Page order

Hero → Filosofia → Storie sulla pelle → Portfolio → Servizi → Recensioni →
Contatti/Footer.

| Section | Mechanic |
| --- | --- |
| **Hero** | Full-bleed photograph inked in on load, enormous headline laid down line by line, machine cut-out across the type with a pointer parallax. |
| **Storie sulla pelle** | A `position: sticky` panel holds one arm photo while a GSAP timeline, scrubbed to scroll progress, pans and zooms a camera down the arm, holding on each tattoo. The arm inks in from its stencil as the sequence opens. |
| **Portfolio** | Grid where every card runs its own stencil-to-ink pass as it crosses the viewport. |

All scroll-driven work runs off **one** shared listener and **one** RAF
(`src/lib/scroll.ts`); components subscribe rather than attaching their own.

## Regenerating assets

```bash
pip install pillow numpy rembg onnxruntime

python3 tools/make-concrete.py   # the tileable concrete surface
python3 tools/make-cutouts.py    # equipment cut-outs from assets-source
python3 tools/make-stencils.py   # a *-stencil.png for every *.jpg in public/media
```

`assets-source/` holds the untouched originals. `public/media/` holds everything
the site actually loads. Run `make-stencils.py` after adding or replacing any
photo there.

## Replacing the placeholders

Everything swappable lives in [`src/assets.ts`](src/assets.ts) — no component
references an image path or a caption directly. Anything missing renders as a
labelled placeholder reading *"FOTO/TESTO DA SOSTITUIRE — vedi asset reali"*
rather than falling back to stock imagery or invented copy.

Still outstanding:

1. **`ARM_STORY_STOPS[].caption`** — all four are placeholders. These are the
   meanings of real tattoos on a real client and have to come from InkSide's own
   Instagram captions. Paste the text in and set `placeholder: false`.
2. **`ARM_STORY_IMAGE`** — currently 1440px on its long edge. See
   `ARM_STORY_OVERSCAN` for what that costs; a 3000px+ photo lets the camera
   frame tighter without softening.
3. **Recensioni quote** — rating and count are the real Google figures; the
   quote itself is a placeholder.
4. **Map** — the footer holds a placeholder rather than an embedded Google map,
   which would set third-party cookies. The "Apri in Google Maps" link works.
5. **Favicon** — none yet; the site currently 404s `/favicon.ico`.

Two cut-outs shipped, both from the studio's own photographs: the machine and
the drawing hand. Crops of the gloved hands and the needle tip came back muddy —
black nitrile against a dark studio wall has almost no edge to cut on — and are
not shipped rather than shipped soft.

`assets-source/IMG_2696.jpeg` (ink in water) is unused. It arrived alongside a
file named `roboneo_image_with_aigc.mp4`, which suggests it is AI-generated;
that is a decision for the studio to make before it goes on their site, so it
is filed but not wired up.

## Motion and accessibility

`prefers-reduced-motion: reduce` disables every mechanic: photographs render
fully with no stencil pass, headlines are fully laid down, and the story section
falls back to static stacked blocks. Below 768px the story section uses the same
stacked fallback, since a pinned camera cannot pan meaningfully in a short
viewport.

The page always responds to native scroll — the story section holds the arm
image in view with `position: sticky` and never intercepts scroll input.
