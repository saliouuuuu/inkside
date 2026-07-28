import InkImage from './InkImage';
import InkText from './InkText';
import {
  PLACEHOLDER_NOTE,
  SERVIZI,
  STUDIO,
  STUDIO_IMAGE,
  STUDIO_IMAGE_STENCIL,
  TOOL_STYLUS,
} from '../assets';
import { useRevealOnScroll } from '../lib/hooks';

/**
 * Every line of copy in this file is InkSide's own, transcribed from the studio's
 * Instagram carousel about what sits behind the price of a tattoo. Nothing here
 * is written on their behalf.
 */
const FILOSOFIA = [
  {
    label: 'Il tempo di disegno',
    lead: 'Il tuo tatuaggio inizia molto prima di accendere la macchinetta.',
    body: 'Dietro ogni pezzo ci sono ore di pianificazione, composizione e adattamento perfetto alle linee del tuo corpo.',
  },
  {
    label: "L'esperienza",
    lead: 'Non stai pagando solo per qualche ora sulla sedia.',
    body: 'Ti stai affidando ad anni di pratica, formazione continua e criterio artistico.',
  },
];

/** Section eyebrow — bronze mono label, used at the top of every section. */
function Eyebrow({ children, as = 'p' }: { children: string; as?: 'p' | 'h2' }) {
  const Tag = as;
  return (
    <Tag className="font-mono text-xs font-normal uppercase tracking-[0.18em] text-bronze">
      {children}
    </Tag>
  );
}

/** Display face and scale for every section headline. */
const HEADING_TYPE = 'font-serif-i text-display';

/**
 * Section headline, inked in on scroll.
 *
 * The type classes go on *both* elements, which looks redundant and is not:
 *
 * - The h2 needs them because `ch` resolves against the element the width is
 *   written on. On an unsized h2, `max-w-[22ch]` measures against the 16px body
 *   font and wraps the headline one word per line.
 * - The inner span needs them because the global `* { font-family: 'Inter' }`
 *   rule the brief specifies matches every descendant directly, which beats
 *   inheritance from the parent — so a serif set only on the h2 never reaches
 *   the text inside it.
 */
export function SectionHeading({ children, width }: { children: string; width: string }) {
  return (
    <h2 className={`mt-5 ${HEADING_TYPE} ${width}`}>
      <InkText className={`block ${HEADING_TYPE}`}>{children}</InkText>
    </h2>
  );
}

