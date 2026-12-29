/**
 * BF-525: Unreal Engine 5 Sequencer interchange for @brandlyframes/interop.
 *
 * Serializes a {@link CompositionIR} into a UE5 MovieScene-style JSON
 * surrogate (tracks → sections) and parses our own exports back into the IR.
 * Pure function of the IR: same IR → byte-identical output. No network, no
 * DOM, no Math.random, no wall clock.
 *
 * UE5 stores sequences as binary `.uasset`; this JSON surrogate preserves
 * composition geometry, fps, tracks, clips and markers for import into a
 * UE5 Sequencer importer. Lossy: per-channel key curves, section blend
 * properties and UE5-specific playback settings are not represented.
 */

import { validateComposition, type CompositionIR } from './ir.js';

export interface Ue5SequencerExport {
  readonly source: 'brandlyframes';
  readonly format: 'ue5-sequencer';
  readonly compositionId: string;
  readonly name: string;
  readonly fps: number;
  readonly durationInFrames: number;
  readonly width: number;
  readonly height: number;
  readonly tracks: readonly Ue5Track[];
  readonly clips: readonly Ue5Clip[];
  readonly markers: readonly Ue5Marker[];
  readonly metadata: Record<string, unknown>;
}

export interface Ue5Track {
  readonly name: string;
  readonly sections: readonly Ue5Section[];
}

export interface Ue5Section {
  readonly name: string;
  readonly startFrame: number;
  readonly durationInFrames: number;
  readonly mediaReference: string | null;
  readonly channel: 'MovieSceneTextureSection' | 'MovieSceneAudioSection';
}

export interface Ue5Clip {
  readonly name: string;
  readonly kind: 'video' | 'audio' | 'image' | 'text' | 'sequence';
  readonly trackIndex: number;
  readonly startFrame: number;
  readonly durationInFrames: number;
  readonly mediaReference: string | null;
}

export interface Ue5Marker {
  readonly name: string;
  readonly frame: number;
}

const sectionChannel = (kind: string): Ue5Section['channel'] =>
  kind === 'audio' ? 'MovieSceneAudioSection' : 'MovieSceneTextureSection';

/**
 * Serialize a CompositionIR to UE5 Sequencer surrogate JSON.
 */
export const exportUe5Sequencer = (ir: CompositionIR): string => {
  validateComposition(ir);

  const tracks = ir.tracks.map((track, trackIndex) => ({
    name: track.name,
    sections: ir.clips
      .filter((c) => c.track === trackIndex)
      .map((c) => ({
        name: c.name,
        startFrame: c.startFrame,
        durationInFrames: c.durationInFrames,
        mediaReference: c.mediaReference,
        channel: sectionChannel(c.kind),
      })),
  }));

  const clips = ir.clips.map((c) => ({
    name: c.name,
    kind: c.kind,
    trackIndex: c.track,
    startFrame: c.startFrame,
    durationInFrames: c.durationInFrames,
    mediaReference: c.mediaReference,
  }));

  const doc: Ue5SequencerExport = {
    source: 'brandlyframes',
    format: 'ue5-sequencer',
    compositionId: ir.id,
    name: ir.name,
    fps: ir.fps,
    durationInFrames: ir.durationInFrames,
    width: ir.width,
    height: ir.height,
    tracks,
    clips,
    markers: ir.markers.map((m) => ({ name: m.name, frame: m.frame })),
    metadata: {
      brandlyframes: {
        id: ir.id,
        width: ir.width,
        height: ir.height,
        fps: ir.fps,
        durationInFrames: ir.durationInFrames,
      },
    },
  };

  return JSON.stringify(doc, null, 2);
};

/**
 * Parse a BrandlyFrames UE5 Sequencer surrogate document back into a
 * CompositionIR. Round-trips our own exports; foreign documents raise a
 * clear error.
 */
export const parseUe5Sequencer = (text: string): CompositionIR => {
  const doc = JSON.parse(text) as Ue5SequencerExport;
  if (!doc || doc.source !== 'brandlyframes' || doc.format !== 'ue5-sequencer') {
    throw new Error('parseUe5Sequencer: not a BrandlyFrames UE5 Sequencer document');
  }

  const tracks = doc.tracks.map((t) => ({ name: t.name }));
  const clips = doc.clips.map((c) => {
    const track = tracks[c.trackIndex];
    if (!track) {
      throw new Error(`parseUe5Sequencer: clip "${c.name}" references unknown track index ${c.trackIndex}`);
    }
    return {
      name: c.name,
      kind: c.kind,
      track: c.trackIndex,
      startFrame: c.startFrame,
      durationInFrames: c.durationInFrames,
      mediaReference: c.mediaReference ?? null,
    };
  });

  const ir: CompositionIR = {
    id: doc.compositionId,
    name: doc.name,
    width: doc.width,
    height: doc.height,
    fps: doc.fps,
    durationInFrames: doc.durationInFrames,
    tracks,
    clips,
    markers: doc.markers.map((m) => ({ name: m.name, frame: m.frame })),
  };

  validateComposition(ir);
  return ir;
};
