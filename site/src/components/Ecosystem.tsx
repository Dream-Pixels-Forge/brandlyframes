import { useState } from 'react';

const TABS = ['Packages', 'Engine', 'Agent'];

const PACKAGES = [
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

const ENGINE = [
  { name: 'Deterministic core', description: 'Same frame + props → identical pixels, on any machine.' },
  { name: 'Parallel renderer', description: 'Chunked frame ranges across workers. Resumable, cancellable, auto-retry.' },
  { name: 'FrameStore', description: 'Frame-exact video with rational timebase, VFR normalization, alpha.' },
];

const AGENT = [
  { name: 'MCP server', description: 'List compositions, edit props, render stills/videos, inspect timeline.' },
  { name: 'Tool schemas', description: 'Typed JSON-RPC tools your agent can call — no prompt-hacking the CLI.' },
  { name: 'Render receipts', description: 'Every render returns frame count, duration and drift: zero.' },
];

const CATALOG: Record<string, { name: string; description: string }[]> = {
  Packages: PACKAGES,
  Engine: ENGINE,
  Agent: AGENT,
};

export function Ecosystem() {
  const [tab, setTab] = useState('Packages');
  const items = CATALOG[tab];

  return (
    <section id="ecosystem" className="bf-dark" style={{ padding: 'var(--section-pad) 5vw', background: 'var(--dk-1)' }} aria-labelledby="ecosystem-heading">
      <div style={{ maxWidth: 'var(--max-w-2)', margin: '0 auto' }}>
        <div className="gf-head gf-dark">
          <p className="eyebrow">One job per package</p>
          <h2 id="ecosystem-heading" className="gf-h2 mt-4">
            The library.<span> Find a starting point.</span>
          </h2>
          <p className="gf-sub mt-5">
            Ten packages, one responsibility each. Pick only what you need — or hand the whole stack to an agent.
          </p>
        </div>

        <div className="bf-tabs mt-10" role="tablist" aria-label="Ecosystem catalog">
          {TABS.map((t) => (
            <button key={t} type="button" className="bf-tab" aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        <div
          className="mt-8"
          style={{ display: 'grid', gridTemplateColumns: tab === 'Packages' ? 'repeat(3,1fr)' : 'repeat(3,1fr)', gap: 18 }}
        >
          {items.map((p) => (
            <article
              key={p.name}
              className="card-hover"
              style={{ background: 'var(--dk-4)', border: '1px solid var(--card-line)', borderRadius: 16, padding: '18px 20px' }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="grid shrink-0 place-items-center"
                  style={{
                    width: 38, height: 38, borderRadius: 10,
                    background: 'rgba(51,239,171,.1)', color: 'var(--mint)',
                    border: '1px solid rgba(51,239,171,.25)',
                  }}
                >
                  <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                </span>
                <h3 className="font-mono text-[14px]" style={{ color: 'var(--on)' }}>{p.name}</h3>
              </div>
              <p className="mt-3 text-[14px] leading-relaxed" style={{ color: 'var(--on2)' }}>{p.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Ecosystem;
