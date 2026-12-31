/** Workflow — reference .gfw: 4-step left list + 16:10 preview window. Dark band. */
export function Workflow() {
  const steps = [
    { t: 'Write', d: 'React components as pure functions of the frame number.' },
    { t: 'Preview', d: 'Scrub live in the browser — every frame is real pixels.' },
    { t: 'Render', d: 'Parallel workers, resumable, deterministic output.' },
    { t: 'Ship', d: 'MP4 / WebM / GIF / PNG sequence. Anywhere.' },
  ];

  return (
    <section id="workflow" className="bf-dark grain" style={{ padding: 'var(--section-pad-dark) 5vw' }} aria-labelledby="workflow-heading">
      <div style={{ maxWidth: 'var(--max-w-2)', margin: '0 auto', display: 'grid', gridTemplateColumns: '330px 1fr', gap: 'clamp(24px,3vw,60px)' }}>
        <div>
          <div className="gf-head gf-dark" style={{ textAlign: 'left', maxWidth: 'none' }}>
            <p className="eyebrow">The loop</p>
            <h2 id="workflow-heading" className="gf-h2 mt-4">
              Four steps.<span> No drift.</span>
            </h2>
            <p className="gf-sub mt-4" style={{ marginInline: 0 }}>
              Everything below is the same render pass your code takes.
            </p>
          </div>
          <ol className="mt-10 space-y-7">
            {steps.map((s, i) => (
              <li key={s.t} className="bf-step">
                <span className="n" aria-hidden="true">{i + 1}</span>
                <div>
                  <h4>{s.t}</h4>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* 16:10 preview window */}
        <div className="bf-win self-start" style={{ width: '100%' }} aria-label="Workflow preview">
          <div className="bf-win-bar">
            <span className="dot d1" /><span className="dot d2" /><span className="dot d3" />
            <span className="file">workflow.ts</span>
            <span className="chip">60 fps</span>
          </div>
          <div style={{ aspectRatio: '16/10', background: 'radial-gradient(#ffffff08 .5px, transparent 1px) 11px 11px, var(--dk-2)' }} className="grid place-items-center p-6">
            <div className="grid w-full grid-cols-4 gap-3">
              {steps.map((s, i) => (
                <div
                  key={s.t}
                  className="grid place-items-center rounded-[10px] py-5"
                  style={{
                    background: i === 2 ? 'rgba(51,239,171,.1)' : 'var(--dk-4)',
                    border: `1px solid ${i === 2 ? 'rgba(51,239,171,.4)' : 'var(--card-line)'}`,
                  }}
                >
                  <span className="font-mono text-[12px]" style={{ color: i === 2 ? 'var(--mint)' : 'var(--on2)' }}>{s.t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Workflow;
