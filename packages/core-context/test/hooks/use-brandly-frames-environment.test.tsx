import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { useBrandlyFramesEnvironment } from '../../src/hooks/use-brandly-frames-environment';
import { FrameContextProvider } from '../../src/context/frame-context-provider';

const Probe = () => {
  const env = useBrandlyFramesEnvironment();
  return <>{`env:${env}`}</>;
};

describe('useBrandlyFramesEnvironment', () => {
  beforeEach(() => {
    vi.stubGlobal('document', undefined as unknown as Document);
    vi.stubGlobal('window', undefined);
    vi.stubGlobal('self', undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns server in a Node environment', () => {
    const html = renderToString(<Probe />);
    expect(html).toContain('env:server');
  });

  it('returns browser when document and window exist', () => {
    vi.stubGlobal('document', {} as Document);
    vi.stubGlobal('window', {} as Window & typeof globalThis);
    const html = renderToString(<Probe />);
    expect(html).toContain('env:browser');
  });

  it('works inside a FrameContextProvider (no dependency on frame context)', () => {
    vi.stubGlobal('document', {} as Document);
    vi.stubGlobal('window', {} as Window & typeof globalThis);
    const html = renderToString(
      <FrameContextProvider currentFrame={0}>
        <Probe />
      </FrameContextProvider>,
    );
    expect(html).toContain('env:browser');
  });

  it('is deterministic: same environment yields identical output', () => {
    vi.stubGlobal('document', {} as Document);
    vi.stubGlobal('window', {} as Window & typeof globalThis);
    const first = renderToString(<Probe />);
    const second = renderToString(<Probe />);
    expect(second).toBe(first);
  });
});
