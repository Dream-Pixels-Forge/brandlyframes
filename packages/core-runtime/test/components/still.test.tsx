import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Still } from '../../src/runtime/components/still';

describe('<Still>', () => {
  it('renders children inside a still composition wrapper', () => {
    const html = renderToString(
      <Still><div>still content</div></Still>,
    );
    expect(html).toContain('still content');
  });

  // no visible output of its own

  it('renders nothing when no children', () => {
    const html = renderToString(<Still />);
    expect(html).toBe('');
  });

  it('is deterministic: identical children yield identical output', () => {
    const tree = <Still><div>x</div></Still>;
    expect(renderToString(tree)).toBe(renderToString(tree));
  });
});
