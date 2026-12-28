---
"@brandlyframes/core-animation": patch
---

Spring numerical-stability fix (GAP-010), found by differential verification against Remotion 4.0.552 (`dev-notes/reports/remotion-differential-parity.md`).

The semi-implicit Euler integrator exploded exponentially for heavily overdamped configs — the velocity update factor `(1 - damping·dt/mass)` flips sign and amplifies whenever `damping·dt/mass > 2` (e.g. `{damping: 200, mass: 1, stiffness: 100}` at 30fps reached -5.7e5 by frame 10 and -2.6e89 by frame 120, while Remotion stays bounded).

- Each frame step is now substepped with `dt' ≤ min(mass/damping, √(mass/stiffness))` (both stability bounds halved for margin), capped at 10k substeps/frame.
- **Stable configs keep exactly one substep — their trajectories are bit-identical to before** (all pre-existing value assertions pass unchanged).
- Divergence guards fail fast with a clear error instead of grinding silent garbage: `spring()` throws on `|position| > 1e12`; the duration-derivation measurement bails immediately and keeps its "never settles" error.
- `measureSpring()` now validates `fps` like `spring()` does (previously `fps: 0` produced an infinite dt and a ~15s grind).

3 new regression tests (overdamped boundedness, extreme-config grid across fps 1/30/240, determinism); 154/154 core-animation tests green.
