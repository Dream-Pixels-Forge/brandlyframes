/**
 * BF-511: lyric-driven kinetic typography — per-word emphasis/scale/lift
 * derived from karaoke word timings. Pure + deterministic.
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { kineticTypography, KineticLyrics } from '../src/index';
import type { KaraokeWord } from '../src/index';

const words: KaraokeWord[] = [
  { text: 'hello', startTime: 0.5, endTime: 1.5 },
  { text: 'world', startTime: 1.5, endTime: 2.5 },
];
const FPS = 30;

describe('kineticTypography', () => {
  it('gives one state per word with frame windows from seconds', () => {
    const states = kineticTypography(words, 0, FPS);
    expect(states).toHaveLength(2);
    // hello starts at 0.5s = frame 15
    expect(states[0].startFrame).toBe(15);
    expect(states[0].endFrame).toBe(45);
  });

  it('hides words before their onset and shows them after', () => {
    const before = kineticTypography(words, 0, FPS)[0];
    expect(before.opacity).toBe(0);
    const after = kineticTypography(words, 60, FPS)[0]; // hello window is [15,45)
    expect(after.opacity).toBe(1);
    expect(after.emphasis).toBe(0);
  });

  it('peaks emphasis at onset, decays, and drives scale/lift', () => {
    const atOnset = kineticTypography(words, 15, FPS, { scaleAmount: 0.3, yLift: 10 })[0];
    const later = kineticTypography(words, 25, FPS, { scaleAmount: 0.3, yLift: 10 })[0];
    expect(atOnset.emphasis).toBeGreaterThan(later.emphasis);
    expect(atOnset.scale).toBeCloseTo(1 + 0.3 * atOnset.emphasis, 6);
    expect(atOnset.y).toBeCloseTo(-10 * atOnset.emphasis, 6);
    expect(later.scale).toBeCloseTo(1 + 0.3 * later.emphasis, 6);
  });

  it('is deterministic', () => {
    expect(kineticTypography(words, 20, FPS)).toEqual(kineticTypography(words, 20, FPS));
  });
});

describe('KineticLyrics', () => {
  it('renders one span per word with emphasis-driven transforms', () => {
    const html = renderToString(<KineticLyrics words={words} frame={15} fps={FPS} />);
    expect((html.match(/data-kinetic-word/g) ?? []).length).toBe(2);
    expect(html).toContain('hello');
    expect(html).toContain('world');
    // deterministic
    expect(html).toBe(renderToString(<KineticLyrics words={words} frame={15} fps={FPS} />));
  });
});
