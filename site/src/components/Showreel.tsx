const TILES = [
  { src: 'screenshots/hero.png', label: 'Frame to pixels — the deterministic hero', wide: true },
  { src: 'screenshots/features.png', label: 'Why — package catalog configurator', wide: false },
  { src: 'screenshots/code.png', label: 'Build in one place, reuse everywhere', wide: false },
  { src: 'screenshots/ecosystem.png', label: 'The library — 10 packages, 1 job each', wide: false },
  { src: 'screenshots/pricing.png', label: 'PRO — one-time license', wide: false },
  { src: 'screenshots/faq.png', label: 'FAQ — zero drift, no subscription', wide: false },
];

export function Showreel() {
  return (
    <section id="showreel" className="bf-dark grain relative overflow-hidden" aria-labelledby="showreel-heading">
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0,
          background:
            'radial-gradient(60% 50% at 80% 20%, rgba(255,106,0,.10), transparent 70%), radial-gradient(50% 40% at 10% 80%, rgba(255,106,0,.08), transparent 70%)',
          maskImage: 'linear-gradient(#000 40%, transparent)',
          WebkitMaskImage: 'linear-gradient(#000 40%, transparent)',
        }}
      />
      <div className="relative" style={{ padding: 'var(--section-pad-dark) 5vw', background: 'var(--dk-1)' }}>
        <div style={{ maxWidth: 'var(--max-w-2)', margin: '0 auto' }}>
          <div className="gf-head gf-dark">
            <p className="eyebrow">The interface</p>
            <h2 id="showreel-heading" className="gf-h2 mt-4">
              A studio, not a template.
            </h2>
            <p className="gf-sub mt-5">
              Every screen of BrandlyFrames — the editor window, the package catalog, the render
              receipt. Shaped for one job: frame-exact video.
            </p>
          </div>

          <div className="mt-10 grid gap-4" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
            {TILES.map((t) => (
              <figure
                key={t.src}
                className="card-hover m-0"
                style={{
                  gridColumn: t.wide ? '1 / -1' : undefined,
                  background: 'var(--dk-4)',
                  border: '1px solid var(--card-line)',
                  borderRadius: 16,
                  overflow: 'hidden',
                }}
              >
                <img
                  src={t.src}
                  alt={t.label}
                  loading="lazy"
                  style={{ width: '100%', display: 'block', aspectRatio: '16/10', objectFit: 'cover', objectPosition: 'top' }}
                />
                <figcaption className="font-mono text-[12px]" style={{ padding: '10px 14px', color: 'var(--on2)', borderTop: '1px solid var(--card-line)' }}>
                  {t.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Showreel;
