/**
 * BF-518: <Personalized> — viewer-choice injection with deterministic
 * param injection for tests/SSR.
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Personalized } from '../src/runtime/index';

const choices = { A: <span>Ada</span>, B: <span>Grace</span> };

describe('Personalized', () => {
  it('renders the chosen variant', () => {
    const html = renderToString(
      <Personalized choices={choices} params="?choice=B" />,
    );
    expect(html).toContain('Grace');
    expect(html).not.toContain('Ada');
  });

  it('renders the fallback for unknown or missing choices', () => {
    expect(renderToString(<Personalized choices={choices} params="?choice=Z" fallback={<em>guest</em>} />)).toContain('guest');
    expect(renderToString(<Personalized choices={choices} fallback={<em>guest</em>} />)).toContain('guest');
  });

  it('supports a custom param name', () => {
    const html = renderToString(
      <Personalized choices={choices} params="?variant=A" param="variant" />,
    );
    expect(html).toContain('Ada');
  });

  it('is deterministic', () => {
    const a = renderToString(<Personalized choices={choices} params="?choice=A" />);
    const b = renderToString(<Personalized choices={choices} params="?choice=A" />);
    expect(a).toBe(b);
  });
});
