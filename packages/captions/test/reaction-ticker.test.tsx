/**
 * BF-521/522: reaction layout + ducking + ticker — deterministic geometry,
 * envelopes and schedules.
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import {
  computeReactionLayout,
  duckingEnvelope,
  resolveTickerSlot,
  tickerOffset,
  ReactionLayout,
  Ticker,
} from '../src/index';

describe('computeReactionLayout', () => {
  it('places a bottom-right reactor inside the margin at 4:3', () => {
    const l = computeReactionLayout({ width: 1920, height: 1080, reactorScale: 0.25, margin: 32 });
    expect(l.reactor.width).toBe(480);
    expect(l.reactor.height).toBe(360);
    expect(l.reactor.x).toBe(1920 - 32 - 480);
    expect(l.reactor.y).toBe(1080 - 32 - 360);
    expect(l.main).toEqual({ x: 0, y: 0, width: 1920, height: 1080 });
    expect(l.lowerThird).toBeNull();
  });

  it('reserves a lower-third band and shrinks main', () => {
    const l = computeReactionLayout({ lowerThirdHeight: 200, corner: 'top-left' });
    expect(l.main.height).toBe(880);
    expect(l.lowerThird).toEqual({ x: 0, y: 880, width: 1920, height: 200 });
    expect(l.reactor.x).toBe(32);
    expect(l.reactor.y).toBe(32);
  });

  it('is deterministic and validates inputs', () => {
    expect(computeReactionLayout()).toEqual(computeReactionLayout());
    expect(() => computeReactionLayout({ reactorScale: 1.5 })).toThrow();
    expect(() => computeReactionLayout({ width: 0 })).toThrow();
  });
});

describe('duckingEnvelope', () => {
  it('ducks inside windows with linear attack/release ramps', () => {
    const env = duckingEnvelope(20, [{ from: 5, to: 15 }], { duckGain: 0.25, rampFrames: 4 });
    expect(env[0]).toBe(1);
    expect(env[4]).toBe(1);
    expect(env[5]).toBeCloseTo(1 - 0.75 * 0.25, 6); // attack frame 1/4
    expect(env[9]).toBeCloseTo(0.25, 6); // fully ducked (both ramps complete)
    expect(env[14]).toBeCloseTo(0.8125, 6); // release ramp: 1 frame left of `to`
    expect(env[19]).toBe(1);
  });

  it('is deterministic and validates', () => {
    expect(duckingEnvelope(10, [])).toEqual(duckingEnvelope(10, []));
    expect(() => duckingEnvelope(0, [])).toThrow();
    expect(() => duckingEnvelope(10, [], { duckGain: 2 })).toThrow();
  });
});

describe('resolveTickerSlot / tickerOffset', () => {
  const entries = [
    { text: 'BTC $95,000 ▲' },
    { text: 'ETH $3,200 ▼', durationInFrames: 45 },
    { text: 'AAPL 213.4' },
  ];

  it('maps frames to entries back-to-back with per-entry durations', () => {
    expect(resolveTickerSlot(entries, 0)!.index).toBe(0);
    expect(resolveTickerSlot(entries, 89)!.index).toBe(0);
    expect(resolveTickerSlot(entries, 90)!.index).toBe(1);
    expect(resolveTickerSlot(entries, 134)!.index).toBe(1);
    expect(resolveTickerSlot(entries, 135)!.index).toBe(2);
  });

  it('holds the last entry past the end (never blanks)', () => {
    const slot = resolveTickerSlot(entries, 10_000)!;
    expect(slot.index).toBe(2);
  });

  it('returns null for empty entries and validates frames', () => {
    expect(resolveTickerSlot([], 5)).toBeNull();
    expect(() => resolveTickerSlot(entries, -1)).toThrow();
  });

  it('tickerOffset sweeps a full marquee pass, deterministically', () => {
    const slot = resolveTickerSlot(entries, 0)!;
    expect(tickerOffset(0, slot, 800, 300)).toBe(800);
    expect(tickerOffset(90, slot, 800, 300)).toBeCloseTo(-300, 6); // progress 1 at slot end
    expect(tickerOffset(45, slot, 800, 300)).toBeLessThan(tickerOffset(0, slot, 800, 300));
    expect(tickerOffset(45, slot, 800, 300)).toBe(tickerOffset(45, slot, 800, 300));
  });
});

describe('components', () => {
  it('ReactionLayout renders main + reactor regions', () => {
    const html = renderToString(
      <ReactionLayout main={<video />} reactor={<div>cam</div>} width={960} height={540} />,
    );
    expect(html).toContain('data-region="main"');
    expect(html).toContain('data-region="reactor"');
    expect(html).toContain('cam');
    expect(html).toBe(renderToString(
      <ReactionLayout main={<video />} reactor={<div>cam</div>} width={960} height={540} />,
    ));
  });

  it('Ticker renders the active entry with its index, deterministically', () => {
    const at = (frame: number) =>
      renderToString(<Ticker entries={[{ text: 'BTC ▲' }, { text: 'ETH ▼' }]} frame={frame} width={400} />);
    expect(at(0)).toContain('BTC ▲');
    expect(at(0)).toContain('data-ticker-index="0"');
    expect(at(90)).toContain('ETH ▼');
    expect(at(90)).toBe(at(90));
  });
});
