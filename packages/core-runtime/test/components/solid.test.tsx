import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Solid } from '../../src/runtime/components/solid';

describe('<Solid>', () => {
  it('renders a div with backgroundColor, width, height', () => {
    const html = renderToString(
      <Solid color="#ff0000" width={1920} height={1080} />,
    );
    expect(html).toContain('background-color:#ff0000');
    expect(html).toContain('width:1920px');
    expect(html).toContain('height:1080px');
    expect(html).toContain('<div');
  });

  it('defaults color to #000000', () => {
    const html = renderToString(<Solid width={100} height={100} />);
    expect(html).toContain('background-color:#000000');
  });

  it('accepts string width/height (no px suffix)', () => {
    const html = renderToString(<Solid width="50%" height="auto" />);
    expect(html).toContain('width:50%');
    expect(html).toContain('height:auto');
  });

  // passthrough

  it('passes style through merged with base style', () => {
    const html = renderToString(
      <Solid color="#00ff00" width={100} height={100} style={{ opacity: 0.5 }} />,
    );
    expect(html).toContain('background-color:#00ff00');
    expect(html).toContain('opacity:0.5');
  });

  it('passes className through', () => {
    const html = renderToString(<Solid className="my-solid" />);
    expect(html).toContain('class="my-solid"');
  });

  it('is deterministic: identical props yield identical output', () => {
    const tree = <Solid color="#ff0000" width={100} height={100} />;
    expect(renderToString(tree)).toBe(renderToString(tree));
  });
});
