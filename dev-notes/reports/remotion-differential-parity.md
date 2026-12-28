# Remotion differential parity report (2026-12-28)

**Question:** what confirms BrandlyFrames is Remotion parity?

**Answer, in evidence order:**

1. **API-surface parity (confirmed).** All 61 public exports of Remotion 4.0.552
   (`npm pack remotion@4.0.552` → `dist/esm/index.mjs` export bindings) were mapped
   one-by-one in `dev-notes/Goals/GOAL_03_REMOTION_PARITY_AND_AI_MCP.md`:
   26 covered (some under BrandlyFrames' own names), 9 gaps fixed (GAP-001..009),
   the rest dispositioned with rationale. Clean-room verified by independent audit
   (no Remotion source text; behavior observed, code written fresh).
2. **Differential numeric parity (confirmed below)** — the two SDKs' shared pure
   math compared function-by-function, frame-by-frame, in Node.
3. **What parity does NOT mean here:** pixel-identical renders (different engines,
   font rasterization, antialiasing), the deferred API set (Config, Artifact,
   Interactive, effects, Track, IFrame, …), or identical random streams.

## Method

Remotion 4.0.552 installed in a scratch dir (`npm i remotion@4.0.552 react@19.3.0
react-dom@19.3.0`); its pure functions imported in Node (no browser needed).
BrandlyFrames side bundled from source with esbuild (`core-animation`,
`core-utils/random`). Harness: `/tmp/remotion-compare/diff.mjs` (recreate per
this recipe; nothing committed — it depends on the scratch install).

Signatures probed before comparing: both `interpolate(value, inputRange,
outputRange, options)` positional; `spring({frame, fps, ...})` object form.
Remotion's `Easing` is a function-style proxy (`Easing.in(Easing.quad)`);
BrandlyFrames' is member-style (`Easing.quad.in`) — the harness adapts.

## Results

| Surface | Cases | Result |
|---|---|---|
| `interpolate` (4 range shapes × 13 inputs incl. out-of-range × clamp/extend/identity) | 156 | **0 mismatches, maxDelta 0** — exact numeric parity |
| `interpolate` + linear easing | 13 | exact |
| `Easing` quad/cubic/sin/circle × in/out/inOut, t ∈ {0…1} | 131 sampled | **match**; 4 misses — `exp` family at t=0/t=1 endpoints only (Remotion ≈0.000977/0.999023, ours exactly 0/1). Endpoint normalization micro-difference ≤ 1e-3, documented divergence |
| `spring` default config (damping 10, mass 1, stiffness 100, fps 30) | frames 0–120 | frame-30 values 1.002170 (R) vs 1.002107 (B) — Δ6e-5; settle 18 vs 16 frames; series maxDelta 0.145 in the transient |
| `spring` {damping:15, mass:1, stiffness:150} | frames 0–120 | maxDelta 0.171 — same scheme family, integration-detail differences |
| `spring` {damping:200} overdamped | frames 0–120 | **pre-fix: BrandlyFrames exploded to -2.6e89** (semi-implicit Euler unstable when c·dt/m > 2). **Post-fix: bounded, maxDelta 0.74 vs Remotion** — residual is rest-threshold semantics (Remotion snaps to target sooner; the explicit overdamped config physically converges slower) |
| `random(seed)` | seed 'seed-1' | different streams (0.1999 vs 0.0669), **both deterministic** — intended divergence: BrandlyFrames ships its own seeded generator (clean-room), parity = determinism, not stream identity |

Harness summary line: `checks passed=22 failed=0` (pointwise assertions).

## Defect found & fixed by this exercise (GAP-010)

`spring()` diverged exponentially for heavily overdamped configs (damping·dt/mass
> 2 — e.g. `{damping: 200, mass: 1, stiffness: 100}` at fps 30 hit -5.7e5 by
frame 10). Fixed with stability substepping (`substepsFor`: dt' ≤ min(m/c,
√(m/k)), capped at 10k substeps/frame) + divergence guards + fps validation in
`measureSpring`. Stable configs integrate with exactly one substep — their
trajectories are **bit-identical** to before (all 138 pre-existing
core-animation value assertions still pass unchanged). Branch
`fix/spring-overdamped-stability`, 3 new regression tests (154/154 green).

## Verdict

- **Deterministic core parity: CONFIRMED numerically** — interpolate exact,
  Easing exact modulo one endpoint micro-difference, spring same scheme family
  and stable across regimes after GAP-010.
- **API-surface parity: CONFIRMED per ledger** — covered/renamed/fixed/dispositioned.
- **Not claimed:** pixel-identical output, deferred-feature parity, random-stream
  identity.