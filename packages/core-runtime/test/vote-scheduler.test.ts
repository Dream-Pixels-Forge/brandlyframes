/**
 * BF-519: live audience voting — deterministic scheduling core.
 * Live ingestion is wall-clock dependent (documented); the scheduler and
 * replay source are pure.
 */
import { describe, expect, it } from 'vitest';
import {
  pickBranch,
  planVoteWindows,
  votesInWindow,
  ReplayVoteSource,
  type VoteEvent,
} from '../src/runtime/vote-scheduler';

const votes: VoteEvent[] = [
  { branch: 'A', at: 0 },
  { branch: 'B', at: 5 },
  { branch: 'A', at: 10, weight: 2 },
  { branch: 'B', at: 50 },
];

describe('pickBranch', () => {
  it('picks the weighted majority', () => {
    expect(pickBranch(votes)).toBe('A'); // A: 1+2=3, B: 1+1=2
  });
  it('returns undefined for no votes', () => {
    expect(pickBranch([])).toBeUndefined();
  });
  it('breaks ties deterministically (first-seen)', () => {
    const tie: VoteEvent[] = [{ branch: 'B', at: 0 }, { branch: 'A', at: 1 }];
    expect(pickBranch(tie)).toBe('B');
    expect(pickBranch(tie, { tieBreak: 'alphabetical' })).toBe('A');
  });
  it('is deterministic', () => {
    expect(pickBranch(votes)).toBe(pickBranch(votes));
  });
});

describe('votesInWindow', () => {
  it('filters half-open [from, to) and keeps undated votes', () => {
    const windowed = votesInWindow([...votes, { branch: 'C' }], 0, 10);
    // [0,10) half-open: A@0, B@5 in; A@10 and B@50 out; C (undated) in.
    expect(windowed.map((v) => v.branch)).toEqual(['A', 'B', 'C']);
  });
});

describe('planVoteWindows', () => {
  it('plans contiguous half-open windows', () => {
    const windows = planVoteWindows(120, 40);
    expect(windows).toHaveLength(3);
    expect(windows[0]).toEqual({ batch: 0, frameFrom: 0, frameTo: 40 });
    expect(windows[2]).toEqual({ batch: 2, frameFrom: 80, frameTo: 120 });
  });
  it('validates inputs', () => {
    expect(() => planVoteWindows(0, 40)).toThrow();
    expect(() => planVoteWindows(120, 0)).toThrow();
  });
});

describe('ReplayVoteSource', () => {
  it('replays a scripted event stream deterministically', () => {
    const script: VoteEvent[] = [{ branch: 'A', at: 0 }, { branch: 'B', at: 1 }];
    const src = new ReplayVoteSource(script, { eventsPerPoll: 1 });
    expect(src.poll().map((v) => v.branch)).toEqual(['A']);
    expect(src.poll().map((v) => v.branch)).toEqual(['B']);
    expect(src.poll()).toEqual([]);
  });
});
