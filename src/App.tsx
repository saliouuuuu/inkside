import Hero from './components/Hero';
import StorieSullaPelle from './components/StorieSullaPelle';
import Portfolio from './components/Portfolio';
import { Contatti, Filosofia, Recensioni, Servizi } from './components/Sections';

export default function App() {
  return (
    <main className="min-h-screen bg-paper">
      <Hero />
      <Filosofia />
      <StorieSullaPelle />
      <Portfolio />
      <Servizi />
      <Recensioni />
      <Contatti />
    </main>
  );
}
