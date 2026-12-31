import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Features } from './components/Features';
import { Ecosystem } from './components/Ecosystem';
import { CTA } from './components/CTA';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <div id="top" className="min-h-screen bg-bg-primary text-text-primary font-ui">
      <Navbar />
      <Hero />
      <Features />
      <Ecosystem />
      <CTA />
      <Footer />
    </div>
  );
}
