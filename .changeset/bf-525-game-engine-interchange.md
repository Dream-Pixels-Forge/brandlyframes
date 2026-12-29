---
"@brandlyframes/interop": minor
---

BF-525 — game engine interchange: export composition IR to UE5 Sequencer, Unity Timeline and Blender NLA.

**NEW `exportUe5Sequencer`, `exportUnityTimeline`, `exportBlenderNla`** (plus `parse*` round-trippers) in `@brandlyframes/interop`. Each is a pure, deterministic function of `CompositionIR` (same IR → byte-identical JSON) with a round-trip parser that reconstructs id, fps, duration, tracks, clips and markers. Validation via `validateComposition`; invalid IR throws. Lossy fields documented per format (UE5 curves/blend, Unity PlayableAsset bindings, Blender action curves).

Round-trip determinism tests included; 76 tests across the interop package pass.
