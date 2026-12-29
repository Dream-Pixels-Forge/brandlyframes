import { beforeEach, describe, expect, it } from 'vitest';
import type { LayerEdit } from '../src/registry';
import {
  checkIn,
  checkOut,
  clearLayerRegistries,
  getLayers,
  mergeEdits,
  release,
} from '../src/registry';

const layerEdit = (overrides: Partial<LayerEdit>): LayerEdit => ({
  layerId: 'bg',
  authorId: 'author-a',
  startFrame: 0,
  endFrame: 10,
  props: { opacity: 1 },
  version: 1,
  ...overrides,
});

describe('layer registry (BF-531)', () => {
  beforeEach(() => {
    clearLayerRegistries();
  });

  describe('checkOut / release (ownership)', () => {
    it('checkOut makes author the owner of the layer', () => {
      checkOut('c1', 'bg', 'author-a');
      const layers = getLayers('c1');
      expect(layers.layers.find((l) => l.id === 'bg')).toEqual({
        id: 'bg',
        owner: 'author-a',
        version: 0,
      });
    });

    it('checkOut by the same author is idempotent', () => {
      checkOut('c1', 'bg', 'author-a');
      expect(() => checkOut('c1', 'bg', 'author-a')).not.toThrow();
    });

    it('checkOut by a different author while checked out throws', () => {
      checkOut('c1', 'bg', 'author-a');
      expect(() => checkOut('c1', 'bg', 'author-b')).toThrowError(/already checked out/);
    });

    it('release frees the layer for another author', () => {
      checkOut('c1', 'bg', 'author-a');
      release('c1', 'bg', 'author-a');
      expect(() => checkOut('c1', 'bg', 'author-b')).not.toThrow();
    });

    it('release by a non-owner throws', () => {
      checkOut('c1', 'bg', 'author-a');
      expect(() => release('c1', 'bg', 'author-b')).toThrowError(/not checked out by/);
    });
  });

  describe('checkIn (versioning)', () => {
    it('checkIn by the owner stores the edit with the bumped layer version', () => {
      checkOut('c1', 'bg', 'author-a');
      const edit = checkIn('c1', 'bg', 'author-a', layerEdit({ version: 99 }));
      expect(edit.version).toBe(1);
      const layers = getLayers('c1');
      expect(layers.edits).toContain(edit);
      expect(layers.layers.find((l) => l.id === 'bg')?.version).toBe(1);
    });

    it('each checkIn increments the layer version', () => {
      checkOut('c1', 'bg', 'author-a');
      checkIn('c1', 'bg', 'author-a', layerEdit());
      checkIn('c1', 'bg', 'author-a', layerEdit());
      expect(getLayers('c1').layers.find((l) => l.id === 'bg')?.version).toBe(2);
    });

    it('checkIn by a different author than the owner throws', () => {
      checkOut('c1', 'bg', 'author-a');
      expect(() => checkIn('c1', 'bg', 'author-b', layerEdit())).toThrowError(/not checked out by/);
    });

    it('checkIn on a layer nobody checked out throws', () => {
      expect(() => checkIn('c1', 'bg', 'author-a', layerEdit())).toThrowError(/not checked out by/);
    });
  });

  describe('mergeEdits (conflict detection)', () => {
    it('same layer + overlapping frames → one conflict with the intersection range and both authors', () => {
      const base = layerEdit({ authorId: 'author-a', startFrame: 0, endFrame: 30 });
      const author = layerEdit({ authorId: 'author-b', startFrame: 20, endFrame: 50 });
      const { conflicts } = mergeEdits([base], [author]);
      expect(conflicts).toEqual([
        {
          layerId: 'bg',
          frameStart: 20,
          frameEnd: 30,
          authorA: 'author-a',
          authorB: 'author-b',
        },
      ]);
    });

    it('same layer + disjoint frames → no conflicts', () => {
      const base = layerEdit({ authorId: 'author-a', startFrame: 0, endFrame: 10 });
      const author = layerEdit({ authorId: 'author-b', startFrame: 10, endFrame: 20 });
      expect(mergeEdits([base], [author]).conflicts).toEqual([]);
    });

    it('adjacent ranges ([start, end) exclusive end) are not a conflict', () => {
      const base = layerEdit({ authorId: 'author-a', startFrame: 0, endFrame: 10 });
      const author = layerEdit({ authorId: 'author-b', startFrame: 10, endFrame: 20 });
      expect(mergeEdits([base], [author]).conflicts).toHaveLength(0);
    });

    it('different layers → no conflicts', () => {
      const base = layerEdit({ authorId: 'author-a', layerId: 'bg', startFrame: 0, endFrame: 10 });
      const author = layerEdit({ authorId: 'author-b', layerId: 'fg', startFrame: 0, endFrame: 10 });
      expect(mergeEdits([base], [author]).conflicts).toHaveLength(0);
    });

    it('merged contains all non-conflicting edits', () => {
      const base = layerEdit({ authorId: 'author-a', layerId: 'bg', startFrame: 0, endFrame: 10 });
      const conflicting = layerEdit({ authorId: 'author-b', layerId: 'bg', startFrame: 5, endFrame: 15 });
      const clean = layerEdit({ authorId: 'author-a', layerId: 'fg', startFrame: 0, endFrame: 10 });
      const { merged, conflicts } = mergeEdits([base, clean], [conflicting]);
      expect(conflicts).toHaveLength(1);
      expect(merged).toEqual([clean]);
    });

    it('one Conflict per overlapping pair', () => {
      const base = layerEdit({ authorId: 'author-a', startFrame: 0, endFrame: 20 });
      const overlapping = layerEdit({ authorId: 'author-b', startFrame: 5, endFrame: 10 });
      const disjoint = layerEdit({ authorId: 'author-c', layerId: 'fg', startFrame: 0, endFrame: 20 });
      const { conflicts } = mergeEdits([base], [overlapping, disjoint]);
      expect(conflicts).toHaveLength(1);
    });

    it('does not mutate baseEdits or authorEdits', () => {
      const base = layerEdit({ authorId: 'author-a', startFrame: 0, endFrame: 20 });
      const author = layerEdit({ authorId: 'author-b', startFrame: 10, endFrame: 30 });
      const baseBefore = { ...base };
      const authorBefore = { ...author };
      mergeEdits([base], [author]);
      expect(base).toEqual(baseBefore);
      expect(author).toEqual(authorBefore);
    });
  });

  describe('getLayers', () => {
    it('unknown composition returns empty layers and edits', () => {
      expect(getLayers('missing')).toEqual({
        compositionId: 'missing',
        layers: [],
        edits: [],
      });
    });
  });
});
