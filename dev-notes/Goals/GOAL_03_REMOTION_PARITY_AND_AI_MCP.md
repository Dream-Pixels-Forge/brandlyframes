# Goal: Remotion parity gaps + AI/MCP feature wave

> Method: end-2-end-build skill, phases 1–5.5 adapted. Target = Remotion **4.0.552** (MIT, open source),
> observed via its shipped public bundle `dist/esm/index.mjs` (61 public exports). No decompilation needed;
> clean-room rule applies to implementation: BrandlyFrames writes its own code from the observed *behavior*,
> never copying Remotion source text.

## Phase 1 — Scope & authorization

- Target: Remotion 4.0.552 (npm `remotion@4.0.552`, tarball unpacked at `/tmp/remotion-compare/`).
- Authorization: open-source MIT package; public API surface comparison is lawful and clean-room safe.
- Scope: (a) public API parity of the 61 core exports; (b) close the high-value deterministic gaps;
  (c) NEW FEATURE: AI-tool connection via MCP for content creators.
- Excluded: Remotion Studio/cloud/player-internal behaviors, bundler internals, non-deterministic features
  that conflict with the `frame -> pixels` determinism contract.

## Phase 2 — Observation (evidence)

Evidence source: `remotion-4.0.552.tgz` → `package/dist/esm/index.mjs` export bindings + bundle inspection
(OBS-001..OBS-010 below). Local export scan of BrandlyFrames `packages/*/src` (script, this session).

| OBS | Finding (observed in Remotion 4.0.552 bundle) |
|-----|-----------------------------------------------|
| OBS-001 | Core package has exactly 61 public exports (esm/index.mjs export bindings). |
| OBS-002 | `Solid` = solid-color div (`color`, `width`, `height`, style/className passthrough). |
| OBS-003 | `Still` = `Composition` with `durationInFrames: 1, fps: 1` (single-frame image comp). |
| OBS-004 | `MediaPlaybackError` = `Error` subclass carrying `src` (media failure diagnostics). |
| OBS-005 | `HtmlInCanvas` helpers: `isHtmlInCanvasSupported()`, `HTML_IN_CANVAS_UNSUPPORTED_MESSAGE`, `getHtmlInCanvasUnsupportedMessage()` (Chrome draw-element capability probe). |
| OBS-006 | `measureSpring` = pure measurement of spring convergence (frames to settle). |
| OBS-007 | `getRemotionEnvironment`/`useRemotionEnvironment` = environment detection (server/render/browser branching). |
| OBS-008 | `delayRender`/`continueRender` ≈ BrandlyFrames `holdFrame`/`releaseFrame` (same async-readiness concept, different names). `cancelRender` = render cancellation. |
| OBS-009 | `Track` = Studio timeline grouping context (UI concern, random-id based). |
| OBS-010 | `getStaticFiles` = browser/Studio-only listing (warns + returns [] on server). |

## Phase 3 — Gap ledger (61 exports → disposition)

### COVERED (26) — verified present in BrandlyFrames source
AbsoluteFill*, AnimatedImage (gif), Audio, Composition, Easing, Freeze*, HtmlInCanvas*, Img, Loop*, Marker
(useMarker/MarkerContext), OffthreadVideo (frames), Sequence*, Series*, Video, interpolate, interpolateColors,
spring, random, registerRoot, staticFile, watchStaticFile, useBufferState, useCurrentFrame, useCurrentScale,
useIsInsideNonPremountFreeze, usePixelDensity, useVideoConfig, getInputProps.
* = restored this session (Phase A) — were missing after the monorepo split deleted packages/core.
Also covered under a different name: `VERSION` → `BRANDLYFRAMES_VERSION`;
`delayRender`/`continueRender` → `holdFrame`/`releaseFrame` (document the mapping, no alias yet).

### GAPS — FIX THIS GOAL (P1, deterministic, high value for creators)
| GAP | Item | Package | Class | Notes |
|-----|------|---------|-------|-------|
| GAP-001 | `Solid` component | core-runtime | MISSING | [OBS-002] color div; TDD |
| GAP-002 | `Still` component | core-runtime | MISSING | [OBS-003] 1-frame Composition; needs core-registry dep |
| GAP-003 | `MediaPlaybackError` | core-runtime | MISSING | [OBS-004] Error+src; wire into media error paths where cheap |
| GAP-004 | HtmlInCanvas support helpers | core-runtime | MISSING | [OBS-005] isHtmlInCanvasSupported + message |
| GAP-005 | `measureSpring` | core-animation | MISSING | [OBS-006] pure spring-convergence frames |
| GAP-006 | `assertValidInterpolateEasingOption` | core-animation | MISSING | validation helper for interpolate easing |
| GAP-007 | Environment detection (`getBrandlyFramesEnvironment` + hook) | core-utils / core-context | MISSING | [OBS-007] BrandlyFrames-named, deterministic |
| GAP-008 | **AI feature: implement @brandlyframes/ai stubs** | ai | MISSING | autoCaptions/translateText/dubAudio/generateImage/generateVideo via injectable providers (BF-220 registry already exists; functions are stubs) |
| GAP-009 | **AI feature: MCP AI tools** | mcp | MISSING | ai_list_providers, ai_generate_image, ai_generate_video, ai_auto_captions, ai_translate_text, ai_dub_audio; injectable deps; e2e tests |
| GAP-010 | **spring stability (found by differential verification)** | core-animation | DIVERGENT | Overdamped configs (damping·dt/mass > 2) exploded exponentially — Remotion stays bounded. Fixed with stability substepping + divergence guards; stable configs bit-identical. See dev-notes/reports/remotion-differential-parity.md |

