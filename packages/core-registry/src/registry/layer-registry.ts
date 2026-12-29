/**
 * Layer registry (BF-531): per-layer ownership, checked-in edits, and
 * frame-level merge conflict detection for multi-author compositions.
 *
 * Pure and deterministic: `mergeEdits` depends only on its inputs, nothing
 * uses `Math.random` or a wall clock, and no input is ever mutated. The
 * checkout state lives in a module-level map (composition → layers) so that
 * `checkOut`/`checkIn`/`release`/`getLayers` operate on one shared registry
 * per composition — mirroring `composition-registry.ts`.
 *
 * Layers are created lazily on first `checkOut`, version 0, ownerless.
 */

export interface LayerRef {
  /** Layer id (e.g. `"bg"`, `"fg"`, `"text"`, `"audio"`). */
  readonly id: string;
  /** Current owner (author id), or `undefined` when the layer is free. */
  readonly owner: string | undefined;
  /** Layer version, bumped on every `checkIn`. */
  readonly version: number;
}

/** An author's checked-in edit to one layer over a half-open frame range. */
export interface LayerEdit {
  readonly layerId: string;
  readonly authorId: string;
  readonly startFrame: number;
  /** Exclusive end frame. `[startFrame, endFrame)` */
  readonly endFrame: number;
  readonly props: Record<string, unknown>;
  readonly version: number;
}

export interface CompositionLayers {
  readonly compositionId: string;
  readonly layers: readonly LayerRef[];
  readonly edits: readonly LayerEdit[];
}

/** One overlapping pair of edits to the same layer. */
export interface Conflict {
  readonly layerId: string;
  readonly frameStart: number;
  readonly frameEnd: number;
  readonly authorA: string;
  readonly authorB: string;
}

interface LayerState {
  owner: string | undefined;
  version: number;
}

interface CompositionState {
  readonly layers: Map<string, LayerState>;
  readonly edits: LayerEdit[];
}

const compositions = new Map<string, CompositionState>();

function stateFor(compositionId: string): CompositionState {
  let state = compositions.get(compositionId);
  if (!state) {
    state = { layers: new Map(), edits: [] };
    compositions.set(compositionId, state);
  }
  return state;
}

/**
 * Checks `layerId` out to `authorId` within `compositionId`.
 * Throws if another author already owns it; idempotent for the current owner.
 * Creates the layer (version 0, ownerless) on first use.
 */
export function checkOut(
  compositionId: string,
  layerId: string,
  authorId: string,
): void {
  const state = stateFor(compositionId);
  let layer = state.layers.get(layerId);
  if (!layer) {
    layer = { owner: undefined, version: 0 };
    state.layers.set(layerId, layer);
  }
  if (layer.owner === authorId) {
    return;
  }
  if (layer.owner !== undefined) {
    throw new Error(
      `Layer "${layerId}" of composition "${compositionId}" is already checked out by "${layer.owner}".`,
    );
  }
  layer.owner = authorId;
}

/**
 * Checks `edit` in for `layerId` by `authorId`.
 * Throws unless `authorId` is the current owner of the layer.
 * Bumps the layer version and assigns it to the returned `LayerEdit`
 * (the client-supplied `version` is overridden). Ownership is retained.
 */
export function checkIn(
  compositionId: string,
  layerId: string,
  authorId: string,
  edit: LayerEdit,
): LayerEdit {
  const state = stateFor(compositionId);
  const layer = state.layers.get(layerId);
  if (!layer || layer.owner !== authorId) {
    throw new Error(
      `Layer "${layerId}" of composition "${compositionId}" is not checked out by "${authorId}".`,
    );
  }
  const version = layer.version + 1;
  layer.version = version;
  const checkedIn: LayerEdit = { ...edit, version };
  state.edits.push(checkedIn);
  return checkedIn;
}

/**
 * Releases `layerId` so other authors can check it out.
 * Throws unless `authorId` is the current owner.
 */
export function release(compositionId: string, layerId: string, authorId: string): void {
  const state = compositions.get(compositionId);
  const layer = state?.layers.get(layerId);
  if (!layer || layer.owner !== authorId) {
    throw new Error(
      `Layer "${layerId}" of composition "${compositionId}" is not checked out by "${authorId}".`,
    );
  }
  layer.owner = undefined;
}

/**
 * Merges `baseEdits` with `authorEdits` purely: returns every non-conflicting
 * edit plus one `Conflict` per overlapping pair of edits to the same layer.
 * Two edits overlap when they share a layer and their half-open frame
 * ranges intersect (`start < end` of the other). Does not mutate its inputs.
 */
export function mergeEdits(
  baseEdits: readonly LayerEdit[],
  authorEdits: readonly LayerEdit[],
): { readonly merged: LayerEdit[]; readonly conflicts: Conflict[] } {
  const conflicts: Conflict[] = [];
  const conflictingBase = new Set<number>();
  const conflictingAuthor = new Set<number>();

  baseEdits.forEach((base, baseIndex) => {
    authorEdits.forEach((author, authorIndex) => {
      if (base.layerId !== author.layerId) {
        return;
      }
      const frameStart = Math.max(base.startFrame, author.startFrame);
      const frameEnd = Math.min(base.endFrame, author.endFrame);
      if (frameStart < frameEnd) {
        conflicts.push({
          layerId: base.layerId,
          frameStart,
          frameEnd,
          authorA: base.authorId,
          authorB: author.authorId,
        });
        conflictingBase.add(baseIndex);
        conflictingAuthor.add(authorIndex);
      }
    });
  });

  const merged: LayerEdit[] = [];
  baseEdits.forEach((edit, index) => {
    if (!conflictingBase.has(index)) {
      merged.push(edit);
    }
  });
  authorEdits.forEach((edit, index) => {
    if (!conflictingAuthor.has(index)) {
      merged.push(edit);
    }
  });

  return { merged, conflicts };
}

/**
 * Returns the layers and all checked-in edits of `compositionId`.
 * Unknown compositions return empty layers and edits.
 */
export function getLayers(compositionId: string): CompositionLayers {
  const state = compositions.get(compositionId);
  if (!state) {
    return { compositionId, layers: [], edits: [] };
  }
  return {
    compositionId,
    layers: [...state.layers.entries()].map(([id, layer]) => ({
      id,
      owner: layer.owner,
      version: layer.version,
    })),
    edits: [...state.edits],
  };
}

/** Clears every composition's layer state (test isolation / bootstrap). */
export function clearLayerRegistries(): void {
  compositions.clear();
}
