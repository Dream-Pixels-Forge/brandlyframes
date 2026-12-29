# Spec: BF-528 — Generative art / `<Edition>` (deterministic per-edition seed)

**Status:** drafted (not implemented)
**ID:** BF-528
**Theme:** Generative art / long-form editions
**Package:** `@brandlyframes/brandlyframes` (`packages/core`)
**Version target:** v2.x (post-1.0, per GOAL_00 §11 — BF-528 is unchecked)

---

## 1. Problem

Users want to render generative art as a **finite numbered edition** (e.g. edition 1 of 100), where each edition is a *different but fully deterministic* variation of the same composition. Today every frame is a pure function of `frame -> pixels`, but there is no stable per-edition seed that:

- differs between edition numbers,
- is constant across all frames of one edition,
- can be fed into existing deterministic fx (`applyFilmStock`, `applyBokeh`, `applyLensCharacterLut`, `ParticleSystem`, …) which already accept a `seed` option.

Without it, "edition N of M" is not expressible — two renders of the same composition are byte-identical, and there is no knob to make edition 3 differ from edition 7.

---

## 2. Goal

A small, pure, deterministic API:

```tsx
<Edition number={3} total={100} seed={42}>
  {/* children render with a stable per-edition seed */}
  <FilmGrain stock="kodak-5219" seed={useEdition().seed} />
</Edition>
```

- `editionSeed({ number, total, seed? })` → a pure number seed, a pure function of its args.
- `<Edition>` validates `1 <= number <= total`, provides the resolved seed via React context.
- `useEdition()` reads the current edition (or `null` outside one).
- Same `(number, total, seed)` → same seed, every frame, every render (determinism contract).
- Different `number` → different seed (well-distributed, no trivial collisions for small editions).

No `Math.random`, no wall clock, no GPU. This is `edition -> seed`, pure.

---

## 3. Public API

### `packages/core/src/edition.ts` — pure function + types

```ts
/** Resolved edition context. */
export interface EditionContext {
  readonly number: number;   // 1-based edition number
  readonly total: number;    // total editions
  readonly seed: number;     // deterministic per-edition seed (integer)
}

/** Options for editionSeed. */
export interface EditionSeedOptions {
  readonly number: number;   // 1-based
  readonly total: number;    // >= number
  readonly seed?: number;    // optional base seed mixed in; default 0
}

/**
 * Pure deterministic per-edition seed.
 * Same args -> same seed. Different `number` -> different seed (well distributed).
 * Throws if number < 1 or number > total.
 */
export const editionSeed = (options: EditionSeedOptions): number => { ... };
```

### `packages/core/src/edition.tsx` — React component + hook

```tsx
export interface EditionProps {
  readonly number: number;
  readonly total: number;
  readonly seed?: number;
  readonly children: React.ReactNode;
}

/** Provide a deterministic per-edition seed to descendants. */
export const Edition: FC<EditionProps> = ({ number, total, seed, children }) => { ... };

/** Read the current edition; null when not inside an <Edition>. */
export const useEdition = (): EditionContext | null => { ... };
```

### `packages/core/src/index.ts` — re-export

```ts
export { Edition, useEdition, type EditionProps, type EditionContext } from './edition.js';
export { editionSeed, type EditionSeedOptions } from './edition.js';
```

---

## 4. Determinism contract (the testable part)

| Property | Assertion |
|---|---|
| **Pure** | `editionSeed({number, total, seed})` depends only on its args; no `Math.random`, `Date`, `performance.now`. |
| **Stable across frames** | For fixed `(number, total, seed)`, calling `editionSeed` for frames 0..N returns the same seed every time. |
| **Injective-ish over numbers** | `editionSeed({number:1,total:100}) !== editionSeed({number:2,total:100})` (and generally distinct for `1..total`). |
| **Seed mixing** | `editionSeed({number,total,seed:A}) !== editionSeed({number,total,seed:B})` for `A !== B`. |
| **Default seed** | `editionSeed({number,total}) === editionSeed({number,total,seed:0})`. |
| **Validation** | `number < 1` or `number > total` throws a clear error. |
| **Context** | `<Edition number={n} total={m}>` → `useEdition()` returns `{number:n, total:m, seed: editionSeed({number:n,total:m,seed})}`. |
| **Context absent** | `useEdition()` outside `<Edition>` returns `null`. |

