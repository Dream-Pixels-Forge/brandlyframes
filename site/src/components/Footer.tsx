const REPO = 'https://github.com/Dream-Pixels-Forge/brandlyframes';

const GROUPS: [string, { label: string; href: string; external?: boolean }[]][] = [
  [
    'Product',
    [
      { label: 'Features', href: '#features' },
      { label: 'Ecosystem', href: '#ecosystem' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'FAQ', href: '#faq' },
    ],
  ],
  [
    'Resources',
    [
      { label: 'Getting started', href: `${REPO}/blob/main/docs/getting-started.md`, external: true },
      { label: 'API reference', href: `${REPO}/blob/main/docs/api-reference.md`, external: true },
      { label: 'Changelog', href: `${REPO}/blob/main/CHANGELOG.md`, external: true },
    ],
  ],
  [
    'Project',
    [
      { label: 'GitHub', href: REPO, external: true },
      { label: 'Roadmap', href: `${REPO}/blob/main/docs/roadmap.md`, external: true },
      { label: 'Issues', href: `${REPO}/issues`, external: true },
    ],
  ],
];

export function Footer() {
  return (
    <footer
      className="bf-dark"
      style={{
        borderTop: '1px solid var(--hair)',
        padding: 'clamp(56px,5vw,88px) 5vw 32px',
        background: 'var(--dk-1)',
      }}
    >
      <div style={{ maxWidth: 'var(--max-w-2)', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', gap: 'clamp(24px,4vw,64px)' }}>
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-5 h-5 rounded bg-accent grid place-items-center" aria-hidden="true">
                <span className="w-2 h-2 border-2 border-bg-primary rounded-[2px]" />
              </span>
              <span className="font-display text-lg font-semibold tracking-[-0.057em] text-text-primary">BrandlyFrames</span>
            </div>
            <p className="mt-4 max-w-xs text-[14px]" style={{ color: 'var(--on2)', lineHeight: 1.6 }}>
              Programmatic video for React. Same frame, same props, identical pixels —
              every render, every machine.
            </p>
            <a href={REPO} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-[14px] font-medium text-on transition-colors hover:text-mint" style={{ color: 'var(--on)' }}>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
              </svg>
              Dream-Pixels-Forge
            </a>
          </div>

          {GROUPS.map(([title, links]) => (
            <div key={title}>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--on3)' }}>
                {title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      target={l.external ? '_blank' : undefined}
                      rel={l.external ? 'noopener noreferrer' : undefined}
                      className="text-[14px] text-on2 transition-colors hover:text-on"
                      style={{ color: 'var(--on2)' }}
                    >
                      {l.label}
                      {l.external && (
                        <svg className="ml-1 inline w-3 h-3" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" style={{ color: 'var(--on3)' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                        </svg>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="mt-14 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center"
          style={{ borderTop: '1px solid var(--hair)', paddingTop: 24 }}
        >
          <p className="text-[13px]" style={{ color: 'var(--on3)' }}>
            © {new Date().getFullYear()} Dream-Pixels-Forge · MIT licensed
          </p>
          <p className="text-[13px]" style={{ color: 'var(--on3)' }}>
            Made with the PRIDES quality gates. Drift: 0.000
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
