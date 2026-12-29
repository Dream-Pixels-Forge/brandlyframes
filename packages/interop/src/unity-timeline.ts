/**
 * BF-525: Unity Timeline interchange for @brandlyframes/interop.
 *
 * Serializes a {@link CompositionIR} into a Unity Timeline surrogate JSON
 * (tracks → clips) and parses our own exports back into the IR.
 * Pure function of the IR: same IR → byte-identical output. No network, no
 * DOM, no Math.random, no wall clock.
 *
 * Unity Timeline assets are YAML-based; this JSON surrogate preserves
 * composition geometry, fps, tracks, clips and markers for import into a
 * Unity Timeline importer. Lossy: PlayableAsset bindings, clip easing and
 * Unity-specific playback settings are not represented.
 */

import { validateComposition, type CompositionIR } from './ir.js';

export interface UnityTimelineExport {
  readonly source: 'brandlyframes';
  readonly format: 'unity-timeline';
  readonly compositionId: string;
  readonly name: string;
  readonly fps: number;
  readonly durationInFrames: number;
  readonly width: number;
  readonly height: number;
  readonly tracks: readonly UnityTrack[];
  readonly clips: readonly UnityClip[];
  readonly markers: readonly UnityMarker[];
  readonly metadata: Record<string, unknown>;
}

export interface UnityTrack {
  readonly name: string;
  readonly clips: readonly UnityClipRef[];
}

export interface UnityClipRef {
  readonly name: string;
  readonly startFrame: number;
  readonly durationInFrames: number;
  readonly mediaReference: string | null;
}

export interface UnityClip {
  readonly name: string;
  readonly kind: 'video' | 'audio' | 'image' | 'text' | 'sequence';
  readonly trackIndex: number;
  readonly startFrame: number;
  readonly durationInFrames: number;
  readonly mediaReference: string | null;
}

export interface UnityMarker {
  readonly name: string;
  readonly frame: number;
}

/**
 * Serialize a CompositionIR to Unity Timeline surrogate JSON.
 */
export const exportUnityTimeline = (ir: CompositionIR): string => {
  validateComposition(ir);

  const tracks = ir.tracks.map((track, trackIndex) => ({
    name: track.name,
    clips: ir.clips
      .filter((c) => c.track === trackIndex)
      .map((c) => ({
        name: c.name,
        startFrame: c.startFrame,
        durationInFrames: c.durationInFrames,
        mediaReference: c.mediaReference,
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

  const doc: UnityTimelineExport = {
    source: 'brandlyframes',
    format: 'unity-timeline',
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
 * Parse a BrandlyFrames Unity Timeline surrogate document back into a
 * CompositionIR. Round-trips our own exports; foreign documents raise a
 * clear error.
 */
export const parseUnityTimeline = (text: string): CompositionIR => {
  const doc = JSON.parse(text) as UnityTimelineExport;
  if (!doc || doc.source !== 'brandlyframes' || doc.format !== 'unity-timeline') {
    throw new Error('parseUnityTimeline: not a BrandlyFrames Unity Timeline document');
  }

  const tracks = doc.tracks.map((t) => ({ name: t.name }));
  const clips = doc.clips.map((c) => {
    const track = tracks[c.trackIndex];
    if (!track) {
      throw new Error(`parseUnityTimeline: clip "${c.name}" references unknown track index ${c.trackIndex}`);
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