Byte-identical render test: render the same composition twice for the same edition → identical pixel bytes; render edition 1 vs edition 2 → different (because a child fx uses the edition seed).

---

## 5. Algorithm (editionSeed)

Keep it simple and deterministic — reuse the project's existing hash scheme (same as `film.ts`/`lens.ts`):

```ts
const hash = (n: number): number => {
  n = (n ^ 61) ^ (n >>> 16);
  n = n + (n << 3);
  n = n ^ (n >>> 4);
  n = n * 0x27d4eb2d;
  n = n ^ (n >>> 15);
  return (n >>> 0) / 0xFFFFFFFF; // [0,1)
};

export const editionSeed = ({ number, total, seed = 0 }) => {
  // validate
  if (!Number.isInteger(number) || number < 1) throw new Error('...');
  if (!Number.isInteger(total) || total < 1) throw new Error('...');
  if (number > total) throw new Error('...');
  // mix number + total + seed into a 32-bit integer seed
  const h = hash(number * 374761393 ^ total * 668265263 ^ (seed >>> 0) * 1442695041);
  return Math.floor(h * 0xFFFFFFFF); // integer seed [0, 2^32)
};
```

Rationale: mirrors `valueNoise2D`/`hash` already used across fx, so it reads as one codebase. Returns an integer so it can be passed straight into fx `seed` options.

---

## 6. Files to touch

| File | Action |
|---|---|
| `packages/core/src/edition.ts` | **create** — `editionSeed`, `EditionContext`, `EditionSeedOptions` |
| `packages/core/src/edition.tsx` | **create** — `<Edition>` component, `useEdition` hook, React context |
| `packages/core/src/index.ts` | **edit** — re-export the new public API |
| `packages/core/test/edition.test.ts` | **create** — vitest: determinism, validation, distinctness, context |
| `packages/core/package.json` | no change (react already a peer dep) |

No changeset needed at spec time; one will be added when the feature is merged for release (per §7c tracking rule: "changeset added" before checking the box).

---

## 7. Tests required (`packages/core/test/edition.test.ts`)

1. `editionSeed` is deterministic: same args → same result (10 calls).
2. `editionSeed` is stable across "frames": same args, called 30 times → identical.
3. Different edition numbers → different seeds (`1..5` vs `total 10`, pairwise distinct).
4. Different `seed` → different output.
5. Default `seed` == explicit `seed: 0`.
6. Validation: `number < 1` throws; `number > total` throws; `total < 1` throws; non-integer throws.
7. `useEdition()` returns `null` outside `<Edition>`.
8. `<Edition number={3} total={100}>` → `useEdition()` = `{number:3, total:100, seed: editionSeed({number:3,total:100})}`.
9. Nested `<Edition>`: inner shadows outer (context overrides).
10. Integration: a component reading `useEdition().seed` and feeding it to `applyFilmStock` renders byte-identical across two renders of the same edition, and differs between edition 1 and edition 2.

---

## 8. Definition of done (BF-528)

- [ ] Source: `edition.ts`, `edition.tsx`, re-export in `index.ts`
- [ ] Type-check clean (`pnpm type-check` in `packages/core`)
- [ ] Tests: all #7 pass, including byte-identical determinism
- [ ] Lint clean (`eslint --max-warnings 0`)
- [ ] Changeset added describing the new `<Edition>` / `useEdition` / `editionSeed` API
- [ ] GOAL_00 §11 BF-528 ticked
- [ ] (Optional demo) a tiny demo composition rendering an edition with film grain

---

## 9. Open questions (resolve before code)

1. **Package placement:** `packages/core` vs a new `packages/edition` package? Recommendation: `packages/core` — it's one component + hook, matches `Camera`-level composition components, avoids new-package boilerplate.
2. **Seed range:** return a 32-bit integer (fine for fx `seed` options which are `number`). Confirmed: fx `seed` params are plain `number`, hashed internally.
3. **`total` used in hash:** including `total` means edition 3 of 10 differs from edition 3 of 100 — desirable (edition identity depends on the set size).

---

*Next step once this spec is approved: implement `edition.ts` → `edition.tsx` → `index.ts` re-export → `edition.test.ts` (TDD: write tests first, watch them fail, then make them pass), then lint + type-check + changeset.*
