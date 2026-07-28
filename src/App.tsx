import Hero from './components/Hero';
import Statement from './components/Statement';
import StorieSullaPelle from './components/StorieSullaPelle';
import Portfolio from './components/Portfolio';
import { Contatti, Filosofia, Recensioni, Servizi } from './components/Sections';

export default function App() {
  return (
    <main id="top" className="min-h-screen">
      {/* Fixed behind everything: the drifting warm field, then grain over it. */}
      <div aria-hidden="true" className="aurora">
        <div className="aurora-blob aurora-a" />
        <div className="aurora-blob aurora-b" />
        <div className="aurora-blob aurora-c" />
      </div>
      <div aria-hidden="true" className="grain" />

      <Hero />
      <Filosofia />
      <Statement />
      <StorieSullaPelle />
      <Portfolio />
      <Servizi />
      <Recensioni />
      <Contatti />
    </main>
  );
}
