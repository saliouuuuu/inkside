import { PLACEHOLDER_NOTE, SERVIZI, STUDIO, STUDIO_IMAGE } from '../assets';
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

export function Filosofia() {
  const ref = useRevealOnScroll<HTMLDivElement>();

  return (
    <section id="filosofia" className="bg-paper py-24 lg:py-32">
      <div ref={ref} className="fade-up mx-auto max-w-6xl px-5 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-line">Filosofia</p>
        <h2 className="mt-4 max-w-[18ch] font-serif-i text-3xl leading-tight sm:text-4xl md:text-5xl">
          Cosa c'è dietro al prezzo di un tatuaggio.
        </h2>

        <div className="mt-14 grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <dl className="flex flex-col gap-12">
            {FILOSOFIA.map((item) => (
              <div key={item.label} className="border-t border-hairline pt-6">
                <dt className="font-mono text-xs uppercase tracking-[0.14em] text-line">
                  {item.label}
                </dt>
                <dd className="mt-4">
                  <p className="font-serif-i text-2xl leading-snug sm:text-3xl">{item.lead}</p>
                  <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-muted">
                    {item.body}
                  </p>
                </dd>
              </div>
            ))}
          </dl>

          <figure className="lg:pt-6">
            <div className="aspect-[4/5] w-full overflow-hidden bg-paper-dim">
              {STUDIO_IMAGE ? (
                <img
                  src={STUDIO_IMAGE}
                  alt="Lo studio InkSide a Cuneo"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full items-center justify-center px-4 text-center font-mono text-[10px] tracking-[0.08em] text-muted">
                  {PLACEHOLDER_NOTE}
                </span>
              )}
            </div>
            <figcaption className="mt-3 font-mono text-[11px] tracking-[0.08em] text-muted">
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
    <section id="servizi" className="bg-paper py-24 lg:py-32">
      <div ref={ref} className="fade-up mx-auto max-w-6xl px-5 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-line">Servizi</p>
        <h2 className="mt-4 max-w-[16ch] font-serif-i text-3xl leading-tight sm:text-4xl md:text-5xl">
          Quello su cui lavoriamo.
        </h2>

        <ul className="mt-12 border-t border-hairline">
          {SERVIZI.map((servizio, i) => (
            <li
              key={servizio}
              className="flex items-baseline gap-5 border-b border-hairline py-5 sm:gap-8"
            >
              <span className="font-mono text-xs text-line-soft">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-lg sm:text-xl">{servizio}</span>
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
    <section id="recensioni" className="bg-paper py-24 lg:py-32">
      <div ref={ref} className="fade-up mx-auto max-w-4xl px-5 text-center lg:px-10">
        <h2 className="font-mono text-xs font-normal uppercase tracking-[0.18em] text-line">
          Recensioni
        </h2>

        <p className="mt-8 font-serif-i text-5xl leading-none sm:text-6xl">{STUDIO.rating}</p>
        <p className="mt-3 font-mono text-xs tracking-[0.12em] text-muted">{STUDIO.reviewsLong}</p>

        {/* The rating and the count are real Google figures. The quote itself is
            not written here — a made-up testimonial on a real studio's page is
            exactly the kind of thing that must come from the source. */}
        <blockquote className="mt-12 border-y border-hairline py-12">
          <p className="font-serif-i text-2xl leading-snug text-muted sm:text-3xl">
            [testo reale di una recensione Google — da incollare]
          </p>
          <footer className="mt-6 font-mono text-[11px] tracking-[0.08em] text-muted">
            {PLACEHOLDER_NOTE}
          </footer>
        </blockquote>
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
    <footer id="contatti" className="bg-paper pb-12 pt-24 lg:pt-32">
      <div ref={ref} className="fade-up mx-auto max-w-6xl px-5 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-line">Contatti</p>
        <h2 className="mt-4 max-w-[16ch] font-serif-i text-3xl leading-tight sm:text-4xl md:text-5xl">
          Passa a trovarci.
        </h2>

        <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <address className="not-italic">
            <dl className="border-t border-hairline">
              <div className="border-b border-hairline py-5">
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  Indirizzo
                </dt>
                <dd className="mt-2 text-lg">
                  {STUDIO.street}
                  <br />
                  {STUDIO.city}
                </dd>
              </div>
              <div className="border-b border-hairline py-5">
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  Telefono
                </dt>
                <dd className="mt-2 text-lg">
                  <a href={STUDIO.phoneHref} className="underline-offset-4 hover:underline">
                    {STUDIO.phoneDisplay}
                  </a>
                </dd>
              </div>
              <div className="border-b border-hairline py-5">
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  Valutazione
                </dt>
                <dd className="mt-2 text-lg">
                  {STUDIO.rating} — {STUDIO.reviewsLong}
                </dd>
              </div>
            </dl>

            <a
              href={STUDIO.phoneHref}
              className="mt-8 inline-block bg-ink px-6 py-3 text-sm tracking-wide text-paper transition-opacity hover:opacity-85"
            >
              Chiama lo studio
            </a>
          </address>

          {/* Map placeholder: an embedded Google map sets third-party cookies,
              so which embed (or static image) ships is the studio's call. */}
          <div>
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-paper-dim">
              <span className="px-6 text-center font-mono text-[10px] tracking-[0.08em] text-muted">
                MAPPA DA INSERIRE — vedi asset reali
              </span>
            </div>
            <a
              href={mapsHref}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-3 inline-block font-mono text-[11px] tracking-[0.08em] text-line underline-offset-4 hover:underline"
            >
              Apri in Google Maps ↗
            </a>
          </div>
        </div>

        <div className="mt-20 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-6 font-mono text-[11px] tracking-[0.08em] text-muted">
          <span>© {new Date().getFullYear()} {STUDIO.name} — Cuneo</span>
          <span>
            {STUDIO.rating} — {STUDIO.reviews}
          </span>
        </div>
      </div>
    </footer>
  );
}
