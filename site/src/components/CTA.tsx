const REPO = 'https://github.com/Dream-Pixels-Forge/brandlyframes';

export function Cta() {
  return (
    <section id="install" className="bf-dark grain relative overflow-hidden" style={{ padding: 'var(--section-pad-dark) 5vw' }} aria-labelledby="cta-heading">
      {/* Silk wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 60% at 24% 30%, rgba(51,239,171,.14), transparent 70%), radial-gradient(50% 55% at 78% 72%, rgba(255,106,0,.12), transparent 70%)',
        }}
      />

      <div className="relative text-center" style={{ maxWidth: 980, margin: '0 auto' }}>
        <h2 id="cta-heading" className="gf-h2" style={{ fontSize: 'clamp(42px,4.35vw,67px)' }}>
          Make the next frame
          <br />
          <span className="text-gradient" style={{ fontSize: 'clamp(46px,4.8vw,74px)' }}>
            a function.
          </span>
        </h2>

        <p className="mx-auto mt-5" style={{ maxWidth: '38em', fontSize: 'clamp(15px,1.1vw,20px)', color: 'var(--on2)', lineHeight: 1.55 }}>
          Install the core. Write a composition. Render the same frame twice and watch the
          drift readout stay at zero.
        </p>

        {/* Install chips */}
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          {[
            ['npm', 'npm install brandlyframes'],
            ['pnpm', 'pnpm add brandlyframes'],
            ['yarn', 'yarn add brandlyframes'],
          ].map(([tool, cmd]) => (
            <button
              key={tool}
              type="button"
              onClick={() => navigator.clipboard?.writeText(cmd)}
              className="flex items-center gap-3 rounded-xl px-4 py-3 font-mono text-[13px]"
              style={{ background: 'var(--dk-4)', border: '1px solid var(--card-line)', color: 'var(--on2)' }}
            >
              <span style={{ width: 11, height: 11, borderRadius: 3, background: 'var(--accent)', display: 'inline-block' }} aria-hidden="true" />
              <span>{cmd}</span>
            </button>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <a className="btn-primary" href="#hero">
            Start a composition
          </a>
          <a
            className="btn-ghost"
            href={`${REPO}/blob/main/docs/getting-started.md`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Read the docs
          </a>
        </div>
      </div>
    </section>
  );
}

export default Cta;
