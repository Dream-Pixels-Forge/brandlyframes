import { useEffect, useRef, useState } from 'react';

interface Props {
  tool: string;
}

/** Fake-OS-window "render preview" — pixels grid, timeline, inspector. */
export function RenderWindow({ tool }: Props) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  // Pixel grid "lights up" in sequence, then restarts (looping render cycle).
  useEffect(() => {
    let alive = true;
    let n = 0;
    const total = 64;
    const tick = () => {
      if (!alive) return;
      n = (n + 1) % (total + 20);
      setCount(n);
      setTimeout(tick, 120);
    };
    tick();
    return () => { alive = false; };
  }, []);

  const px = Array.from({ length: 64 }, (_, i) => {
    const on = i < count % 64 || count >= 64;
    return (
      <span
        key={i}
        className="bf-pixel aspect-square"
        style={{
          ['--i' as string]: Math.floor(i / 8) + (i % 8) * 8,
          background: on ? 'var(--mint)' : 'var(--dk-4)',
          borderRadius: 3,
          opacity: on ? 1 : .8,
          transition: 'background .45s var(--ease-out)',
        }}
      />
    );
  });

  return (
    <div className="bf-win relative" ref={ref} style={{ width: 'clamp(670px, min(94vw, 99svh, 100vw - 40px), 1060px)', margin: '0 auto' }}>
      {/* Window bar */}
      <div className="bf-win-bar">
        <span className="dot d1" /><span className="dot d2" /><span className="dot d3" />
        <span className="file">Composition.tsx</span>
        <span className="chip">100% ready</span>
      </div>

      {/* Screen: 8/5 pixels stage */}
      <div
        className="relative p-4 sm:p-6"
        style={{ aspectRatio: '8/5', background: 'radial-gradient(#ffffff0a .5px, transparent 1px) 11px 11px, #0E0F0F' }}
        data-k={tool}
      >
        {/* Stage states: preview = pixels grid; takes = 2x2; captions = split wipe */}
        {tool === 'takes' ? (
          <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-2">
            {['A', 'B', 'C', 'D'].map((t, i) => (
              <div
                key={t}
                className="grid place-items-center border"
                style={{
                  background: i === 0 ? 'var(--dk-3)' : 'var(--dk-4)',
                  borderColor: i === 0 ? 'rgba(51,239,171,.4)' : 'var(--card-line)',
                  borderRadius: 10,
                }}
              >
                <span className="font-mono text-sm" style={{ color: i === 0 ? 'var(--mint)' : 'var(--on3)' }}>take {t}</span>
              </div>
            ))}
          </div>
        ) : tool === 'captions' ? (
          <div className="grid h-full w-full grid-cols-2 gap-3">
            <div className="grid place-items-center rounded-[10px]" style={{ background: 'var(--dk-3)' }}>
              <div className="space-y-2 text-center">
                <p className="font-mono text-[11px] text-on3">before</p>
                <p className="text-lg font-semibold text-on">The frame speaks.</p>
              </div>
            </div>
            <div className="grid place-items-center rounded-[10px] relative overflow-hidden" style={{ background: 'linear-gradient(160deg, var(--dk-3), #0E1512)' }}>
              <p className="font-mono text-[11px]" style={{ color: 'var(--mint)' }}>after · captions</p>
              <p className="relative text-lg font-semibold" style={{ color: '#F2F4F3', textShadow: '0 1px 2px #000' }}>
                The frame speaks.
                <span className="absolute -inset-x-2 bottom-0 top-4 grid place-items-center rounded-lg px-2 text-center text-[11px] font-mono" style={{ background: 'rgba(0,0,0,.72)', color: 'var(--mint)' }}>
                  frame 42 / 120
                </span>
              </p>
            </div>
          </div>
        ) : (
          <div className="grid h-full w-full grid-cols-8 grid-rows-8 gap-1.5">{px}</div>
        )}
      </div>

      {/* Timeline strip */}
      <div className="relative px-4 pb-4 sm:px-6" style={{ height: 34 }}>
        <div className="relative h-[3px] w-full rounded-full" style={{ background: 'rgba(255,255,255,.14)' }}>
          <div className="bf-playhead absolute inset-y-0 left-0 w-full rounded-full" style={{ background: 'var(--mint)' }} />
        </div>
      </div>

      {/* Inspector panel */}
      <aside
        className="bf-insp hidden lg:block absolute"
        style={{ inset: '54px auto 0 62%', background: 'var(--dk-3)', borderLeft: '1px solid var(--hair)', borderRadius: '0 0 16px 0' }}
        aria-label="Inspector"
      >
        <div className="p-5">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[.14em]" style={{ color: 'var(--on3)' }}>Inspector</p>
          <dl className="space-y-1.5 font-mono text-[13px]" style={{ color: 'var(--on2)' }}>
            {[['frame', '42'], ['fps', '60'], ['width', '1920'], ['codec', 'h264'], ['drift', '0.000']].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt style={{ color: 'var(--on3)' }}>{k}</dt>
                <dd className="text-on">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 rounded-lg p-2.5 font-mono text-[11px] leading-relaxed" style={{ background: 'rgba(51,239,171,.08)', color: 'var(--mint)', border: 'inset 0 0 0 1px rgba(51,239,171,.3)' }}>
            deterministic ✓
          </p>
        </div>
      </aside>
    </div>
  );
}

export default RenderWindow;
