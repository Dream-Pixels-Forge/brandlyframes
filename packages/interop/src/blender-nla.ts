/**
 * BF-525: Blender NLA interchange for @brandlyframes/interop.
 *
 * Serializes a {@link CompositionIR} into a Blender NLA surrogate JSON
 * (nla_tracks → strips, actions per clip) and parses our own exports back
 * into the IR. Pure function of the IR: same IR → byte-identical output. No
 * network, no DOM, no Math.random, no wall clock.
 *
 * Blender stores NLA data in `.blend`; this JSON surrogate preserves
 * composition geometry, fps, tracks, clips and markers for import into a
 * Blender NLA importer. Lossy: action curves, strip influence/blend modes
 * and Blender-specific playback settings are not represented.
 */

import { validateComposition, type CompositionIR } from './ir.js';

export interface BlenderNlaExport {
  readonly source: 'brandlyframes';
  readonly format: 'blender-nla';
  readonly compositionId: string;
  readonly name: string;
  readonly fps: number;
  readonly durationInFrames: number;
  readonly width: number;
  readonly height: number;
  readonly nla_tracks: readonly BlenderTrack[];
  readonly actions: readonly BlenderAction[];
  readonly clips: readonly BlenderClip[];
  readonly markers: readonly BlenderMarker[];
  readonly metadata: Record<string, unknown>;
}

export interface BlenderTrack {
  readonly name: string;
  readonly strips: readonly BlenderStrip[];
}

export interface BlenderStrip {
  readonly name: string;
  readonly action: string;
  readonly startFrame: number;
  readonly durationInFrames: number;
  readonly mediaReference: string | null;
}

export interface BlenderAction {
  readonly name: string;
  readonly kind: 'video' | 'audio' | 'image' | 'text' | 'sequence';
  readonly mediaReference: string | null;
}

export interface BlenderClip {
  readonly name: string;
  readonly kind: 'video' | 'audio' | 'image' | 'text' | 'sequence';
  readonly trackIndex: number;
  readonly startFrame: number;
  readonly durationInFrames: number;
  readonly mediaReference: string | null;
}

export interface BlenderMarker {
  readonly name: string;
  readonly frame: number;
}

/**
 * Serialize a CompositionIR to Blender NLA surrogate JSON.
 */
export const exportBlenderNla = (ir: CompositionIR): string => {
  validateComposition(ir);

  const nla_tracks = ir.tracks.map((track, trackIndex) => ({
    name: track.name,
    strips: ir.clips
      .filter((c) => c.track === trackIndex)
      .map((c) => ({
        name: c.name,
        action: c.name,
        startFrame: c.startFrame,
        durationInFrames: c.durationInFrames,
        mediaReference: c.mediaReference,
      })),
  }));

  const actions = ir.clips.map((c) => ({
    name: c.name,
    kind: c.kind,
    mediaReference: c.mediaReference,
  }));

  const clips = ir.clips.map((c) => ({
    name: c.name,
    kind: c.kind,
    trackIndex: c.track,
    startFrame: c.startFrame,
    durationInFrames: c.durationInFrames,
    mediaReference: c.mediaReference,
  }));

  const doc: BlenderNlaExport = {
    source: 'brandlyframes',
    format: 'blender-nla',
    compositionId: ir.id,
    name: ir.name,
    fps: ir.fps,
    durationInFrames: ir.durationInFrames,
    width: ir.width,
    height: ir.height,
    nla_tracks,
    actions,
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
 * Parse a BrandlyFrames Blender NLA surrogate document back into a
 * CompositionIR. Round-trips our own exports; foreign documents raise a
 * clear error.
 */
export const parseBlenderNla = (text: string): CompositionIR => {
  const doc = JSON.parse(text) as BlenderNlaExport;
  if (!doc || doc.source !== 'brandlyframes' || doc.format !== 'blender-nla') {
    throw new Error('parseBlenderNla: not a BrandlyFrames Blender NLA document');
  }

  const tracks = doc.nla_tracks.map((t) => ({ name: t.name }));
  const clips = doc.clips.map((c) => {
    const track = tracks[c.trackIndex];
    if (!track) {
      throw new Error(`parseBlenderNla: clip "${c.name}" references unknown track index ${c.trackIndex}`);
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
