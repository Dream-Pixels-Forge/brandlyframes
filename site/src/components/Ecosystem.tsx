export function Ecosystem() {
  const packages = [
    { name: '@brandlyframes/core', description: 'Timeline engine, hooks, primitives, animation utils' },
    { name: '@brandlyframes/renderer', description: 'Headless Chrome capture, FFmpeg stitch, audio mixing' },
    { name: '@brandlyframes/player', description: 'Embeddable web player with controls & ref API' },
    { name: '@brandlyframes/frames', description: 'Frame-exact video: FrameStore, WebCodecs, FFmpeg backends' },
    { name: '@brandlyframes/bundler', description: 'esbuild/Vite bundling with asset manifest' },
    { name: '@brandlyframes/studio', description: 'Live editor: sidebar, scrubber, props editor, error overlay' },
    { name: '@brandlyframes/cloud', description: 'AWS Lambda & GCP Cloud Run parallel rendering' },
    { name: '@brandlyframes/transitions', description: 'Slide, wipe, crossfade, custom transitions' },
    { name: '@brandlyframes/captions', description: 'SRT/VTT parsing, karaoke, safe-area positioning' },
    { name: '@brandlyframes/three', description: 'Three.js integration for 3D scenes' },
  ];

  return (
    <section id="ecosystem" className="section" aria-labelledby="ecosystem-heading">
      <div className="container">
        <header className="text-center mb-16">
          <p className="eyebrow justify-center">One job per package</p>
          <h2 id="ecosystem-heading" className="text-heading-xl mb-4">Modular Ecosystem</h2>
          <p className="text-body-lg text-text-muted max-w-2xl mx-auto">
            Pick only what you need. Each package has a single responsibility.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg, index) => (
            <article 
              key={pkg.name} 
              className="card-hover p-6 animate-on-scroll"
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-accent-dim flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-heading-sm mb-1 font-mono text-sm">{pkg.name}</h3>
                  <p className="text-body-sm text-text-muted">{pkg.description}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
