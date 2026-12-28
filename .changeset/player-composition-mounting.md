---
"@brandlyframes/player": minor
---

The Player now mounts composition content. It was the SDK's last placeholder: controls, clock and ref API existed, but the composition never rendered (and video config was read from an outer frame context that had to exist).

The Player is now self-contained and registry-driven:

- resolves the composition by `compositionId` from the BrandlyFrames registry (`<Composition>` declarations or `registerComposition`) — register before mount
- merges `defaultProps` under `inputProps` and schema-validates them (BF-008) at resolution time
- mounts the component inside a `FrameContextProvider` driven by the player's internal `requestAnimationFrame` clock — playback and frame-exact seeks now drive real content
- unknown `compositionId` or invalid props render an error view (`role="alert"`) and fire `onError` once, instead of a broken playback shell
- all existing behavior preserved: controls, imperative ref API, render-parity overlay + diffing, loop, playback rate, event callbacks

Tests grew 24 → 37 (TDD: clock-driven frames, frame-exact seeks, prop merging, error view, schema rejection). docs-site: all 13 player examples audited against the implementation — canonical `registerComposition` pattern; fabricated `onSeeked` prop, ARIA live-region and keyboard-shortcut claims removed.

Note: `calculateMetadata` overrides are resolved by the renderer/studio path; the player plays the statically registered composition config.