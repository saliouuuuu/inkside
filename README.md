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

## Page order

Hero → Filosofia → Storie sulla pelle (dark) → Portfolio → Servizi → Recensioni
→ Contatti/Footer.

Three sections carry motion; everything else is paper-toned and static.

| Section | Mechanic |
| --- | --- |
| **Hero** | Spotlight ink-reveal. A canvas radial-gradient mask exposes the tattoo through the surface above it. Desktop follows the pointer with a 0.1 lerp; touch derives the position from scroll progress along a fixed diagonal. |
| **Storie sulla pelle** | Dark scrollytelling. A `position: sticky` panel holds one arm photo while a GSAP timeline, scrubbed to the wrapper's scroll progress, pans and zooms a "camera" across it, holding on each tattoo in turn. |
| **Portfolio** | Paper-toned grid. One shared scroll listener and one RAF scale each card by its position in the viewport. |

## Replacing the placeholders

Everything swappable lives in [`src/assets.ts`](src/assets.ts) — no component
references an image path or a caption directly. Anything still missing renders
as a labelled placeholder frame reading *"FOTO/TESTO DA SOSTITUIRE — vedi asset
reali"* rather than falling back to stock imagery or invented copy.

Still outstanding:

1. **`HERO_BASE`** — the untattooed "before" photo of the same arm in the same
   pose. Not in the asset drop, so it is `null` and the hero's base layer is a
   flat `--paper-dim` surface. Setting it is the only change needed.
2. **`ARM_STORY_STOPS[].caption`** — all four are placeholders. These are the
   meanings of real tattoos on a real client and have to come from InkSide's own
   Instagram captions. Paste the text in and set `placeholder: false`.
3. **`ARM_STORY_IMAGE`** — currently 1440px on its long edge. See
   `ARM_STORY_OVERSCAN` for what that costs; a 3000px+ photo lets the camera
   frame tighter without softening.
4. **Recensioni quote** — rating and count are the real Google figures; the
   quote itself is a placeholder.
5. **Map** — the footer holds a placeholder rather than an embedded Google map,
   which would set third-party cookies. The "Apri in Google Maps" link works.
6. **Favicon** — none yet; the site currently 404s `/favicon.ico`.

`assets-source/` holds the untouched originals from the asset drop.
`public/media/` holds the resized, compressed copies the site actually loads;
regenerate them from the originals if any source photo is replaced.

## Motion and accessibility

`prefers-reduced-motion: reduce` disables every mechanic above: the hero shows
the finished piece behind a paper scrim with no tracking, the story section
falls back to static stacked blocks, and the portfolio renders every card at
`scale(1)`. Below 768px the story section uses the same stacked fallback, since
a pinned camera cannot pan meaningfully in a short viewport.

The page always responds to native scroll — the story section holds the arm
image in view with `position: sticky` and never intercepts scroll input.
