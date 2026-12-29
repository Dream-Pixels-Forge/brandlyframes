/**
 * BF-519: live audience voting — the deterministic scheduling core.
 *
 * The scheduler, window planner and replay source are pure functions of
 * their inputs. A LIVE source (websockets, SSE) is wall-clock dependent by
 * nature — inject it through {@link VoteSource} and document any output
 * that depends on arrival order; replays and tests never do.
 */

/** One vote: a branch id, optional weight (default 1), optional arrival frame/time. */
export interface VoteEvent {
  readonly branch: string;
  /** Weight of this vote; defaults to 1. Must be finite and >= 0 when set. */
  readonly weight?: number;
  /** Arrival frame or timestamp in the caller's clock; undefined = always counted. */
  readonly at?: number;
}

export interface PickBranchOptions {
  /** Tie-break strategy. `'first'` = first-seen branch (default); `'alphabetical'` = lexicographic. */
  readonly tieBreak?: 'first' | 'alphabetical';
}

const weightOf = (vote: VoteEvent): number => {
  const w = vote.weight ?? 1;
  if (!Number.isFinite(w) || w < 0) {
    throw new Error(`pickBranch(): vote weight must be finite and >= 0, got ${String(vote.weight)}.`);
  }
  return w;
};

/**
 * Weighted-majority winner of a vote list. Deterministic ties: first-seen
 * (default) or alphabetical. Empty list → undefined.
 */
export const pickBranch = (
  votes: readonly VoteEvent[],
  options: PickBranchOptions = {},
): string | undefined => {
  const { tieBreak = 'first' } = options;
  if (votes.length === 0) return undefined;
  const scores = new Map<string, { score: number; firstIndex: number }>();
  votes.forEach((vote, index) => {
    const entry = scores.get(vote.branch);
    const score = weightOf(vote);
    if (entry === undefined) scores.set(vote.branch, { score, firstIndex: index });
    else entry.score += score;
  });
  let best: { branch: string; score: number; firstIndex: number } | null = null;
  for (const [branch, { score, firstIndex }] of scores) {
    if (best === null || score > best.score ||
        (score === best.score &&
          (tieBreak === 'alphabetical'
            ? branch < best.branch
            : firstIndex < best.firstIndex))) {
      best = { branch, score, firstIndex };
    }
  }
  return best?.branch;
};

/** Votes whose `at` lands in [from, to); undated votes are always included. */
export const votesInWindow = (
  votes: readonly VoteEvent[],
  from: number,
  to: number,
): readonly VoteEvent[] =>
  votes.filter((v) => v.at === undefined || (v.at >= from && v.at < to));

/** One planned voting batch: a half-open frame window. */
export interface VoteWindow {
  readonly batch: number;
  readonly frameFrom: number;
  readonly frameTo: number;
}

/**
 * Contiguous half-open windows covering `totalFrames` in
 * `windowFrames`-sized batches (the last one may be shorter).
 */
export const planVoteWindows = (
  totalFrames: number,
  windowFrames: number,
): readonly VoteWindow[] => {
  if (!Number.isInteger(totalFrames) || totalFrames <= 0) {
    throw new Error(`planVoteWindows(): totalFrames must be a positive integer, got ${totalFrames}.`);
  }
  if (!Number.isInteger(windowFrames) || windowFrames <= 0) {
    throw new Error(`planVoteWindows(): windowFrames must be a positive integer, got ${windowFrames}.`);
  }
  const windows: VoteWindow[] = [];
  for (let batch = 0, from = 0; from < totalFrames; batch++, from += windowFrames) {
    windows.push({ batch, frameFrom: from, frameTo: Math.min(from + windowFrames, totalFrames) });
  }
  return windows;
};

/** An injectable vote feed — live sources are wall-clock dependent by nature. */
export interface VoteSource {
  poll(): readonly VoteEvent[];
}

export interface ReplayVoteSourceOptions {
  /** Events handed out per poll. Default 1. */
  readonly eventsPerPoll?: number;
}

/**
 * Deterministic replay of a scripted vote stream — the test/preview twin of
 * a live source. Exhausted replays return empty.
 */
export class ReplayVoteSource implements VoteSource {
  private cursor = 0;
  private readonly eventsPerPoll: number;

  constructor(
    private readonly script: readonly VoteEvent[],
    options: ReplayVoteSourceOptions = {},
  ) {
    this.eventsPerPoll = options.eventsPerPoll ?? 1;
    if (!Number.isInteger(this.eventsPerPoll) || this.eventsPerPoll < 1) {
      throw new Error(
        `ReplayVoteSource: eventsPerPoll must be an integer >= 1, got ${String(this.eventsPerPoll)}.`,
      );
    }
  }

  poll(): readonly VoteEvent[] {
    if (this.cursor >= this.script.length) return [];
    const slice = this.script.slice(this.cursor, this.cursor + this.eventsPerPoll);
    this.cursor += this.eventsPerPoll;
    return slice;
  }
}
