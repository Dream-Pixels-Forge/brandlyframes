import { useState } from 'react';

const REPO = 'https://github.com/Dream-Pixels-Forge/brandlyframes';

const LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Ecosystem', href: '#ecosystem' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Docs & API', href: `${REPO}/blob/main/docs/getting-started.md` },
];

export function DrawerMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="w-11 h-11 rounded-full grid place-items-center transition-colors"
        style={{ background: open ? 'rgba(255,106,0,.16)' : 'transparent' }}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-text-primary">
          {open ? (
            <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
          ) : (
            <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
          )}
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-40 overflow-y-auto p-4"
          style={{ background: 'rgba(11,13,12,.9)' }}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <nav
            aria-label="Mobile"
            className="mt-24 rounded-[22px] px-6 py-8 shadow-[0_24px_50px_-18px_rgba(23,25,27,.35)]"
            style={{ background: '#0F1110', border: '1px solid var(--card-line)' }}
          >
            <ul className="flex flex-col gap-2">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target={l.href.startsWith('http') ? '_blank' : undefined}
                    rel={l.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="block rounded-[12px] px-3 py-3 text-base text-on transition-colors hover:bg-[#F2F3F2] hover:text-ink"
                    onClick={() => setOpen(false)}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href="#install" className="btn-dark w-full justify-center mt-6" onClick={() => setOpen(false)}>
              Get started
            </a>
          </nav>
        </div>
      )}
    </>
  );
}

export default DrawerMenu;
