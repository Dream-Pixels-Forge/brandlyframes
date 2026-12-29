# Spec: BF-527 — Generative frame synthesis

**Status:** drafted
**ID:** BF-527
**Theme:** Generative art / long-form editions (next to BF-528)
**Package:** `@brandlyframes/ai` (`packages/ai`)
**Version target:** v2.x (post-1.0, per GOAL_00 §11 — BF-527 is unchecked)

---

## 1. Problem

Users want AI-generated video where characters stay consistent across frames and the style is locked to a latent seed, with smooth frame blending between generations. Today `<VisualPrompt>` (BF-526) generates independent frames keyed to `(prompt, seed, frame)`, but there is no:
- character identity lock across frames (same character seed across the whole video),
- style-locked latent space (one latent seed drives style across all frames),
- frame blending between consecutive AI generations (morph from frame N's generation to frame N+1's).

Without these, AI video drifts: characters change faces, styles flicker, and cuts feel jarring.

---

## 2. Goal

A deterministic, provider-driven AI video synthesis API:

```tsx
<AIAnimation
  prompt="neon cathedral"
  characterLock="eldrin-mage"   // named character; same face/outfit across frames
  styleLock={7}                 // one latent seed drives the whole video
  blendBetweenFrames={true}     // crossfade between consecutive generations
/>
```

Pure functions (React-free):
- `styleLockSeed(prompt, styleSeed)` → a single latent seed for the whole video (deterministic, style-locked).
- `characterSeed(characterLock, frame)` → a per-frame seed that stays consistent for a named character (same character → same base seed, mixed by frame).
- `blendFrames(frameA, frameB, t)` → crossfade two generated frames at `t in [0,1]` (pure pixel math, deterministic).

React component:
- `<AIAnimation>` reads `useCurrentFrame()`, computes `(styleLock, characterLock, frame)` → cached generation key, renders the generated image (or placeholder while generating), blending between adjacent frame generations when `blendBetweenFrames`.

All pure where testable: no `Math.random`, no wall clock. Generation itself goes through the injectable AI provider registry (BF-220); caching (BF-221) makes re-renders zero provider calls.

---

## 3. Public API

Add to `packages/ai/src/ai.ts`:

```ts
/** One latent seed driving style across every frame of a video. */
export const styleLockSeed = (prompt: string, styleSeed: number): number => { ... };

/** Per-frame seed consistent for a named character (same character → stable base, mixed by frame). */
export const characterSeed = (characterLock: string, frame: number): number => { ... };

/** Crossfade two same-sized RGBA frames at t in [0,1]; deterministic pixel math. */
export const blendFrames = (
  a: FramePixels, b: FramePixels, width, height, t: number,
): FramePixels => { ... };
```

Add to `packages/ai/src/ai-components.tsx`:

```tsx
export interface AIAnimationProps {
  readonly prompt: string;
  readonly characterLock?: string;
  readonly styleSeed?: number;
  readonly blendBetweenFrames?: boolean;
  readonly provider?: string;
  readonly children?: React.ReactNode;
}

export const AIAnimation: FC<AIAnimationProps> = ({ ... }) => { ... };
```

Add to `packages/ai/src/index.ts` re-exports.

---

## 4. Determinism contract

| Property | Assertion |
|---|---|
| **Pure style lock** | `styleLockSeed(prompt, styleSeed)` same args → same seed; no random/wall clock. |
| **Character consistency** | `characterLock="X"` + same frame → same seed; different character → different seed. |
| **Blend determinism** | `blendFrames(a, b, w, h, t)` same inputs → byte-identical output. |
| **Blend bounds** | `t=0` → frame A; `t=1` → frame B; `t=0.5` → midpoint average. |
| **Frame-locked output** | `<AIAnimation>` same `(prompt, characterLock, styleSeed, frame)` → same image. |
| **Cache hit = zero provider calls** | Re-render same key → no provider call. |

---

## 5. Files to touch

| File | Action |
|---|---|
| `packages/ai/src/ai.ts` | **edit** — add `styleLockSeed`, `characterSeed`, `blendFrames` |
| `packages/ai/src/ai-components.tsx` | **edit** — add `<AIAnimation>` + `AIAnimationProps` |
| `packages/ai/src/index.ts` | **edit** — re-export new API |
| `packages/ai/test/generative-frame-synthesis.test.ts` | **create** — vitest: style lock, character seed, blend determinism/bounds |
| `packages/ai/test/ai-animation.test.tsx` | **create** — vitest: `<AIAnimation>` render, cache hit, frame advance |

No changeset at spec time; one added at merge (`@brandlyframes/ai`: minor).

---

## 6. Tests required

`styleLockSeed` / `characterSeed` / `blendFrames`:
1. Deterministic: same args → same result (10 calls).
2. Different prompt → different style lock seed.
3. Different styleSeed → different style lock seed.
4. Same characterLock + same frame → same character seed (consistency).
5. Different characterLock → different character seed.
6. `blendFrames(t=0)` == frame A; `t=1` == frame B; `t=0.5` == average.
7. `blendFrames` deterministic, non-mutating.

`<AIAnimation>`:
8. Renders placeholder when no provider registered.
9. Cache miss → provider called once with `(prompt, styleLockSeed, characterSeed(frame))`.
10. Cache hit → provider not called again; same image returned.
11. Different frame → different generation key (animation advances).
12. `blendBetweenFrames` blends adjacent frame generations (t derived from frame phase).

---

## 7. Definition of done (BF-527)

- [ ] Source: `styleLockSeed`, `characterSeed`, `blendFrames`, `<AIAnimation>`, re-exports
- [ ] Type-check clean (`pnpm type-check` in `packages/ai`)
- [ ] Tests: all #12 pass
- [ ] Lint clean
- [ ] Changeset added (`@brandlyframes/ai`: minor)
- [ ] GOAL_00 §11 BF-527 ticked

---

## 8. Open questions

1. **FramePixels source:** `blendFrames` operates on `FramePixels` (from `@brandlyframes/fx` or core-utils). Confirm import path avoids a circular dep (ai → fx → ai).
2. **Provider options:** `generateImage(prompt, { seed, model })` — `styleLockSeed` and `characterSeed` are combined into one `seed` passed to the provider. Confirm combination rule (XOR or hash mix).
3. **Blend frame phase:** for `blendBetweenFrames`, the crossfade `t` is derived from sub-frame time; since BrandlyFrames is frame-clocked, define `t` as a function of frame + a per-animation phase (deterministic).

*Next step: implement `styleLockSeed` → `characterSeed` → `blendFrames` → `<AIAnimation>` → tests (TDD).*
