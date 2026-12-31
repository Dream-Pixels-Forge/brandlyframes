import { useState } from 'react';

const PANES = [
  {
    key: 'library',
    label: 'Library',
    body: (
      <ul className="space-y-2">
        {[
          ['@brandlyframes/core', 'Timeline engine, hooks, primitives'],
          ['@brandlyframes/frames', 'FrameStore · WebCodecs · FFmpeg'],
          ['@brandlyframes/transitions', 'Slide · wipe · crossfade'],
        ].map(([n, d]) => (
          <li key={n} className="rounded-[10px] p-3" style={{ background: 'var(--dk-3)', border: '1px solid var(--card-line)' }}>
            <p className="font-mono text-[12px] text-on">{n}</p>
            <p className="text-[12px]" style={{ color: 'var(--on3)' }}>{d}</p>
          </li>
        ))}
      </ul>
    ),
  },
  {
    key: 'result',
    label: 'Result',
    body: (
      <div className="grid place-items-center rounded-[10px] p-6" style={{ background: 'radial-gradient(#ffffff08 .5px, transparent 1px) 10px 10px, var(--dk-3)', border: '1px solid var(--card-line)' }}>
        <p className="font-display text-2xl font-semibold tracking-tight text-on">frame 42 → pixels</p>
        <p className="mt-2 font-mono text-[12px]" style={{ color: 'var(--mint)' }}>120 frames · 60 fps · 1080p</p>
      </div>
    ),
  },
  {
    key: 'chat',
    label: 'Chat',
    body: (
      <div className="space-y-2">
        <div className="rounded-xl p-3 text-[13px]" style={{ background: 'rgba(51,239,171,.08)', border: 'inset 0 0 0 1px rgba(51,239,171,.25)', color: 'var(--on)' }}>
          <span className="font-mono text-[11px] text-mint">agent</span> — Rendered 120 frames in 1.2s, 0 drift.
        </div>
        <div className="rounded-xl p-3 text-[13px]" style={{ background: 'var(--dk-5)', border: '1px solid var(--card-line)', color: 'var(--on2)' }}>
          Swap the transition to crossfade at frame 60.
        </div>
      </div>
    ),
  },
];

const BENEFITS = [
  { t: 'One job per package', d: 'Core, renderer, player, frames — each a single-responsibility module.' },
  { t: 'Pure frame functions', d: 'Video as f(frame) → pixels. No timeline DSL, no plugins, no magic.' },
  { t: 'Render anywhere', d: 'Browser, Node, workers, Lambda, Cloud Run — same pixels.' },
  { t: 'Agent-ready from day one', d: 'MCP server ships with the SDK: list, edit, render, inspect.' },
];

export function Why() {
  const [pane, setPane] = useState(PANES[0].key);

  return (
    <section id="features" className="bf-dark" style={{ padding: 'var(--section-pad) 5vw' }} aria-labelledby="why-heading">
      <div style={{ maxWidth: 'var(--max-w-4)', margin: '0 auto' }}>
        <div className="gf-head gf-dark">
          <p className="eyebrow justify-center" style={{ display: 'inline-flex', justifyContent: 'center' }}>Determinism first</p>
          <h2 id="why-heading" className="gf-h2 mt-4">
            Why <span>BrandlyFrames</span>?
          </h2>
          <p className="gf-sub mt-5">
            One job per package. One render that can&apos;t drift. A deterministic video engine for React,
            shaped like the reference you know: configurator, benefit strip, and the real SDK underneath.
          </p>
        </div>

        {/* 3-pane configurator mock */}
        <div className="mx-auto mt-14" style={{ maxWidth: 'var(--max-w-4)' }}>
          <div className="bf-tabs" role="tablist" aria-label="SDK surfaces">
            {PANES.map((p) => (
              <button
                key={p.key}
                type="button"
                className="bf-tab"
                role="tab"
                aria-selected={pane === p.key}
                aria-pressed={pane === p.key}
                onClick={() => setPane(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div
            className="relative mt-6 rounded-2xl p-6"
            style={{
              background: 'var(--dk-2)',
              border: '1px solid var(--card-line2)',
              borderRadius: 18,
              minHeight: 280,
              boxShadow: '0 25px 54px -21px rgba(6,37,30,.6)',
            }}
            role="tabpanel"
          >
            {PANES.find((p) => p.key === pane)?.body}
            <span className="absolute right-4 top-4 font-mono text-[11px]" style={{ color: 'var(--on3)' }}>
              {pane === 'library' ? 'pkgs' : pane === 'result' ? 'out.mp4' : 'mcp'}
            </span>
          </div>
        </div>

        {/* Benefit strip (gfy-why rhythm: 4-col, top hairline) */}
        <div
          className="mt-16"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4,1fr)',
            gap: 'clamp(22px,3vw,54px)',
            maxWidth: 'var(--max-w-1)',
            margin: 'clamp(42px,4vw,70px) auto 0',
            borderTop: '1px solid var(--hair)',
            paddingTop: 'clamp(42px,4vw,70px)',
          }}
        >
          {BENEFITS.map((b, i) => (
            <div key={b.t}>
              <span
                className="grid place-items-center"
                style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: 'var(--dk-4)', border: '1px solid var(--card-line)',
                  color: i === 0 ? 'var(--accent)' : 'var(--mint)',
                }}
              >
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                  {i === 0 && <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5 9 19.5m0-12L4.5 15m9.75-9.75L4.5 15m4.5 0h4.5M15 4.5h4.5v4.5" />}
                  {i === 1 && <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 1 0 15 0m-15 0a7.5 7.5 0 1 1 15 0m-15 0h15M12 4.5v15" />}
                  {i === 2 && <path strokeLinecap="round" strokeLinejoin="round" d="M3 15 12 3l9 12M5 21h14M9 21v-6h6v6" />}
                  {i === 3 && <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2Z" />}
                </svg>
              </span>
              <h3 className="mt-4" style={{ fontSize: 'var(--text-h3)', fontWeight: 650, color: 'var(--on)' }}>{b.t}</h3>
              <p className="mt-1.5" style={{ fontSize: 'var(--text-small)', color: 'var(--on2)', lineHeight: 1.55 }}>{b.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Why;
