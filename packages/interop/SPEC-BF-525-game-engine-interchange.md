# Spec: BF-525 — Game engine interchange (export composition JSON → UE5 / Unity / Blender)

**Status:** drafted
**ID:** BF-525
**Theme:** Game engine interchange
**Package:** `@brandlyframes/interop` (`packages/interop`)
**Version target:** v2.x (post-1.0, per GOAL_00 §11 — BF-525 is unchecked)

---

## 1. Problem

Users want to export a BrandlyFrames composition into game-engine timelines (Unreal Engine 5 Sequencer, Unity Timeline, Blender NLA) so the same composition can be continued/tweaked in those tools. Today `@brandlyframes/interop` exports to NLE formats (OTIO, EDL, FCP XML — BF-231) but not to game-engine formats.

There is no `exportUe5Sequencer`, `exportUnityTimeline`, or `exportBlenderNla` in `packages/interop`.

---

## 2. Goal

Three pure TypeScript export functions that serialize the existing `CompositionIR` (already validated by `validateComposition`) into each engine's interchange format:

- `exportUe5Sequencer(ir)` → UE5 Sequencer JSON (`.uasset`-side JSON / `MovieScene` structure)
- `exportUnityTimeline(ir)` → Unity Timeline asset YAML/JSON
- `exportBlenderNla(ir)` → Blender NLA strip/action JSON

All are pure functions of the IR (same IR → same output). No network, no DOM, no `Math.random`, no wall clock. Round-trip fidelity is documented per format (lossy fields noted).

---

## 3. Public API

Add to `packages/interop/src/index.ts` (next to `exportOtio`, `exportEdl`, `exportFcpXml`):

```ts
export {
  exportUe5Sequencer,
  type Ue5SequencerExport,
  parseUe5Sequencer,
} from './ue5-sequencer.js';
export {
  exportUnityTimeline,
  type UnityTimelineExport,
  parseUnityTimeline,
} from './unity-timeline.js';
export {
  exportBlenderNla,
  type BlenderNlaExport,
  parseBlenderNla,
} from './blender-nla.js';
```

Each exporter signature: `(ir: CompositionIR) => string` (serialized document). Each parser: `(text: string) => CompositionIR` (round-trip for our own exports; foreign documents outside contract).

Shared output type shape:

```ts
export interface EngineExport {
  readonly source: 'brandlyframes';   // provenance marker
  readonly compositionId: string;
  readonly format: 'ue5-sequencer' | 'unity-timeline' | 'blender-nla';
  readonly fps: number;
  readonly durationInFrames: number;
  readonly tracks: readonly EngineTrack[];
  readonly metadata: Record<string, unknown>;
}
```

---

## 4. Determinism contract

| Property | Assertion |
|---|---|
| **Pure** | Each exporter depends only on `ir`; no `Math.random`, `Date`, `performance.now`. |
| **Deterministic** | Same `ir` → byte-identical output, every call. |
| **Validation** | Calls `validateComposition(ir)` first; throws descriptive error on invalid IR. |
| **Round-trip** | `parseX(exportX(ir))` → `ir` for fields our format preserves; lossy fields documented. |
| **FPS int** | Game engines want integer fps; document rounding behavior for non-integer fps. |

---

## 5. Files to touch

| File | Action |
|---|---|
| `packages/interop/src/ue5-sequencer.ts` | **create** — `exportUe5Sequencer`, `parseUe5Sequencer`, `Ue5SequencerExport` |
| `packages/interop/src/unity-timeline.ts` | **create** — `exportUnityTimeline`, `parseUnityTimeline`, `UnityTimelineExport` |
| `packages/interop/src/blender-nla.ts` | **create** — `exportBlenderNla`, `parseBlenderNla`, `BlenderNlaExport` |
| `packages/interop/src/index.ts` | **edit** — re-export the three new exporters/parsers + types |
| `packages/interop/test/ue5-sequencer.test.ts` | **create** — vitest: determinism, validation, structure, round-trip |
| `packages/interop/test/unity-timeline.test.ts` | **create** — same |
| `packages/interop/test/blender-nla.test.ts` | **create** — same |

No changeset at spec time; one added at merge.

---

## 6. Tests required

Per exporter:
1. Deterministic: same IR → identical output (10 calls).
2. Valid IR produces non-empty output with `source`, `compositionId`, `format`, `fps`, `durationInFrames`, `tracks`.
3. Invalid IR (fps <= 0, overlapping clips, clip out of range) throws via `validateComposition`.
4. Tracks/clips/markers from IR are serialized into engine-specific structures.
5. Round-trip: `parseX(exportX(ir))` preserves id, fps, duration, track names, clip start/duration/name.
6. Empty IR (no clips) exports cleanly.

---

## 7. Definition of done (BF-525)

- [ ] Source: 3 exporter modules + index re-exports
- [ ] Type-check clean (`pnpm type-check` in `packages/interop`)
- [ ] Tests: all #6 pass per exporter
- [ ] Lint clean
- [ ] Changeset added (`@brandlyframes/interop`: minor)
- [ ] GOAL_00 §11 BF-525 ticked

---

## 8. Open questions

1. **UE5 format:** Export as UE5 `MovieScene` JSON structure (tracks → sections → keys). Confirm target schema (UE5 uses binary `.uasset`; JSON is a reasonable interchange surrogate).
2. **Unity format:** Unity Timeline is YAML-based (`PlayableAsset`/`TimelineAsset`). Export JSON surrogate is acceptable; document.
3. **Blender NLA:** NLA strips reference Actions; export strip+action JSON surrogate; document.

*Next step: implement `ue5-sequencer.ts` → `unity-timeline.ts` → `blender-nla.ts` → `index.ts` → tests (TDD).*
