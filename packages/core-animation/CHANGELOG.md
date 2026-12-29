# @brandlyframes/core-animation

## 1.4.0

### Minor Changes

- 634ac84: GOAL_03 — Remotion parity gap wave + AI/MCP feature for content creators.

  **Restored entry point & timeline engine:** the monorepo split had deleted `packages/core` instead of keeping it as the re-export shim — the user-facing `brandlyframes` package and the `<Sequence>`/`<Series>`/`<Loop>`/`<Freeze>`/`<AbsoluteFill>`/`<HtmlInCanvas>` components were gone. Both are restored (components live in `@brandlyframes/core-runtime`, the shim re-exports the full pre-split contract from the `core-*` packages; plain `tsc` emit so registry state stays single-instance).

  **Remotion 4.0.552 parity (GAP-001..007):** `Solid`, `Still`, `MediaPlaybackError`, HtmlInCanvas support helpers (`isHtmlInCanvasSupported`, `HTML_IN_CANVAS_UNSUPPORTED_MESSAGE`, `getHtmlInCanvasUnsupportedMessage`), `measureSpring` (pure spring-convergence frames), `assertValidInterpolateEasingOption`, and environment detection (`getBrandlyFramesEnvironment()` + `useBrandlyFramesEnvironment()` → `'server' | 'render' | 'browser'`). Full gap ledger with dispositions in `dev-notes/Goals/GOAL_03_REMOTION_PARITY_AND_AI_MCP.md`.

  **AI generation API (`@brandlyframes/ai`, GAP-008):** the BF-220 stubs are now real — `generateImage`/`generateVideo` over the injectable provider registry with prompt+seed+model caching (BF-221) and `AIAsset` provenance; `autoCaptions`/`translateText`/`dubAudio` via optional provider capabilities with clear capability errors; `listAIProviders`. Zero network: every call goes through a registered adapter.

  **MCP AI tools (`@brandlyframes/mcp`, GAP-009):** six new agent tools — `ai_list_providers`, `ai_generate_image`, `ai_generate_video`, `ai_auto_captions`, `ai_translate_text`, `ai_dub_audio` — so coding agents can drive AI generation for content creators straight from the MCP session. Injectable `McpAIDeps`; defaults wire to the real registry. Tool surface 7 → 13.

  **Build health:** fixed dist/exports layout drift (`rootDir`), docs-site `noEmit` + `@/` alias, design tokens copy, studio phantom dep, camera devDeps, stale three mock, fx lint. Gates: build 48/48, type-check 71/71, test 95/95 tasks, lint clean.

### Patch Changes

- dec52c8: The SDK is now consumable from plain Node, not just bundlers — and a CI guard keeps it that way.

  Three packaging defects found by smoke-testing every built entry under bare Node (vitest resolves leniently and had masked all of them):

  1. **Extensionless relative imports in dist ESM** — 353 specifiers across 123 source files emitted `from './x'`, which plain Node ESM rejects (`ERR_MODULE_NOT_FOUND`). Codemodded to `./x.js` / `./dir/index.js` (tsc bundler resolution, vitest and esbuild all accept the forms). 20 of 31 packages were unimportable before; all 31 are now.
  2. **15 packages pointed their `import` condition at `./dist/index.mjs`** — a file no build emits (template dual-package hangover). Repointed to the emitted `.js`.
  3. **22 packages lacked `"type": "module"`** — Node re-parsed every ESM `.js` as CJS first (MODULE_TYPELESS_PACKAGE_JSON warnings, e.g. from the `brandlyframes-mcp` binary).

  Production impact: the `brandlyframes-mcp` stdio binary and any Node-side consumer (MCP hosts, render scripts, Node CLIs) now import cleanly with zero warnings; `brandlyframes` shim, `core-*`, `renderer`, `player`, `studio` included.

  Guard: `scripts/check-exports.mjs` (re-landed from the old #111 branch, rewritten review) resolves every `exports`/`main`/`types`/`bin` target, verifies existence, and **imports each JS entry in a child process under plain Node** — wired as `pnpm check:exports` and a CI step after Build. It catches this whole defect class permanently: 144 entries verified.

- 292ef67: Spring numerical-stability fix (GAP-010), found by differential verification against Remotion 4.0.552 (`dev-notes/reports/remotion-differential-parity.md`).

  The semi-implicit Euler integrator exploded exponentially for heavily overdamped configs — the velocity update factor `(1 - damping·dt/mass)` flips sign and amplifies whenever `damping·dt/mass > 2` (e.g. `{damping: 200, mass: 1, stiffness: 100}` at 30fps reached -5.7e5 by frame 10 and -2.6e89 by frame 120, while Remotion stays bounded).

  - Each frame step is now substepped with `dt' ≤ min(mass/damping, √(mass/stiffness))` (both stability bounds halved for margin), capped at 10k substeps/frame.
  - **Stable configs keep exactly one substep — their trajectories are bit-identical to before** (all pre-existing value assertions pass unchanged).
  - Divergence guards fail fast with a clear error instead of grinding silent garbage: `spring()` throws on `|position| > 1e12`; the duration-derivation measurement bails immediately and keeps its "never settles" error.
  - `measureSpring()` now validates `fps` like `spring()` does (previously `fps: 0` produced an infinite dt and a ~15s grind).

  3 new regression tests (overdamped boundedness, extreme-config grid across fps 1/30/240, determinism); 154/154 core-animation tests green.
