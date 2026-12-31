import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Why } from './components/Why';
import { Workflow } from './components/Workflow';
import { CodeDemo } from './components/CodeDemo';
import { Ecosystem } from './components/Ecosystem';
import { Showreel } from './components/Showreel';
import { Pricing } from './components/Pricing';
import { Faq } from './components/Faq';
import { Cta } from './components/CTA';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <div id="top" className="font-body min-h-screen bg-bg-primary text-text-primary">
      <Navbar />
      <main>
        <Hero />
        <Why />
        <Workflow />
        <CodeDemo />
        <Ecosystem />
        <Showreel />
        <Pricing />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
