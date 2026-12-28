import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getBrandlyFramesEnvironment } from '../../src/utils/environment';

describe('getBrandlyFramesEnvironment', () => {
  beforeEach(() => {
    vi.stubGlobal('document', undefined as unknown as Document);
    vi.stubGlobal('window', undefined);
    vi.stubGlobal('self', undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns server when there is no DOM', () => {
    expect(getBrandlyFramesEnvironment()).toBe('server');
  });

  it('returns browser when document and window exist', () => {
    vi.stubGlobal('document', {} as Document);
    vi.stubGlobal('window', {} as Window & typeof globalThis);
    expect(getBrandlyFramesEnvironment()).toBe('browser');
  });

  it('returns render inside a worker (self.DedicatedWorkerGlobalScope, no document)', () => {
    vi.stubGlobal('self', {
      DedicatedWorkerGlobalScope: class DedicatedWorkerGlobalScope {},
    } as unknown as typeof globalThis);
    vi.stubGlobal('document', undefined as unknown as Document);
    expect(getBrandlyFramesEnvironment()).toBe('render');
  });

  it('returns browser (not render) when both document and self exist', () => {
    vi.stubGlobal('document', {} as Document);
    vi.stubGlobal('window', {} as Window & typeof globalThis);
    vi.stubGlobal('self', {
      DedicatedWorkerGlobalScope: class DedicatedWorkerGlobalScope {},
    } as unknown as typeof globalThis);
    expect(getBrandlyFramesEnvironment()).toBe('browser');
  });

  it('returns a valid BrandlyFramesEnvironment value', () => {
    const env = getBrandlyFramesEnvironment();
    expect(['server', 'render', 'browser']).toContain(env);
  });
});
