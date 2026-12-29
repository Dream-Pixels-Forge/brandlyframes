/**
 * BF-530 — `<Template>`: resolve by id, apply `remix` overrides, validate,
 * render. RED tests written before packages/core/src/template.tsx.
 *
 * Setup: register a fake renderable template via registerTemplate() with a
 * { component, defaultProps, propsSchema } payload (in-process registry, so
 * the component reference is valid).
 */

import { afterEach, describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { clearTemplates, registerTemplate } from '@brandlyframes/core-registry';
import { FrameContextProvider } from '@brandlyframes/core-context';
import { Template } from '../src/template.js';
import { z } from '@brandlyframes/zod-types';
import { type FC, type ReactNode } from 'react';

const VIDEO_CONFIG = { fps: 30, width: 1920, height: 1080, durationInFrames: 100 };

/** Wrap in a frame provider so `useCurrentFrame()` inside <Template> resolves. */
const render = (ui: ReactNode) =>
  renderToString(
    <FrameContextProvider currentFrame={7} videoConfig={VIDEO_CONFIG}>
      {ui}
    </FrameContextProvider>,
  );

let captured: Record<string, unknown>;

const Probe: FC<Record<string, unknown> & { children?: ReactNode }> = (props) => {
  captured = props;
  return (
    <span data-text={String(props.text ?? '')}>
      {String(props.text ?? '')}:{String(props.count ?? '')}{props.children}
    </span>
  );
};

const register = (payload: unknown) => {
  registerTemplate('test-tpl', {
    name: 'test-tpl',
    version: '1.0.0',
    payload,
  });
};

afterEach(() => {
  clearTemplates();
  captured = {};
});

describe('Template (BF-530)', () => {
  it('throws a clear error naming the id for an unknown template id', () => {
    expect(() => render(<Template id="no-such-template" />)).toThrowError(
      /no-such-template/,
    );
  });

  it('renders with defaultProps when no remix is given', () => {
    register({
      component: Probe,
      defaultProps: { text: 'default', count: 1 },
      propsSchema: z
        .object({ text: z.string(), count: z.number().positive() })
        .strict() as z.ZodType<Record<string, unknown>>,
    });

    render(<Template id="test-tpl" />);

    expect(captured.frame).toBe(7);
    expect(captured.text).toBe('default');
    expect(captured.count).toBe(1);
  });

  it('applies remix overrides on top of defaultProps (remix wins, shallow merge)', () => {
    register({
      component: Probe,
      defaultProps: { text: 'default', count: 1, style: { color: 'red' } },
      propsSchema: z
        .object({
          text: z.string(),
          count: z.number().positive(),
          style: z.object({ color: z.string() }),
        })
        .strict() as z.ZodType<Record<string, unknown>>,
    });

    render(<Template id="test-tpl" remix={{ text: 'brand', count: 9 }} />);

    expect(captured.text).toBe('brand');
    expect(captured.count).toBe(9);
    // shallow: nested object is replaced wholesale, not deep-merged.
    expect(captured.style).toEqual({ color: 'red' });
  });

  it('throws a clear validation error when remix fails propsSchema', () => {
    register({
      component: Probe,
      defaultProps: { text: 'default', count: 1 },
      propsSchema: z
        .object({ text: z.string(), count: z.number().positive() })
        .strict() as z.ZodType<Record<string, unknown>>,
    });

    expect(() => render(<Template id="test-tpl" remix={{ count: 0 }} />)).toThrowError(
      /test-tpl/,
    );
    expect(() => render(<Template id="test-tpl" remix={{ count: 0 }} />)).toThrowError(
      /count/,
    );
  });

  it('is deterministic: same (id, remix, frame) → identical output', () => {
    register({
      component: Probe,
      defaultProps: { text: 'default', count: 1 },
      propsSchema: z
        .object({ text: z.string(), count: z.number().positive() })
        .strict() as z.ZodType<Record<string, unknown>>,
    });

    const a = render(<Template id="test-tpl" remix={{ text: 'x' }} />);
    const b = render(<Template id="test-tpl" remix={{ text: 'x' }} />);
    expect(a).toBe(b);
  });

  it('renders different output for different remix values', () => {
    register({
      component: Probe,
      defaultProps: { text: 'default', count: 1 },
      propsSchema: z
        .object({ text: z.string(), count: z.number().positive() })
        .strict() as z.ZodType<Record<string, unknown>>,
    });

    const a = render(<Template id="test-tpl" remix={{ text: 'a', count: 1 }} />);
    const b = render(<Template id="test-tpl" remix={{ text: 'b', count: 1 }} />);
    expect(a).not.toBe(b);
  });

  it('passes children through to the template component', () => {
    register({
      component: Probe,
      defaultProps: { text: 'default', count: 1 },
      propsSchema: z
        .object({ text: z.string(), count: z.number().positive() })
        .strict() as z.ZodType<Record<string, unknown>>,
    });

    const html = render(
      <Template id="test-tpl" remix={{ text: 'c', count: 2 }}>
        <b>kids</b>
      </Template>,
    );

    expect(html).toContain('kids');
    expect(captured.children).toBeDefined();
  });
});
