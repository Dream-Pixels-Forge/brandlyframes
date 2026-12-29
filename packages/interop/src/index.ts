/**
 * @brandlyframes/interop — composition interop for BrandlyFrames.
 *
 * BF-230: import HyperFrames HTML composition documents (data-* timing
 * attributes, clip classes) into BrandlyFrames composition IR, with
 * graceful `<Sequence>` placeholders and warnings for unknown nodes.
 *
 * BF-231: export composition timelines to OpenTimelineIO JSON, CMX3600
 * EDL and FCP XML (xmeml v4), each with a round-trip parser for our own
 * exports. Lossy fields are documented per format in the package README.
 *
 * BF-525: export composition timelines to game-engine interchange formats:
 * UE5 Sequencer, Unity Timeline and Blender NLA surrogate JSON, each with a
 * round-trip parser for our own exports.
 *
 * Strictly typed: the public API contains no `any`.
 */

export {
  type CompositionIR,
  type TimelineClip,
  type TimelineClipKind,
  type TimelineMarker,
  type TimelineTrack,
  validateComposition,
} from './ir.js';
export { parseHyperFramesHtml, type HyperFramesImportResult } from './hyperframes.js';
export { exportOtio, parseOtio } from './otio.js';
export { exportEdl, parseEdl } from './edl.js';
export { exportFcpXml, parseFcpXml } from './fcpxml.js';
export {
  exportUe5Sequencer,
  parseUe5Sequencer,
  type Ue5SequencerExport,
  type Ue5Track,
  type Ue5Section,
  type Ue5Clip,
  type Ue5Marker,
} from './ue5-sequencer.js';
export {
  exportUnityTimeline,
  parseUnityTimeline,
  type UnityTimelineExport,
  type UnityTrack,
  type UnityClipRef,
  type UnityClip,
  type UnityMarker,
} from './unity-timeline.js';
export {
  exportBlenderNla,
  parseBlenderNla,
  type BlenderNlaExport,
  type BlenderTrack,
  type BlenderStrip,
  type BlenderAction,
  type BlenderClip,
  type BlenderMarker,
} from './blender-nla.js';
