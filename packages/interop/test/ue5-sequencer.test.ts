/**
 * BF-525: UE5 Sequencer JSON export tests.
 *
 * Verifies the MovieScene-style surrogate JSON emitted for a CompositionIR
 * and the round-trip parse of our own export back into the IR.
 */

import { describe, expect, it } from 'vitest';
import { exportUe5Sequencer, parseUe5Sequencer, type CompositionIR } from '../src/index.js';
import { makeComposition } from './helpers.js';

describe('exportUe5Sequencer', () => {
  it('emits a MovieScene document with source and composition id', () => {
    const doc = JSON.parse(exportUe5Sequencer(makeComposition())) as Record<string, unknown>;
    expect(doc.source).toBe('brandlyframes');
    expect(doc.format).toBe('ue5-sequencer');
    expect(doc.compositionId).toBe('comp-1');
  });

  it('carries fps, duration and geometry', () => {
    const doc = JSON.parse(exportUe5Sequencer(makeComposition())) as Record<string, unknown>;
    expect(doc.fps).toBe(30);
    expect(doc.durationInFrames).toBe(90);
    expect(doc.width).toBe(1920);
    expect(doc.height).toBe(1080);
  });

  it('maps IR tracks to MovieScene tracks with sections', () => {
    const ir = makeComposition({
      tracks: [{ name: 'Overlay' }, { name: 'Narration' }],
      clips: [
        makeComposition().clips[0],
        { name: 'VO', kind: 'audio', track: 1, startFrame: 0, durationInFrames: 45, mediaReference: 'assets/vo.wav' },
      ],
    });
    const doc = JSON.parse(exportUe5Sequencer(ir)) as Record<string, unknown>;
    expect(Array.isArray(doc.tracks)).toBe(true);
    expect(doc.tracks).toHaveLength(2);
  });

  it('is deterministic: same IR → byte-identical output', () => {
    const ir = makeComposition();
    const a = exportUe5Sequencer(ir);
    const b = exportUe5Sequencer(ir);
    expect(a).toBe(b);
  });

  it('empty IR exports cleanly', () => {
    const ir = makeComposition({ clips: [], tracks: [], markers: [] });
    const doc = JSON.parse(exportUe5Sequencer(ir));
    expect(doc.tracks).toEqual([]);
    expect(doc.clips).toEqual([]);
  });
});

describe('parseUe5Sequencer round-trip', () => {
  it('parses our own export back into the IR', () => {
    const ir = makeComposition();
    const text = exportUe5Sequencer(ir);
    const back = parseUe5Sequencer(text) as CompositionIR;
    expect(back.id).toBe(ir.id);
    expect(back.fps).toBe(ir.fps);
    expect(back.durationInFrames).toBe(ir.durationInFrames);
    expect(back.tracks.map((t) => t.name)).toEqual(ir.tracks.map((t) => t.name));
    expect(back.clips.map((c) => ({ name: c.name, startFrame: c.startFrame, durationInFrames: c.durationInFrames })))
      .toEqual(ir.clips.map((c) => ({ name: c.name, startFrame: c.startFrame, durationInFrames: c.durationInFrames })));
  });
});
