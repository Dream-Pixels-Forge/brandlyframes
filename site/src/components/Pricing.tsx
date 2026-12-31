const PLANS = [
  {
    lead: true,
    tag: 'MIT',
    tagStyle: { background: 'linear-gradient(110deg,#c1ffdd,#53e7a5)', color: '#082416' },
    name: 'Community',
    price: 'Free',
    note: 'Forever. No account, no meter.',
    features: [
      'All core packages',
      'Browser & Node renders',
      'Unlimited compositions',
      'MCP agent server',
    ],
    cta: 'npm install brandlyframes',
  },
  {
    lead: false,
    tag: 'BETA',
    tagStyle: { background: 'rgba(255,106,0,.16)', color: '#FF8533' },
    name: 'Cloud',
    price: 'Usage-based',
    note: 'Parallel rendering on our fleet.',
    features: [
      'AWS Lambda & GCP render fleet',
      '4K / 8K presets',
      'HDR pipelines',
      'Priority queue',
    ],
    cta: 'Coming soon',
    soon: true,
  },
  {
    lead: false,
    tag: 'PRO',
    tagStyle: { background: 'linear-gradient(105deg,#322447,#412331,#40251d)', color: '#f2caff' },
    name: 'Team',
    price: 'Coming soon',
    note: 'For production teams & agents.',
    features: [
      'Shared composition library',
      'Agent guardrails & receipts',
      'CI deterministic check',
      'Private npm registry',
    ],
    cta: 'Join the list',
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="bf-dark grain" style={{ padding: 'var(--section-pad-dark) 5vw' }} aria-labelledby="pricing-heading">
      <div style={{ maxWidth: 'var(--max-w-3)', margin: '0 auto' }}>
        <div className="gf-head gf-dark">
          <p className="eyebrow">No per-second fees</p>
          <h2 id="pricing-heading" className="gf-h2 mt-4">
            BrandlyFrames<span> is free.</span>
          </h2>
          <p className="gf-sub mt-5">
            The SDK is MIT. Rendering it costs you nothing. When you want the fleet, or your
            team&apos;s whole production line — that&apos;s PRO.
          </p>
        </div>

        <div className="mt-14" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 18 }}>
          {PLANS.map((p) => (
            <article
              key={p.name}
              className="card-hover"
              style={{
                background: p.lead ? '#080e11' : 'linear-gradient(165deg,#0b0d10,#101112 72%)',
                border: '1px solid #ffffff15',
                borderRadius: 22,
                padding: '28px 26px',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="rounded-full px-3 py-1 font-mono text-[11px] font-semibold tracking-wider"
                  style={p.tagStyle}
                >
                  {p.tag}
                </span>
                <span className="font-mono text-[12px]" style={{ color: 'var(--on3)' }}>{p.name}</span>
              </div>

              <h3 className="mt-6 font-display" style={{ fontSize: 'clamp(24px,2.2vw,34px)', fontWeight: 600, letterSpacing: '-.02em', color: 'var(--on)' }}>
                {p.price}
              </h3>
              <p className="mt-1 text-[14px]" style={{ color: 'var(--on3)' }}>{p.note}</p>

              <ul className="mt-6 flex-1 space-y-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[14px]" style={{ color: 'var(--on2)' }}>
                    <svg className="mt-0.5 shrink-0 text-mint" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              {p.soon ? (
                <span
                  className="mt-7 grid place-items-center rounded-full py-3 text-center font-semibold text-[14px]"
                  style={{ border: 'inset 0 0 0 1px rgba(255,255,255,.2)', color: 'var(--on2)' }}
                >
                  {p.cta}
                </span>
              ) : p.lead ? (
                <a
                  href="https://www.npmjs.com/package/brandlyframes"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dark mt-7 w-full justify-center"
                  style={{ background: '#F2F4F3', color: '#0B0D0C' }}
                  onMouseOver={(e) => { (e.target as HTMLElement).style.background = '#80f4bb'; }}
                  onMouseOut={(e) => { (e.target as HTMLElement).style.background = '#F2F4F3'; }}
                >
                  {p.cta}
                </a>
              ) : (
                <a href="#install" className="btn-dark mt-7 w-full justify-center">{p.cta}</a>
              )}
            </article>
          ))}
        </div>

        {/* gfp-end bottom row */}
        <div
          className="mt-14"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3,1fr)',
            gap: 18,
            borderTop: '1px solid var(--hair)',
            paddingTop: 28,
          }}
        >
          {[
            ['0 drift', 'Verified frame-exact output on every render.'],
            ['0 fees', 'No per-second, no watermark, no export tax.'],
            ['MIT', 'Own your renders. Deploy anywhere.'],
          ].map(([k, d]) => (
            <div key={k}>
              <p className="font-mono text-[13px]" style={{ color: 'var(--mint)' }}>{k}</p>
              <p className="mt-1 text-[13px]" style={{ color: 'var(--on3)' }}>{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Pricing;
