import { DrawerMenu } from './DrawerMenu';

const REPO = 'https://github.com/Dream-Pixels-Forge/brandlyframes';

const LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Ecosystem', href: '#ecosystem' },
  { label: 'Docs & API', href: `${REPO}/blob/main/docs/getting-started.md` },
];

export function Navbar() {
  return (
    <header
      className="sticky top-0 z-30 border-b"
      style={{ height: 'clamp(94px,6.1vw,110px)', background: 'rgba(11,13,12,.72)', backdropFilter: 'blur(10px)', borderColor: 'var(--hair)' }}
    >
      <div className="hidden md:grid grid-cols-[1fr_auto_1fr] items-center w-[min(93%,1690px)] mx-auto px-4">
        <div className="flex items-center gap-3">
          <a href="#top" className="flex items-center gap-3" aria-label="BrandlyFrames home">
            <span className="w-6 h-6 rounded bg-accent grid place-items-center" aria-hidden="true">
              <span className="w-2 h-2 border-2 border-bg-primary rounded-[2px]" />
            </span>
            <span className="font-display text-[clamp(23px,1.66vw,30px)] font-semibold tracking-[-0.057em] text-text-primary">
              BrandlyFrames
            </span>
          </a>
        </div>

        <nav className="flex items-center gap-8" aria-label="Primary">
          {LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith('http') ? '_blank' : undefined}
              rel={l.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="nav-link text-[clamp(16px,1.08vw,19px)] font-medium"
              style={{ fontWeight: 485 }}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-3">
          <span
            className="hidden lg:inline-flex items-center h-[26px] px-3 rounded-full text-[11px] font-mono font-medium"
            style={{ background: 'rgba(255,106,0,.16)', color: '#FF8533', letterSpacing: '.08em' }}
          >
            v0.1.0 · BETA
          </span>
          <a
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 grid place-items-center rounded-lg transition-colors hover:bg-white/5 text-on2"
            aria-label="GitHub"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
            </svg>
          </a>
          <a href="#install" className="btn-dark">Get started</a>
        </div>
      </div>

      {/* Mobile row: logo + burger + CTA */}
      <div className="md:hidden relative h-full flex items-center justify-between px-4">
        <a href="#top" className="flex items-center gap-2.5" aria-label="BrandlyFrames home">
          <span className="w-5 h-5 rounded bg-accent grid place-items-center" aria-hidden="true">
            <span className="w-2 h-2 border-2 border-bg-primary rounded-[2px]" />
          </span>
          <span className="font-display text-xl font-semibold tracking-[-0.057em] text-text-primary">BrandlyFrames</span>
        </a>
        <div className="flex items-center gap-3">
          <a href="#install" className="btn-dark h-9" style={{ padding: '0 16px' }}>Get started</a>
          <DrawerMenu />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
