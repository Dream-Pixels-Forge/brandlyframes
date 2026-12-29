import { describe, expect, it } from 'vitest';
import {
  applyCollabMessage,
  addComment,
  setRenderProgress,
  type CollabMessage,
  type CollabState,
} from '../src/live-collab.js';

const T0 = 1_000_000;

const baseState: CollabState = {
  cursors: new Map(),
  comments: [],
  renderProgress: { status: 'idle', currentFrame: 0, totalFrames: 0 },
  authors: new Map(),
};

const join = (authorId: string, label?: string): CollabMessage => ({
  type: 'join',
  authorId,
  payload: label === undefined ? undefined : { label },
});

const cursor = (authorId: string, x: number, y: number): CollabMessage => ({
  type: 'cursor',
  authorId,
  payload: { x, y },
});

describe('applyCollabMessage (BF-532)', () => {
  it('join adds an author with a deterministic color', () => {
    const state = applyCollabMessage(baseState, join('alice'), T0);
    const author = state.authors.get('alice');
    expect(author).toBeDefined();
    expect(author?.label).toBe('alice');
    expect(author?.color).toMatch(/^#[0-9a-f]{6}$/);

    const again = applyCollabMessage(baseState, join('alice'), T0);
    expect(again.authors.get('alice')?.color).toBe(author?.color);

    const labeled = applyCollabMessage(baseState, join('bob', 'Bob'), T0);
    expect(labeled.authors.get('bob')?.label).toBe('Bob');
  });

  it('cursor updates the author cursor with the same author color', () => {
    const state = applyCollabMessage(baseState, join('alice'), T0);
    const color = state.authors.get('alice')?.color;
    const next = applyCollabMessage(state, cursor('alice', 100, 200), T0 + 100);
    const c = next.cursors.get('alice');
    expect(c).toMatchObject({ authorId: 'alice', x: 100, y: 200, updatedAt: T0 + 100 });
    expect(c?.color).toBe(color);
    expect(c?.label).toBe('alice');
  });

  it('cursor from an unknown author adds the author deterministically', () => {
    const viaJoin = applyCollabMessage(baseState, join('carol'), T0);
    const viaCursor = applyCollabMessage(baseState, cursor('carol', 1, 2), T0);
    expect(viaCursor.authors.get('carol')?.color).toBe(viaJoin.authors.get('carol')?.color);
    expect(viaCursor.cursors.get('carol')?.x).toBe(1);
  });

  it('leave removes the author and cursor', () => {
    const state = applyCollabMessage(
      applyCollabMessage(baseState, join('alice'), T0),
      cursor('alice', 1, 2),
      T0,
    );
    const next = applyCollabMessage(state, { type: 'leave', authorId: 'alice', payload: undefined }, T0 + 10);
    expect(next.cursors.has('alice')).toBe(false);
    expect(next.authors.has('alice')).toBe(false);
  });

  it('render-progress message updates shared progress', () => {
    const state = applyCollabMessage(
      baseState,
      { type: 'render-progress', authorId: 'alice', payload: { status: 'rendering', currentFrame: 7, totalFrames: 120 } },
      T0,
    );
    expect(state.renderProgress).toEqual({ status: 'rendering', currentFrame: 7, totalFrames: 120, authorId: 'alice' });
  });

  it('comment message pins the comment to the exact frame', () => {
    const state = applyCollabMessage(
      baseState,
      { type: 'comment', authorId: 'bob', payload: { frame: 3, text: 'fix this' } },
      T0,
    );
    expect(state.comments).toHaveLength(1);
    expect(state.comments[0].frame).toBe(3);
    expect(state.comments[0].text).toBe('fix this');
    expect(state.comments[0].createdAt).toBe(T0);
  });
});

describe('addComment (BF-532)', () => {
  it('creates a comment pinned to the exact frame', () => {
    const state = addComment(baseState, 42, 'alice', 'look here', T0);
    expect(state.comments).toHaveLength(1);
    expect(state.comments[0]).toMatchObject({ frame: 42, authorId: 'alice', text: 'look here' });
    expect(typeof state.comments[0].id).toBe('string');
    expect(state.comments[0].createdAt).toBe(T0);
  });

  it('sorts multiple comments by frame ascending', () => {
    const state = addComment(
      addComment(addComment(baseState, 10, 'a', 'one', T0), 2, 'b', 'two', T0),
      30,
      'c',
      'three',
      T0,
    );
    expect(state.comments.map((c) => c.frame)).toEqual([2, 10, 30]);
  });

  it('keeps ids unique for repeated comments on the same frame', () => {
    const state = addComment(addComment(baseState, 5, 'a', 'one', T0), 5, 'a', 'two', T0);
    expect(state.comments.map((c) => c.id)).toEqual(['comment-5-a-1', 'comment-5-a-2']);
  });
});

describe('setRenderProgress (BF-532)', () => {
  it('queues a render with total frames', () => {
    const state = setRenderProgress(baseState, { status: 'queued', totalFrames: 240, authorId: 'alice' });
    expect(state.renderProgress).toEqual({ status: 'queued', currentFrame: 0, totalFrames: 240, authorId: 'alice' });
  });

  it('only increases currentFrame while rendering', () => {
    const r1 = setRenderProgress(baseState, { status: 'rendering', currentFrame: 5 });
    const r2 = setRenderProgress(r1, { status: 'rendering', currentFrame: 3 }); // stale lower frame ignored
    expect(r2.renderProgress.currentFrame).toBe(5);
    const r3 = setRenderProgress(r2, { status: 'rendering', currentFrame: 9 });
    expect(r3.renderProgress.currentFrame).toBe(9);
  });

  it('resets currentFrame for a new render and completes at total', () => {
    const r1 = setRenderProgress(baseState, { status: 'queued', currentFrame: 0, totalFrames: 100 });
    const r2 = setRenderProgress(r1, { status: 'rendering', currentFrame: 40 });
    const r3 = setRenderProgress(r2, { status: 'complete', currentFrame: 100 });
    expect(r3.renderProgress).toEqual({ status: 'complete', currentFrame: 100, totalFrames: 100, authorId: undefined });
  });

  it('leaves the rest of the state untouched', () => {
    const withCursor = applyCollabMessage(baseState, join('alice'), T0);
    const state = setRenderProgress(withCursor, { status: 'rendering', currentFrame: 1 });
    expect(state.cursors).toBe(withCursor.cursors);
    expect(state.comments).toBe(withCursor.comments);
    expect(state.authors).toBe(withCursor.authors);
  });
});

describe('immutability (BF-532)', () => {
  it('applyCollabMessage never mutates the input state', () => {
    const state = applyCollabMessage(baseState, join('alice'), T0);
    const next = applyCollabMessage(state, cursor('alice', 1, 2), T0 + 1);
    expect(state.cursors.size).toBe(0);
    expect(state.authors.has('alice')).toBe(true);
    expect(state.comments).toEqual([]);
    expect(state.renderProgress.status).toBe('idle');
    expect(next.cursors.size).toBe(1);
    expect(next.authors).not.toBe(state.authors);
    expect(next.cursors).not.toBe(state.cursors);
    expect(next.comments).toEqual(state.comments);
    expect(next.renderProgress).toEqual(state.renderProgress);
  });

  it('addComment never mutates the input state', () => {
    const state = addComment(baseState, 1, 'a', 'x', T0);
    addComment(state, 2, 'b', 'y', T0);
    expect(state.comments).toHaveLength(1);
    expect(state.comments[0].frame).toBe(1);
  });
});

describe('cursor TTL (BF-532)', () => {
  const TTL = 5000;

  it('drops cursors older than the TTL on the next update', () => {
    const withStale = applyCollabMessage(
      applyCollabMessage(baseState, join('old'), T0),
      cursor('old', 5, 5),
      T0,
    );
    const state = applyCollabMessage(withStale, join('fresh'), T0 + TTL + 1);
    expect(state.cursors.has('old')).toBe(false);
    expect(state.cursors.has('fresh')).toBe(false); // join alone adds no cursor
    expect(state.authors.has('old')).toBe(true); // TTL drops cursors, not authors
  });

  it('keeps a cursor exactly at the TTL boundary', () => {
    const withCursor = applyCollabMessage(
      applyCollabMessage(baseState, join('edge'), T0),
      cursor('edge', 0, 0),
      T0,
    );
    const kept = applyCollabMessage(withCursor, join('other'), T0 + TTL);
    expect(kept.cursors.get('edge')?.updatedAt).toBe(T0);
  });

  it('drops a cursor just past the TTL boundary', () => {
    const withCursor = applyCollabMessage(
      applyCollabMessage(baseState, join('edge'), T0),
      cursor('edge', 0, 0),
      T0,
    );
    const dropped = applyCollabMessage(withCursor, join('other'), T0 + TTL + 1);
    expect(dropped.cursors.has('edge')).toBe(false);
  });

  it('fresh cursor activity resets updatedAt', () => {
    const state = applyCollabMessage(
      applyCollabMessage(baseState, join('alice'), T0),
      cursor('alice', 1, 2),
      T0,
    );
    const refreshed = applyCollabMessage(state, cursor('alice', 9, 9), T0 + TTL + 100);
    expect(refreshed.cursors.get('alice')?.updatedAt).toBe(T0 + TTL + 100);
    expect(refreshed.cursors.get('alice')?.x).toBe(9);
  });
});
