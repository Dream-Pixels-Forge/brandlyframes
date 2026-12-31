export function Hero() {
  return (
    <section className="section pt-20 lg:pt-28 grain overflow-hidden" aria-labelledby="hero-heading">
      <div className="hero-flare" aria-hidden="true" />
      <div className="container-narrow relative">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 badge-accent mb-6 animate-fade-in">
            <span className="relative flex h-2 w-2">
              <span className="animate-pulse-orange absolute inset-0 h-full w-full rounded-full bg-accent opacity-75" />
              <span className="relative block h-full w-full rounded-full bg-accent" />
            </span>
            <span className="text-caption">v0.1.0 — Public Beta</span>
          </span>

          <h1 
            id="hero-heading" 
            className="text-display-xl font-display text-text-primary mb-6 animate-slide-up stagger-1"
          >
            Programmatic Video SDK<br />
            <span className="text-gradient">for React</span>
          </h1>
          
          <p className="text-body-lg text-text-muted mb-10 animate-slide-up stagger-2 max-w-2xl mx-auto">
            A video is a pure function of the frame number: <code className="code-inline">frame → pixels</code>. 
            Write React components, preview them live, and render to MP4/WebM/GIF/PNG — locally or in the cloud.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up stagger-3">
            <a href="#install" className="btn-primary px-8 py-3 text-body">
              Get Started
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </a>
            <a href="https://github.com/Dream-Pixels-Forge/brandlyframes/blob/main/docs/API.md" className="btn-secondary px-8 py-3 text-body">
              API Reference
            </a>
            <a 
              href="https://github.com/Dream-Pixels-Forge/brandlyframes" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-ghost px-8 py-3 text-body"
            >
              View on GitHub
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
              </svg>
            </a>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-center gap-8 text-text-muted animate-fade-in stagger-4">
            <div className="flex items-center gap-2 text-caption">
              <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
              <span>MIT Licensed</span>
            </div>
            <div className="flex items-center gap-2 text-caption">
              <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
              <span>Free for commercial use</span>
            </div>
            <div className="flex items-center gap-2 text-caption">
              <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
              <span>No render fees</span>
            </div>
            <div className="flex items-center gap-2 text-caption">
              <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
              <span>TypeScript native</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto px-4 md:px-6 lg:px-8 pt-16">
        <div className="max-w-[1200px] grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="animate-slide-up stagger-5">
            <div className="card overflow-hidden shadow-[0_0_80px_rgba(255,106,0,0.07)]">
              <div className="bg-surface-elevated border-b border-border-primary px-4 py-3 flex items-center gap-3">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-border-primary" />
                  <span className="w-2.5 h-2.5 rounded-full bg-border-primary" />
                  <span className="w-2.5 h-2.5 rounded-full bg-accent/60" />
                </span>
                <span className="text-caption text-text-muted font-mono">App.tsx</span>
                <span className="flex-1" />
                <span className="badge-muted">TypeScript</span>
              </div>
              <pre className="code-block rounded-none border-0 max-h-[480px] overflow-y-auto"><code>{`import { registerRoot, Composition, useCurrentFrame, spring, interpolate } from 'brandlyframes';

const Intro = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1]);
  const scale = spring({ frame, fps: 30, durationInFrames: 60, from: 0.5, to: 1.2 });

  return (
    <div style={{ 
      background: '#0A0A0A',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#FF6A00', fontSize: '4rem', fontFamily: 'Bebas Neue, sans-serif',
      transform: \`scale(\${scale})\`, opacity,
    }}>
      BRANDLYFRAMES
    </div>
  );
};

const App = () => (
  <Composition id="intro" component={Intro} durationInFrames={120} fps={30} width={1920} height={1080} />
);

registerRoot(App);`}</code></pre>
            </div>
          </div>

          <div className="animate-slide-up stagger-6">
            <div className="card overflow-hidden shadow-[0_0_80px_rgba(255,106,0,0.07)] bg-bg-primary">
              <div className="relative aspect-video rounded-xl overflow-hidden border border-border-primary bg-black flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="relative">
                    <div className="animate-pulse absolute inset-0 bg-accent/10 rounded-full blur-[20px]" />
                    <span className="relative z-10 font-display text-display-lg text-accent tracking-wide uppercase leading-none">
                      HELLO<br />
                      BRANDLYFRAMES
                    </span>
                  </div>
                  <div className="mt-6 flex items-center justify-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-accent animate-bounce" />
                    <span className="text-caption text-text-muted font-mono">frame 42 / 120</span>
                    <div className="w-2 h-2 rounded-full bg-accent/50" />
                  </div>
                </div>
              </div>
              <div className="bg-surface-elevated border-t border-border-primary px-4 py-3 flex items-center gap-3">
                <span className="text-caption text-text-muted font-mono">Render Output</span>
                <span className="flex-1" />
                <span className="badge-muted">60 fps • 1080p</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
