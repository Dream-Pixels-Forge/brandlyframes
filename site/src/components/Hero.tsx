import { useState } from 'react';
import { RenderWindow } from './RenderWindow';
import { ToolRow } from './ToolRow';
import { SatelliteCard } from './SatelliteCard';

export function Hero() {
  const [tool, setTool] = useState('preview');

  return (
    <section
      id="hero"
      className="bf-dark grain relative overflow-hidden"
      style={{ minHeight: 'max(680px, calc(100svh - 104px))', padding: 'var(--section-pad-dark) 0' }}
      aria-labelledby="hero-heading"
    >
      {/* Silk brand wash — mint + orange radial mesh */}
      <div
        id="bfhSilk"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0"
        style={{
          top: '10.5%',
          height: 'min(85.5%, 980px)',
          background:
            'radial-gradient(60% 40% at 70% 20%, rgba(51,239,171,.10), transparent 70%), radial-gradient(50% 35% at 20% 80%, rgba(255,106,0,.10), transparent 70%)',
          maskImage: 'linear-gradient(#000 60%, transparent)',
          WebkitMaskImage: 'linear-gradient(#000 60%, transparent)',
        }}
      />

      <div className="relative container" style={{ padding: 'clamp(18px,2.6vh,44px) 0 12px' }}>
        <div className="text-center">
          {/* Pill row */}
          <div
            className="animate-fade-in inline-flex items-center justify-center gap-2.5 rounded-full px-5 py-2.5"
            style={{ fontSize: 'clamp(14px,1.05vw,18px)', fontWeight: 600, background: 'rgba(255,255,255,.04)', border: '1px solid var(--card-line)' }}
          >
            <span className="text-text-primary">BrandlyFrames</span>
            <i aria-hidden="true" style={{ width: '.38em', height: '.38em', borderRadius: '50%', background: 'var(--mint)', display: 'inline-block' }} />
            <span className="text-on2">Programmatic video SDK</span>
            <span className="ml-2 badge-accent" style={{ padding: '2px 10px' }}>
              <span className="bf-rec-dot" aria-hidden="true" style={{ width: 7, height: 7 }} />
              v0.1.0
            </span>
          </div>

          {/* H1 */}
          <h1
            id="hero-heading"
            className="font-display animate-slide-up stagger-1 mx-auto mt-4 max-w-6xl"
            style={{
              fontSize: 'var(--text-h1)',
              lineHeight: 1.08,
              fontWeight: 600,
              letterSpacing: '-.052em',
              marginTop: 8,
            }}
          >
            Frame to pixels. Not rendered.{' '}
            <span className="bf-frame">
              Compiled.
              <i /><i /><i /><i />
            </span>
          </h1>

          {/* Sub */}
          <p
            className="animate-slide-up stagger-2 mx-auto mt-6"
            style={{ maxWidth: '39em', fontSize: 'clamp(16px,1.25vw,23px)', lineHeight: 1.55, color: 'var(--on2)', textWrap: 'balance' } as React.CSSProperties}
          >
            A deterministic video engine for React. Same frame, same props, identical pixels — every render, every machine.
          </p>
        </div>
      </div>

      {/* Render window + satellite */}
      <div className="relative mx-auto px-4" style={{ width: 'min(1080px, 100% - 40px)', marginTop: 36 }}>
        <RenderWindow tool={tool} />
        <SatelliteCard />
      </div>

      {/* Tool row */}
      <div className="mx-auto px-4" style={{ width: 'min(1080px, 100% - 80px)', marginTop: 28 }}>
        <ToolRow active={tool} onSelect={setTool} />
      </div>

      {/* Trust row */}
      <div className="mx-auto flex flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4" style={{ width: 'min(1080px,100% - 80px)', marginTop: 34 }}>
        {['MIT licensed', 'Free for commercial use', 'No render fees', 'TypeScript native'].map((t) => (
          <span key={t} className="inline-flex items-center gap-2" style={{ fontSize: 'var(--text-caption)', color: 'var(--on2)' }}>
            <svg className="text-mint" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            {t}
          </span>
        ))}
      </div>

      {/* Hint pill */}
      <div className="flex justify-center px-4" style={{ marginTop: 40 }}>
        <p
          className="rounded-full px-5 py-2.5 text-center"
          style={{
            fontSize: 13,
            color: 'var(--on2)',
            background: 'rgba(10,12,11,.62)',
            backdropFilter: 'blur(8px)',
            border: '1px solid var(--card-line)',
          }}
        >
          Scroll — every section below is the actual SDK, not a mockup.
        </p>
      </div>
    </section>
  );
}

export default Hero;