export function Filosofia() {
  const ref = useRevealOnScroll<HTMLDivElement>();

  return (
    <section id="filosofia" className="relative py-20 lg:py-28">
      <div ref={ref} className="fade-up relative mx-auto max-w-7xl px-5 lg:px-10">
        <Eyebrow>Filosofia</Eyebrow>

        <div className="relative">
          <SectionHeading width="max-w-[18ch]">
            Cosa c'è dietro al prezzo di un tatuaggio.
          </SectionHeading>

          {/* The drawing hand, at the headline — this section is about the hours
              of drawing that happen before the machine is switched on, so the
              stylus belongs with the words. Positioned against the heading
              block rather than the section so it lands past the end of the last
              line: anchored to the section it sat squarely on "prezzo", and a
              buried word is worse than no overlap. */}
          {TOOL_STYLUS && (
            <img
              src={TOOL_STYLUS}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="pointer-events-none absolute -right-[2%] top-[34%] hidden w-[32%] max-w-[360px] lg:block"
              style={{
                transform: 'rotate(6deg)',
                filter:
                  'drop-shadow(0 0 30px rgba(201,151,79,0.22)) drop-shadow(0 20px 38px rgba(0,0,0,0.85))',
              }}
            />
          )}
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <dl className="flex flex-col gap-6">
            {FILOSOFIA.map((item) => (
              <div key={item.label} className="glass rounded-sm p-7 sm:p-9">
                <dt className="font-mono text-xs uppercase tracking-[0.14em] text-bronze">
                  {item.label}
                </dt>
                <dd className="mt-5">
                  <p className="font-serif-i text-2xl leading-snug text-bone sm:text-3xl">
                    {item.lead}
                  </p>
                  <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-muted">
                    {item.body}
                  </p>
                </dd>
              </div>
            ))}
          </dl>

          <figure className="relative lg:pt-4">
            <InkImage
              src={STUDIO_IMAGE}
              stencil={STUDIO_IMAGE_STENCIL}
              alt="Lo studio InkSide a Cuneo"
              ratio="aspect-[4/5]"
            />

            <figcaption className="mt-4 font-mono text-[11px] tracking-[0.08em] text-muted">
              {STUDIO.street} — {STUDIO.city}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

export function Servizi() {
  const ref = useRevealOnScroll<HTMLDivElement>();

  return (
    <section id="servizi" className="relative py-20 lg:py-28">
      <div ref={ref} className="fade-up mx-auto max-w-7xl px-5 lg:px-10">
        <Eyebrow>Servizi</Eyebrow>

        <SectionHeading width="max-w-[16ch]">Quello su cui lavoriamo.</SectionHeading>

        <ul className="glass mt-12 rounded-sm px-7 sm:px-10">
          {SERVIZI.map((servizio, i) => (
            <li
              key={servizio}
              className="group flex items-baseline gap-5 border-b border-hairline py-6 last:border-b-0 sm:gap-10"
            >
              <span className="font-mono text-xs text-bronze">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-lg text-bone transition-colors group-hover:text-bronze sm:text-2xl">
                {servizio}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Recensioni() {
  const ref = useRevealOnScroll<HTMLDivElement>();

  return (
    <section id="recensioni" className="relative py-20 lg:py-28">
      <div ref={ref} className="fade-up mx-auto max-w-4xl px-5 text-center lg:px-10">
        <Eyebrow as="h2">Recensioni</Eyebrow>

        <div className="glass glass-bronze mt-10 rounded-sm px-6 py-14 sm:px-12 sm:py-16">
          <p className="font-serif-i text-display leading-none text-bone">{STUDIO.rating}</p>
          <p className="mt-5 font-mono text-xs tracking-[0.12em] text-muted">
            {STUDIO.reviewsLong}
          </p>

          {/* The rating and the count are real Google figures. The quote itself
              is not written here — a made-up testimonial on a real studio's page
              is exactly the kind of thing that must come from the source. */}
          <blockquote className="mt-12 border-t border-hairline pt-12">
            <p className="font-serif-i text-2xl leading-snug text-muted sm:text-3xl">
              [testo reale di una recensione Google — da incollare]
            </p>
            <footer className="mt-6 font-mono text-[11px] tracking-[0.08em] text-muted">
              {PLACEHOLDER_NOTE}
            </footer>
          </blockquote>
        </div>
      </div>
    </section>
  );
}

export function Contatti() {
  const ref = useRevealOnScroll<HTMLDivElement>();
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${STUDIO.name} ${STUDIO.street} ${STUDIO.city}`,
  )}`;

  return (
    <footer id="contatti" className="relative pb-10 pt-20 lg:pt-28">
      <div ref={ref} className="fade-up mx-auto max-w-7xl px-5 lg:px-10">
        <Eyebrow>Contatti</Eyebrow>

        <SectionHeading width="max-w-[16ch]">Passa a trovarci.</SectionHeading>

        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <address className="not-italic">
            <dl className="glass rounded-sm px-7 sm:px-9">
              <div className="border-b border-hairline py-6">
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  Indirizzo
                </dt>
                <dd className="mt-2 text-lg text-bone">
                  {STUDIO.street}
                  <br />
                  {STUDIO.city}
                </dd>
              </div>
              <div className="border-b border-hairline py-6">
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  Telefono
                </dt>
                <dd className="mt-2 text-lg">
                  <a
                    href={STUDIO.phoneHref}
                    className="text-bone underline-offset-4 transition-colors hover:text-bronze hover:underline"
                  >
                    {STUDIO.phoneDisplay}
                  </a>
                </dd>
              </div>
              <div className="py-6">
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  Valutazione
                </dt>
                <dd className="mt-2 text-lg text-bone">
                  {STUDIO.rating} — {STUDIO.reviewsLong}
                </dd>
              </div>
            </dl>

            <a
              href={STUDIO.phoneHref}
              className="mt-9 inline-block bg-bone px-6 py-3 text-sm tracking-wide text-concrete transition-colors hover:bg-bronze"
            >
              Chiama lo studio
            </a>
          </address>

          {/* Map placeholder: an embedded Google map sets third-party cookies,
              so which embed (or static image) ships is the studio's call. */}
          <div>
            <div className="glass flex aspect-[4/3] w-full items-center justify-center rounded-sm">
              <span className="px-6 text-center font-mono text-[10px] tracking-[0.08em] text-muted">
                MAPPA DA INSERIRE — vedi asset reali
              </span>
            </div>
            <a
              href={mapsHref}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-4 inline-block font-mono text-[11px] tracking-[0.08em] text-bronze underline-offset-4 hover:underline"
            >
              Apri in Google Maps ↗
            </a>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-7 font-mono text-[11px] tracking-[0.08em] text-muted">
          <span>
            © {new Date().getFullYear()} {STUDIO.name} — Cuneo
          </span>
          <span>
            {STUDIO.rating} — {STUDIO.reviews}
          </span>
        </div>
      </div>
    </footer>
  );
}
