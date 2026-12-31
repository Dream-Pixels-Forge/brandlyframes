/** Floating agent-chat satellite card (desktop only, reference .gfh-ag). */
export function SatelliteCard() {
  return (
    <aside
      className="bf-ag hidden xl:block absolute z-[3]"
      aria-label="Agent chat"
      style={{
        width: 250,
        right: -262,
        top: 60,
        background: '#141716',
        border: '1px solid var(--card-line2)',
        borderRadius: 14,
        boxShadow: '0 24px 48px -16px rgba(0,0,0,.5)',
        padding: '14px 16px',
      }}
    >
      <p className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[.14em]" style={{ color: 'var(--on3)' }}>
        <span className="bf-rec-dot" style={{ width: 7, height: 7, animationDuration: '2.4s' }} aria-hidden="true" />
        MCP · brandlyframes
      </p>
      <div
        className="rounded-xl px-3 py-2.5 text-[13px] leading-snug"
        style={{ background: 'var(--dk-4)', border: '1px solid var(--card-line)', color: 'var(--on)' }}
      >
        Rendered 120 frames in 1.2s — 0 drift
      </div>
      <p className="mt-2.5 font-mono text-[11px]" style={{ color: 'var(--on3)' }}>agent-mcp / render</p>
    </aside>
  );
}

export default SatelliteCard;
