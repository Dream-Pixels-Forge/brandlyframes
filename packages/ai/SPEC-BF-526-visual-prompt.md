# Spec: BF-526 — Text-to-visual prompts (`<VisualPrompt>`)

**Status:** drafted
**ID:** BF-526
**Theme:** Text-to-visual / generative art
**Package:** `@brandlyframes/ai` (`packages/ai`)
**Version target:** v2.x (post-1.0, per GOAL_00 §11 — BF-526 is unchecked)

---

## 1. Problem

Users want to render AI-generated visual frames deterministically locked to `(prompt, seed, frame)` inside a BrandlyFrames composition. Today `@brandlyframes/ai` has provider/cache plumbing (`ai-cache.ts`, `ai-provider.ts`, `ai.ts`, `ai-components.tsx`) but no `<VisualPrompt>` component that locks generated frames to `(prompt, seed, frame)` and caches them so re-renders make zero provider calls.

---

## 2. Goal

A React component `<VisualPrompt prompt={string} seed={number} />` that:

- Reads the current frame from `useCurrentFrame()` (frame-driven, deterministic).
- Computes a cache key = hash(prompt + seed + frame).
- On render: returns cached image data if present; otherwise calls an injectable AI provider to generate the visual, caches it, returns it.
- Output is deterministic: same `(prompt, seed, frame)` → same image bytes, every render.
- Falls back gracefully (placeholder / last good frame) when the provider is unavailable.

No `Math.random`, no wall clock. Generation is keyed on frame, so each frame is stable across preview/render.

---

## 3. Public API

Add to `packages/ai/src/ai-components.tsx`:

```tsx
export interface VisualPromptProps {
  /** Text prompt describing the visual. */
  readonly prompt: string;
  /** Seed mixed into the generation (different seed → different visual). */
  readonly seed: number;
  /** Optional size override. Default depends on provider. */
  readonly size?: string;
  /** Children / fallback rendered while generating or as placeholder. */
  readonly children?: React.ReactNode;
}

/**
 * Renders a deterministic AI-generated visual locked to (prompt, seed, frame).
 * Same inputs → same image, every frame, every render.
 */
export const VisualPrompt: FC<VisualPromptProps> = ({ prompt, seed, size, children }) => { ... };
```

Add a pure cache-key helper to `packages/ai/src/ai-cache.ts`:

```ts
/** Cache key for a visual-prompt frame: hash(prompt + seed + frame). */
export const visualPromptCacheKey = (prompt: string, seed: number, frame: number): string => { ... };
```

The ai package already has `getCached`/`setCached` and an injectable provider adapter registry (per GOAL_00 BF-220/221). `<VisualPrompt>` reuses those.

---

## 4. Determinism contract

| Property | Assertion |
|---|---|
| **Frame-locked** | Output is a pure function of `(prompt, seed, frame)`. |
| **Deterministic** | Same `(prompt, seed, frame)` → same image bytes, every render/preview. |
| **Cache hit = zero provider calls** | Re-rendering same `(prompt, seed, frame)` makes no provider call. |
| **Seed sensitivity** | Different `seed` → different cache key → different visual. |
| **Frame sensitivity** | Different `frame` → different cache key → different visual (animation). |
| **No wall clock** | No `Date.now`/`performance.now` in the key or generation path. |

---

## 5. Files to touch

| File | Action |
|---|---|
| `packages/ai/src/ai-cache.ts` | **edit** — add `visualPromptCacheKey` |
| `packages/ai/src/ai-components.tsx` | **edit** — add `<VisualPrompt>` component |
| `packages/ai/src/index.ts` | **edit** — re-export `VisualPrompt`, `VisualPromptProps` |
| `packages/ai/test/visual-prompt.test.tsx` | **create** — vitest: cache key determinism, component render, cache-hit zero calls |
| `packages/ai/package.json` | no change (react already a peer dep) |

Changeset at merge (`@brandlyframes/ai`: minor).

---

## 6. Tests required

1. `visualPromptCacheKey` is deterministic: same args → same key (10 calls).
2. Different prompt → different key; different seed → different key; different frame → different key.
3. `<VisualPrompt>` renders children/placeholder when no provider configured.
4. With a fake provider: first render calls provider once with `(prompt, seed, frame)`; second render with same args calls provider zero times (cache hit).
5. Same `(prompt, seed, frame)` across two component instances → same returned image (byte-identical).
6. Different frame → different image (animation advances).

---

## 7. Definition of done (BF-526)

- [ ] Source: `visualPromptCacheKey`, `<VisualPrompt>`, re-export
- [ ] Type-check clean (`pnpm type-check` in `packages/ai`)
- [ ] Tests: all #6 pass
- [ ] Lint clean
- [ ] Changeset added (`@brandlyframes/ai`: minor)
- [ ] GOAL_00 §11 BF-526 ticked

---

## 8. Open questions

1. **Provider abstraction:** `<VisualPrompt>` calls the registered provider adapter; if none registered, renders `children` placeholder. Confirm the ai package's `getProvider`/`setProvider` API shape exists.
2. **Image output shape:** provider returns `{ url, dataUrl, blob }`; component exposes via a render prop or returns an `<img>`/`data-uri`. Decide output contract (placeholder-safe).
3. **Size default:** tie to composition video config (width/height) or provider default.

*Next step: implement `visualPromptCacheKey` → `<VisualPrompt>` → index re-export → tests (TDD).*
