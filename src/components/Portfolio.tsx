import InkImage from './InkImage';
import { SectionHeading } from './Sections';
import { PORTFOLIO_IMAGES } from '../assets';
import { useRevealOnScroll } from '../lib/hooks';

export default function Portfolio() {
  const headingRef = useRevealOnScroll<HTMLDivElement>();

  return (
    <section id="portfolio" className="relative py-20 lg:py-28">
      <div ref={headingRef} className="fade-up mx-auto max-w-7xl px-5 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-bronze">Portfolio</p>
        <SectionHeading width="max-w-[20ch]">Quello che esce dallo studio.</SectionHeading>
      </div>

      {/* Hairline colour sits on the grid and shows only through the 2px gaps,
          hence the separate padding wrapper. */}
      <div className="mx-auto mt-12 max-w-7xl px-5 lg:px-10">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {PORTFOLIO_IMAGES.map((image, i) => (
            <figure key={`${image.src ?? 'placeholder'}-${i}`} className="group relative">
              <InkImage
                src={image.src}
                stencil={image.stencil}
                alt={image.label}
                ratio="aspect-[3/4]"
                className="glass-lift"
              >
                <figcaption
                  className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-card bg-gradient-to-t from-black/90 to-transparent p-4 font-mono text-[10px] leading-tight tracking-[0.06em] text-bone
                             opacity-70 transition-opacity duration-300
                             md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
                >
                  {image.label}
                </figcaption>
              </InkImage>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
