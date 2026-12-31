const ICONS: Record<string, React.ReactNode> = {
  Deterministic: (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-2.64 6.75A7.5 7.5 0 1 0 12 4.5a7.5 7.5 0 0 0 0 15 7.5 7.5 0 0 0 3.36-.75Z" />
    </svg>
  ),
  Parallel: (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  ),
  Transitions: (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4m16 0-4-4m4 4-4 4M4 12l4-4m-4 4 4 4" />
    </svg>
  ),
  Captions: (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 6h15m-15 12h15m-13.5-6h9m-9 0v0m9-6h.01m0 6h.01" />
    </svg>
  ),
  'Agent MCP': (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2Z" />
    </svg>
  ),
};

const TOOLS = [
  { key: 'deterministic', label: 'Deterministic' },
  { key: 'parallel', label: 'Parallel' },
  { key: 'transitions', label: 'Transitions' },
  { key: 'captions', label: 'Captions' },
  { key: 'agent', label: 'Agent MCP' },
];

/** Stage state mapping: deterministic/parallel/transitions → preview or takes; captions → wipe. */
const STAGE: Record<string, string> = {
  deterministic: 'preview',
  parallel: 'takes',
  transitions: 'takes',
  captions: 'captions',
  agent: 'preview',
};

interface Props {
  active: string;
  onSelect: (t: string) => void;
}

export function ToolRow({ active, onSelect }: Props) {
  const activeTool = TOOLS.find((t) => STAGE[t.key] === active) ?? TOOLS[0];

  return (
    <div className="bf-tools" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12 }} role="tablist" aria-label="SDK tools">
      {TOOLS.map((t) => {
        const isActive = activeTool.key === t.key;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(STAGE[t.key])}
            className="group text-left"
            style={{ background: 'transparent', border: 0, cursor: 'pointer', font: 'inherit', color: 'inherit' }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="grid shrink-0 place-items-center"
                style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: isActive ? 'var(--ink)' : 'var(--dk-4)',
                  border: '1px solid var(--card-line)',
                  color: isActive ? 'var(--mint)' : 'var(--on2)',
                  transition: 'background .25s var(--ease-out), color .25s var(--ease-out)',
                }}
              >
                {ICONS[t.label]}
              </span>
              <span style={{ fontSize: 14, fontWeight: 600, color: isActive ? 'var(--on)' : 'var(--on2)' }}>{t.label}</span>
            </div>
            {/* 2px progress bar */}
            <div style={{ height: 2, marginTop: 8, borderRadius: 99, background: 'rgba(255,255,255,.1)' }}>
              <div
                style={{
                  height: '100%', width: '100%', borderRadius: 99, background: 'var(--mint)',
                  transform: isActive ? 'scaleX(1)' : 'scaleX(0)', transformOrigin: 'left',
                  transition: 'transform .4s var(--ease-out)',
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default ToolRow;
