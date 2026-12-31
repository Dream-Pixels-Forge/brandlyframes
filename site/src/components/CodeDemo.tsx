import { useState } from 'react';

const CODE = `import { Composition, useCurrentFrame, spring } from '@brandlyframes/core';

const Title = () => {
  const frame = useCurrentFrame();
  const scale = spring({ frame, fps: 60, durationInFrames: 45, from: 0.6, to: 1 });
  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100%', background: '#0B0D0C',
      color: '#33EFAB', fontSize: '64px', fontFamily: 'Hanken Grotesk, sans-serif',
      transform: \`scale(\${scale})\` }}>
      Compiled, not rendered.
    </div>
  );
};

export const TitleComp = (
  <Composition id="title" component={Title}
    durationInFrames={120} fps={60} width={1920} height={1080} />
);`;

const MODES = ['Browser', 'Node', 'Workers', 'Cloud'] as const;

export function CodeDemo() {
  const [mode, setMode] = useState<(typeof MODES)[number]>('Browser');

  return (
    <section id="code" className="bf-dark" style={{ padding: 'var(--section-pad-dark) 5vw' }} aria-labelledby="code-heading">
      <div style={{ maxWidth: 'var(--max-w-2)', margin: '0 auto' }}>
        {/* 2-column head (reference .ix-head) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.04fr 1fr', gap: 32, alignItems: 'end' }}>
          <div>
            <p className="eyebrow">The IDE</p>
            <h2 id="code-heading" className="gf-h2 gf-dark mt-4" style={{ fontSize: 'clamp(42px,4.35vw,67px)', maxWidth: 'none', marginInline: 0 }}>
              Build in one place.<br />
              <span>Reuse everywhere.</span>
            </h2>
          </div>
          <p className="gf-sub gf-dark" style={{ marginInline: 0, textAlign: 'left' }}>
            The same composition runs in the studio scrubber, headless Chrome, worker pools,
            and your cloud provider — and it produces the same pixels every time.
          </p>
        </div>

        {/* IDE panel */}
        <div
          className="mt-12"
          style={{
            background: '#101112',
            border: '1px solid #ffffff26',
            borderRadius: 18,
            display: 'grid',
            gridTemplateColumns: 'minmax(267px,314px) 1fr',
          }}
        >
          {/* Left panel: filename + runtime chips + live status */}
          <div style={{ background: 'var(--dk-4)', boxShadow: 'inset 0 0 0 1px var(--card-line)' }} className="p-5">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-accent grid place-items-center"><span className="w-1.5 h-1.5 border border-bg-primary rounded-[1px]" /></span>
              <span className="font-mono text-[13px] text-on2">title.tsx</span>
              <span
                style={{
                  marginLeft: 'auto',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  background: '#162e24',
                  border: 'inset 0 0 0 1px #6cf4b555',
                  color: 'var(--mint)',
                  padding: '2px 9px',
                  borderRadius: 999,
                }}
              >
                ready
              </span>
            </div>

            <div className="bf-tabs mt-4" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }} role="tablist" aria-label="Runtime">
              {MODES.map((m) => (
                <button key={m} type="button" className="bf-tab" style={{ height: '2.4em' }} aria-pressed={mode === m} onClick={() => setMode(m)}>
                  {m}
                </button>
              ))}
            </div>

            <p className="mt-4 font-mono text-[11px] leading-relaxed" style={{ color: 'var(--on3)' }}>
              {mode === 'Cloud'
                ? 'Lambda + GCP parallel render · 4K preset'
                : `${mode} runtime · 1 request per shot`}
            </p>
          </div>

          {/* Right panel: code */}
          <div className="p-5 sm:p-6">
            <pre className="code-block"><code>{CODE}</code></pre>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                className="btn-primary"
                href="https://github.com/Dream-Pixels-Forge/brandlyframes/blob/main/docs/getting-started.md"
                target="_blank"
                rel="noopener noreferrer"
              >
                Read the docs
              </a>
              <a
                className="btn-ghost"
                href="https://github.com/Dream-Pixels-Forge/brandlyframes"
                target="_blank"
                rel="noopener noreferrer"
              >
                Source
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CodeDemo;
