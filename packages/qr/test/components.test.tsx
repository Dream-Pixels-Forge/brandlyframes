/**
 * BF-520: <QRCode> / <FrameQRCode> SVG renderers.
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { FrameContextProvider } from '@brandlyframes/core-context';
import { QRCode, FrameQRCode } from '../src/components';

describe('QRCode', () => {
  it('renders an svg with a path and quiet-zone background', () => {
    const html = renderToString(<QRCode data="HELLO" size={100} quietZone={4} />);
    expect(html).toContain('<svg');
    expect(html).toContain('<path');
    expect(html).toContain('data-qr-version="1"');
  });

  it('is deterministic', () => {
    const a = renderToString(<QRCode data="https://example.com" size={100} />);
    const b = renderToString(<QRCode data="https://example.com" size={100} />);
    expect(a).toBe(b);
  });
});

describe('FrameQRCode', () => {
  const at = (frame: number) =>
    renderToString(
      <FrameContextProvider currentFrame={frame} videoConfig={{ fps: 30, width: 100, height: 100, durationInFrames: 30 }}>
        <FrameQRCode urlTemplate="https://e.example/watch/{frame}" size={80} />
      </FrameContextProvider>,
    );

  it('renders per-frame URLs — different frames, different symbols', () => {
    expect(at(1)).not.toEqual(at(2));
  });

  it('is deterministic per frame', () => {
    expect(at(5)).toBe(at(5));
  });
});
