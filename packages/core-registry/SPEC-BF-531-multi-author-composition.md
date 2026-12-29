# Spec: BF-531 — Multi-author composition

**Status:** drafted
**ID:** BF-531
**Theme:** Developer tooling & collaborative (next gen)
**Package:** `@brandlyframes/core-registry` (`packages/core-registry`)
**Version target:** v2.x (post-1.0, per GOAL_00 §11 — BF-531 is unchecked)

---

## 1. Problem

Users want simultaneous editing of different layers in a composition, with frame-level merge conflicts detected and reported. Today `@brandlyframes/core-registry` registers whole compositions (`registerComposition`) with no layer ownership, no per-author edits, and no conflict detection — two authors editing different layers of the same composition silently overwrite each other.

---

## 2. Goal

A layer-aware composition editing model:

- Each composition has named **layers** (e.g. `bg`, `fg`, `text`, `audio`).
- Each layer has an **owner** (author id) and **version**.
- Authors check out / check in edits to specific layers they own.
- `mergeEdits(baseEdits, authorEdits)` detects **frame-level conflicts**: two authors changed the same layer at overlapping frames → conflict reported with the conflicting frame range.
- Non-overlapping edits to different layers merge cleanly.
- `checkOut(layerId, authorId)` / `checkIn(layerId, authorId, edit)` manage ownership; a layer checked out by author A cannot be checked out by author B until released.

Pure where testable: layer model, ownership, conflict detection, and merge are plain TypeScript; React only for UI (out of scope for this spec — Studio integration is BF-532).

---

## 3. Public API

Add to `packages/core-registry/src/registry/composition-registry.ts` (or a new `layer-registry.ts`):

```ts
export interface LayerEdit {
  readonly layerId: string;
  readonly authorId: string;
  readonly startFrame: number;
  readonly endFrame: number;   // exclusive
  readonly props: Record<string, unknown>;
  readonly version: number;
}

export interface CompositionLayers {
  readonly compositionId: string;
  readonly layers: readonly LayerRef[];   // { id, owner, version }
  readonly edits: readonly LayerEdit[];   // all checked-in edits
}

export interface Conflict {
  readonly layerId: string;
  readonly frameStart: number;
  readonly frameEnd: number;
  readonly authorA: string;
  readonly authorB: string;
}

export const checkOut = (compositionId, layerId, authorId): void => { ... };
export const checkIn = (compositionId, layerId, authorId, edit): LayerEdit => { ... };
export const release = (compositionId, layerId, authorId): void => { ... };
export const mergeEdits = (baseEdits, authorEdits): { merged: LayerEdit[]; conflicts: Conflict[] } => { ... };
export const getLayers = (compositionId): CompositionLayers => { ... };
```

Re-export from `packages/core-registry/src/registry/index.ts` and `packages/core-registry/src/index.ts`.

---

## 4. Determinism contract

| Property | Assertion |
|---|---|
| **Pure merge** | `mergeEdits` depends only on its inputs; returns `{merged, conflicts}` without mutating inputs. |
| **Conflict detection** | Two edits to the same layer with overlapping frame ranges → one `Conflict` per overlapping pair. |
| **No conflict** | Edits to different layers, or same layer with disjoint frames → empty `conflicts`. |
| **Ownership** | `checkIn` on a layer checked out by a different author throws. |
| **Version bump** | Each `checkIn` increments the layer's version. |

---

## 5. Files to touch

| File | Action |
|---|---|
| `packages/core-registry/src/registry/layer-registry.ts` | **create** — `LayerEdit`, `CompositionLayers`, `Conflict`, `checkOut`/`checkIn`/`release`/`mergeEdits`/`getLayers` |
| `packages/core-registry/src/registry/index.ts` | **edit** — re-export new layer API |
| `packages/core-registry/src/index.ts` | **edit** — re-export (if not already barreling registry) |
| `packages/core-registry/test/layer-registry.test.ts` | **create** — vitest: checkout/checkin/release, conflict detection, merge, versioning |

No changeset at spec time; one added at merge (`@brandlyframes/core-registry`: minor).

---

## 6. Tests required

Ownership:
1. `checkOut(layer, authorA)` succeeds; `checkOut(layer, authorB)` throws (already checked out).
2. `release(layer, authorA)` frees it; `checkOut(layer, authorB)` then succeeds.
3. `checkIn(layer, authorB, edit)` while authorA owns → throws.

Conflict detection:
4. Two edits, same layer, overlapping frames → `conflicts` non-empty with correct frame range + authors.
5. Two edits, same layer, disjoint frames → `conflicts` empty.
6. Two edits, different layers → `conflicts` empty.
7. `merged` contains all non-conflicting edits.

Versioning:
8. Each `checkIn` increments layer version; `getLayers` reflects it.
9. `mergeEdits` does not mutate `baseEdits` or `authorEdits` (immutable).

---

## 7. Definition of done (BF-531)

- [ ] Source: layer model, checkout/checkin/release, mergeEdits, conflicts, re-exports
- [ ] Type-check clean (`pnpm type-check` in `packages/core-registry`)
- [ ] Tests: all #9 pass
- [ ] Lint clean
- [ ] Changeset added (`@brandlyframes/core-registry`: minor)
- [ ] GOAL_00 §11 BF-531 ticked

---

## 8. Open questions

1. **Composition integration:** should layer edits live in `@brandlyframes/core-registry` (registry) or a new `@brandlyframes/collab` package? Spec: core-registry, since it already owns compositions; a separate package is a follow-up if scope grows.
2. **Edit granularity:** frame-range `[startFrame, endFrame)` vs per-frame edits. Spec: frame-range (coarser, simpler to implement and reason about).
3. **Conflict resolution strategy:** spec only *detects* conflicts (returns them); auto-resolve / last-wins / manual UI is BF-532's job.

*Next step: implement layer model → checkout/checkin → mergeEdits → tests (TDD).*
