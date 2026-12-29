/**
 * BF-523: haptic cue sheets — validation, deterministic build/sort/serialize,
 * and the hidden declarative <Haptic> marker.
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import {
  buildCueSheet,
  serializeCueSheet,
  validateCue,
  Haptic,
  type HapticCue,
} from '../src/runtime/index';

describe('validateCue', () => {
  it('accepts a well-formed cue', () => {
    expect(() => validateCue({ cue: 'rumble', frame: 120, intensity: 0.7, durationMs: 300 })).not.toThrow();
    expect(() => validateCue({ cue: 'pulse', frame: 0 })).not.toThrow();
  });

  it('rejects every malformed field', () => {
    expect(() => validateCue({ cue: '', frame: 0 })).toThrow(/cue/);
    expect(() => validateCue({ cue: 'x', frame: -1 })).toThrow(/frame/);
    expect(() => validateCue({ cue: 'x', frame: 1.5 })).toThrow(/frame/);
    expect(() => validateCue({ cue: 'x', frame: 0, intensity: 1.5 })).toThrow(/intensity/);
    expect(() => validateCue({ cue: 'x', frame: 0, durationMs: 0 })).toThrow(/durationMs/);
  });
});

describe('buildCueSheet / serializeCueSheet', () => {
  const cues: HapticCue[] = [
    { cue: 'rumble', frame: 120, intensity: 0.7 },
    { cue: 'pulse', frame: 0 },
    { cue: 'tick', frame: 60, durationMs: 40 },
    { cue: 'scent-warm', frame: 0, intensity: 0.3 },
  ];

  it('sorts by frame with stable ties', () => {
    const sheet = buildCueSheet(cues);
    expect(sheet.cues.map((c) => c.cue)).toEqual(['pulse', 'scent-warm', 'tick', 'rumble']);
    expect(sheet.version).toBe(1);
  });

  it('serializes deterministically with fixed key order', () => {
    const a = serializeCueSheet(buildCueSheet(cues));
    const b = serializeCueSheet(buildCueSheet(cues));
    expect(a).toBe(b);
    expect(a.startsWith('{\n  "version": 1,\n  "cues": [\n')).toBe(true);
    expect(a.endsWith(']\n}\n')).toBe(true);
    const parsed = JSON.parse(a);
    expect(parsed.cues[0]).toEqual({ cue: 'pulse', frame: 0 });
    expect(Object.keys(parsed.cues[1])).toEqual(['cue', 'frame', 'intensity']);
  });

  it('rejects invalid cues at build time', () => {
    expect(() => buildCueSheet([{ cue: 'x', frame: -5 }])).toThrow();
  });
});

describe('<Haptic>', () => {
  it('renders a hidden, aria-hidden marker carrying the cue', () => {
    const html = renderToString(<Haptic cue="rumble" frame={120} intensity={0.7} />);
    expect(html).toContain('hidden');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-haptic-cue="rumble"');
    expect(html).toContain('data-haptic-frame="120"');
    expect(html).toContain('data-haptic-intensity="0.7"');
  });

  it('defaults intensity to 1 and omits duration when absent', () => {
    const html = renderToString(<Haptic cue="pulse" frame={3} />);
    expect(html).toContain('data-haptic-intensity="1"');
    // React omits undefined attributes entirely — no duration marker rendered.
    expect(html).not.toContain('data-haptic-duration-ms');
  });

  it('throws on invalid cues at render time', () => {
    expect(() => renderToString(<Haptic cue="x" frame={-1} />)).toThrow(/frame/);
  });

  it('is deterministic', () => {
    expect(renderToString(<Haptic cue="tick" frame={9} durationMs={50} />))
      .toBe(renderToString(<Haptic cue="tick" frame={9} durationMs={50} />));
  });
});