### GAPS — DEFERRED (dispositioned, with rationale)
| Item | Class | Rationale |
|------|-------|-----------|
| `Config` (Bundling/Rendering/Log proxy) | MISSING | Renderer config plumbing exists per-package; a global config proxy is a v1.4 design decision — needs /grill-me. |
| `Artifact` (error reporting) | MISSING | Needs an error-reporting backend decision (where do artifacts go?). |
| `CanvasImage` | MISSING | Interactive-canvas feature; low value for deterministic renders. |
| `Folder`/`FolderContext` | MISSING | Studio folder concept; BrandlyFrames studio has its own timeline model. |
| `Html5Audio`/`Html5Video` | MISSING | Fallback components for unsupported codecs; revisit when media-parser exposes codec detection. |
| `IFrame` | MISSING | Live web content breaks the frame→pixels determinism contract; deliberate exclusion. |
| `Interactive` namespace | MISSING | Big subsystem (player interactivity); v1.4+ candidate. |
| `Internals` | N/A | Remotion-internal metadata plumbing; not a public contract to replicate. |
| `Experimental` (Clipper/Null/useIsPlayer) | MISSING | Clipper = interactive viewport; Null/useIsPlayer are player-specific. Revisit with Interactive. |
| `Track` | N/A→DEFER | [OBS-009] Studio UI grouping; BrandlyFrames studio timeline-model covers the need. |
| `createEffect`/`createEffectImplementation` | MISSING | Effect system is a multi-week design; separate goal. |
| `cancelRender`/`useDelayRender` | PARTIAL | holdFrame/releaseFrame cover the readiness concept [OBS-008]; render cancellation belongs to the renderer job API (v1.4). |
| `getStaticFiles` | N/A | [OBS-010] Browser/Studio-only in Remotion; BrandlyFrames `staticFile` is a pure path joiner by design. |
| `prefetch` | MISSING | Needs media-loading semantics decision (what does "prefetch" mean for frame-driven media?). |
| `absoluteFillSchema` | MISSING | Low value: AbsoluteFill props are plain CSS; zod schema adds a dep for little gain. |
| `assertValidInterpolatePosterizeOption` | N/A | BrandlyFrames `interpolate` has no posterize option. |
| `VERSION` | COVERED (renamed) | `BRANDLYFRAMES_VERSION`. |

## Phase 4 — Build plan (TDD, this session)

1. **Phase A (DONE, committed `fix/restore-core-entry-and-build-gates`):** restore `brandlyframes` shim +
   timeline components + fix all build/test/lint gates (build 48/48, type-check 70/70, test 95/95, lint clean).
2. **Gap batch 1 (GAP-001..007):** parity components/utils, TDD per item, changeset.
3. **Gap batch 2 (GAP-008):** `@brandlyframes/ai` — implement stubs on the injectable provider registry;
   deterministic; fake providers in tests; zero network. Changeset.
4. **Gap batch 3 (GAP-009):** MCP server AI tools over the ai package; injectable deps; e2e test with a fake
   provider through the real MCP dispatch path. Changeset. Bump MCP server info version to package version.
5. Gates: `pnpm build && pnpm type-check && pnpm test && pnpm lint` all green.
6. Independent audit (goal-met): reviewer agent re-runs gates + checks each GAP acceptance test exists and passes.

## Definition of Done
- [x] Phase A gates green (DONE — committed `df4dbb7`).
- [x] GAP-001..007 implemented with passing tests (commit on `feat/goal-03-parity-ai-mcp`).
- [x] GAP-008 `@brandlyframes/ai` generation API implemented (20/20 tests, fakes only).
- [x] GAP-009 MCP AI tools implemented (26/26 tests in package, in-process client).
- [x] All four gates green repo-wide: build 48/48, type-check 71/71, test 95/95 tasks, lint clean.
- [x] Changeset present (`.changeset/goal-03-parity-ai-mcp.md`, minor, lockstep group).
- [x] Independent audit verdict: **MET, confidence 10/10** (reviewer agent, gates + all 9 GAP test files + cleanroom + changeset verified; finding: lockfile commit — resolved).
- [x] **Differential numeric verification vs Remotion 4.0.552** (interpolate exact, Easing endpoint micro-diff documented, spring stable post-GAP-010, random streams intentionally distinct): `dev-notes/reports/remotion-differential-parity.md`.
- [x] GAP-010 fixed: spring overdamped stability (substepping + divergence guards + measureSpring fps validation), 154/154 core-animation tests.

## Anti-drift rules
- Clean-room: no Remotion source text copied into BrandlyFrames (behavior observed, code written fresh).
- Determinism contract: every new module is `frame -> pixels` pure or provider-injected; no Math.random in
  render paths, no wall clock, no network in tests.
- No `any` in public APIs; TSDoc on exports.
- AI providers are injectable adapters — the ai/mcp packages never import a concrete AI SDK.