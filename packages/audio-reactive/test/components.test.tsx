/**
 * BF-511 components: props-driven, deterministic SVG renderers over the
 * spectrum-geometry pure functions.
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { SpectrumBars, SpectrumRing } from '../src/components';
import { spectrumToRingPath } from '../src/spectrum-geometry';

const spectrum = [0.1, 0.5, 0.9, 0.3, 0.2, 0.8, 0.4, 0.6];

describe('SpectrumBars', () => {
  it('renders one rect per bar inside an svg', () => {
    const html = renderToString(<SpectrumBars spectrum={spectrum} width={100} height={50} barCount={4} />);
    expect(html).toContain('<svg');
    expect((html.match(/<rect/g) ?? []).length).toBe(4);
  });

  it('is deterministic', () => {
    const a = renderToString(<SpectrumBars spectrum={spectrum} width={100} height={50} barCount={4} />);
    const b = renderToString(<SpectrumBars spectrum={spectrum} width={100} height={50} barCount={4} />);
    expect(a).toBe(b);
  });

  it('renders zero-height bars as zero-height rects (no negative sizes)', () => {
    const html = renderToString(<SpectrumBars spectrum={[0, 0]} width={100} height={50} barCount={2} />);
    expect(html).not.toMatch(/height="-\d/);
  });
});

describe('SpectrumRing', () => {
  it('renders the path produced by spectrumToRingPath', () => {
    const html = renderToString(<SpectrumRing spectrum={spectrum} width={100} height={100} points={8} />);
    expect(html).toContain('<path');
    expect(html).toContain(spectrumToRingPath(spectrum, { points: 8 }));
  });

  it('is deterministic', () => {
    const a = renderToString(<SpectrumRing spectrum={spectrum} width={100} height={100} points={8} />);
    const b = renderToString(<SpectrumRing spectrum={spectrum} width={100} height={100} points={8} />);
    expect(a).toBe(b);
  });
});
