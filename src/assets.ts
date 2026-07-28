/**
 * Single source of truth for every photo and every piece of story copy on the
 * page. This is the only file Sal needs to touch to swap placeholders for real
 * material — nothing below is referenced from anywhere else by literal path.
 *
 * Rule for this file: a `null` image or a caption marked `placeholder: true`
 * renders as a labelled placeholder frame ("FOTO/TESTO DA SOSTITUIRE — vedi
 * asset reali"). We never substitute stock photography or invent the meaning
 * behind a real client's tattoo to fill a gap.
 */

export type Focus = { x: number; y: number; scale: number };

export type StoryStop = {
  anatomicalLabel: string;
  focus: Focus;
  caption: string;
  /** true while `caption` is still awaiting the real Instagram text. */
  placeholder: boolean;
};

export type WorkImage = {
  src: string | null;
  /** Line-art companion, generated from `src` — see tools/make-stencils.py. */
  stencil: string | null;
  /** Short label shown on hover (desktop) / always (mobile). */
  label: string;
};

export const PLACEHOLDER_NOTE = 'FOTO/TESTO DA SOSTITUIRE — vedi asset reali';

/* ------------------------------------------------------------------ *
 * 1. Hero
 * ------------------------------------------------------------------ */

/**
 * The full-bleed photograph behind the hero type, plus its stencil. On load the
 * stencil is drawn in first and the photograph fills underneath it, so the page
 * opens on the studio's own sequence: line, then ink.
 */
export const HERO_IMAGE: string | null = 'media/hero-reveal.jpg';
export const HERO_STENCIL: string | null = 'media/hero-reveal-stencil.png';

/* ------------------------------------------------------------------ *
 * 2. Storie sulla pelle — pinned scrollytelling
 * ------------------------------------------------------------------ */

/** One real sleeve, photographed shoulder-to-forearm, panned across on scroll. */
export const ARM_STORY_IMAGE: string | null = 'media/story-arm.jpg';
export const ARM_STORY_STENCIL: string | null = 'media/story-arm-stencil.png';

/**
 * Camera stops down that one arm, in physical order.
 *
 * `focus.x/y` are normalised coordinates (0-1) of the point to centre in frame;
 * `focus.scale` is the zoom applied at that stop. The anatomical labels are
 * read off the photograph itself. The captions are NOT — the meaning of each
 * piece belongs to the client who wears it, so every one of them is a
 * placeholder until the real Instagram caption text is pasted in and
 * `placeholder` is flipped to false.
 */
export const ARM_STORY_STOPS: StoryStop[] = [
  {
    anatomicalLabel: 'SPALLA',
    focus: { x: 0.47, y: 0.19, scale: 1.15 },
    caption: '[significato reale da IG — cosa rappresenta questo pezzo per il cliente]',
    placeholder: true,
  },
  {
    anatomicalLabel: 'BRACCIO',
    focus: { x: 0.5, y: 0.38, scale: 1.35 },
    caption: '[significato reale da IG]',
    placeholder: true,
  },
  {
    anatomicalLabel: 'GOMITO',
    focus: { x: 0.46, y: 0.57, scale: 1.3 },
    caption: '[significato reale da IG]',
    placeholder: true,
  },
  {
    anatomicalLabel: 'AVAMBRACCIO',
    focus: { x: 0.46, y: 0.78, scale: 1.15 },
    caption: '[significato reale da IG]',
    placeholder: true,
  },
];

/**
 * How much larger than the sticky panel the camera element is laid out, before
 * any per-stop zoom. The brief called for 160%; the real arm photo in the drop
 * is 1440px on its long edge rather than the 3000px+ it assumed, and at 160%
 * every stop was visibly upscaled — the exact artefact the brief was guarding
 * against. 1.15 keeps enough overscan to pan without exposing an edge while
 * holding the worst-case upscale to roughly 1.5x. Raise this back toward 1.6
 * as soon as a higher-resolution arm photo is dropped in.
 */
export const ARM_STORY_OVERSCAN = 1.15;

/** Width / height of `ARM_STORY_IMAGE`. Update this if the photo is replaced. */
export const ARM_STORY_ASPECT = 1440 / 1711;

/* ------------------------------------------------------------------ *
 * 3. Portfolio — scroll-scale gallery
 * ------------------------------------------------------------------ */

/**
 * Eight finished pieces from the studio archive. Labels describe style and
 * placement only — what is visible in the frame — never the meaning.
 * Worth having Sal confirm the style naming matches how the artists describe
 * their own work.
 */
const work = (slug: string, label: string): WorkImage => ({
  src: `media/${slug}.jpg`,
  stencil: `media/${slug}-stencil.png`,
  label,
});

export const PORTFOLIO_IMAGES: WorkImage[] = [
  work('work-realismo-01', 'Realismo — avambraccio'),
  work('work-ornamentale-01', 'Ornamentale — avambraccio'),
  work('work-fineline-01', 'Fine line — colonna'),
  work('work-realismo-02', 'Realismo — avambraccio'),
  work('work-geometrico-01', 'Geometrico e fine line — avambraccio'),
  work('work-neotrad-01', 'Neo-traditional — braccio'),
  work('work-ornamentale-02', 'Ornamentale — mano'),
  work('work-realismo-03', 'Realismo — avambraccio'),
];

/* ------------------------------------------------------------------ *
 * Equipment cut-outs — overlaid on the type
 * ------------------------------------------------------------------ */

/**
 * Background-removed from the studio's own photographs, not sourced elsewhere.
 * Only two survived at usable quality: the rotary machine and the drawing hand.
 * The gloved-hands and needle-tip crops came back muddy — black nitrile against
 * a dark studio has almost no edge to cut on — so they are not shipped rather
 * than shipped soft.
 */
export const TOOL_MACHINE: string | null = 'media/tool-machine.png';
export const TOOL_STYLUS: string | null = 'media/tool-stylus.png';

/** Studio interior, used beside the filosofia copy. */
export const STUDIO_IMAGE: string | null = 'media/studio-01.jpg';
export const STUDIO_IMAGE_STENCIL: string | null = 'media/studio-01-stencil.png';

/* ------------------------------------------------------------------ *
 * Studio facts — real, do not edit without checking the Google listing
 * ------------------------------------------------------------------ */

export const STUDIO = {
  name: 'InkSide',
  street: 'Piazza Tancredi Galimberti, 9',
  city: '12100 Cuneo CN',
  phoneDisplay: '389 633 6871',
  phoneHref: 'tel:+393896336871',
  rating: '5.0 ★',
  reviews: '103 recensioni',
  reviewsLong: '103 recensioni Google',
} as const;

export const SERVIZI = [
  'Completamento di tatuaggi',
  'Copertura cicatrici',
  'Copertura e revisione',
  'Ritratto realistico fine linea',
  'Botanica e ornamentale',
] as const;
