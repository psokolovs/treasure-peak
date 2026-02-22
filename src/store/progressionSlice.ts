import type { StateCreator } from 'zustand';
import type { GameStore } from './gameStore';

// --- Types ---

/** Star ranks 1-7 (Beginner through Champion) */
export type StarRank = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export enum StarRankTitle {
  Beginner = 'Beginner',
  Explorer = 'Explorer',
  Adventurer = 'Adventurer',
  Mountaineer = 'Mountaineer',
  Trailblazer = 'Trailblazer',
  SummitSeeker = 'Summit Seeker',
  Champion = 'Champion',
}

/** Thaw milestones at 0, 75, 150, 225, 300, 375, 450 treasures */
export type ThawState = 0 | 75 | 150 | 225 | 300 | 375 | 450;

export const THAW_THRESHOLDS: readonly ThawState[] = [
  0, 75, 150, 225, 300, 375, 450,
] as const;

export const RANK_TITLE_MAP: Record<StarRank, StarRankTitle> = {
  1: StarRankTitle.Beginner,
  2: StarRankTitle.Explorer,
  3: StarRankTitle.Adventurer,
  4: StarRankTitle.Mountaineer,
  5: StarRankTitle.Trailblazer,
  6: StarRankTitle.SummitSeeker,
  7: StarRankTitle.Champion,
};

/**
 * Rank thresholds: cumulative treasures deposited required to reach each rank.
 * Designed so the player reaches Champion after roughly 20-30 full ascents.
 */
export const RANK_THRESHOLDS: Record<StarRank, number> = {
  1: 0,     // Beginner: start
  2: 20,    // Explorer
  3: 50,    // Adventurer
  4: 100,   // Mountaineer
  5: 175,   // Trailblazer
  6: 275,   // Summit Seeker
  7: 400,   // Champion
};

// --- Slice State ---

export interface ProgressionState {
  progression: {
    starRank: StarRank;
    totalTreasuresDeposited: number;
    thawState: ThawState;
    treasuresThisAscent: string[]; // IDs of treasures collected in the current ascent
  };
}

// --- Slice Actions ---

export interface ProgressionActions {
  depositTreasures: () => number;
  addTreasureThisAscent: (treasureId: string) => void;
  resetAscentTreasures: () => void;
}

export type ProgressionSlice = ProgressionState & ProgressionActions;

// --- Helpers ---

function computeStarRank(totalTreasures: number): StarRank {
  let rank: StarRank = 1;
  for (let r = 7; r >= 1; r--) {
    if (totalTreasures >= RANK_THRESHOLDS[r as StarRank]) {
      rank = r as StarRank;
      break;
    }
  }
  return rank;
}

function computeThawState(totalTreasures: number): ThawState {
  let thaw: ThawState = 0;
  for (const threshold of THAW_THRESHOLDS) {
    if (totalTreasures >= threshold) {
      thaw = threshold;
    } else {
      break;
    }
  }
  return thaw;
}

// --- Slice Creator ---

export const createProgressionSlice: StateCreator<
  GameStore,
  [],
  [],
  ProgressionSlice
> = (set, get) => ({
  progression: {
    starRank: 1,
    totalTreasuresDeposited: 0,
    thawState: 0,
    treasuresThisAscent: [],
  },

  /**
   * Deposit all treasures collected this ascent into the global total.
   * Updates starRank and thawState based on the new total.
   * Returns the number of treasures deposited.
   */
  depositTreasures: () => {
    const { treasuresThisAscent, totalTreasuresDeposited } =
      get().progression;
    const count = treasuresThisAscent.length;
    const newTotal = Math.min(
      totalTreasuresDeposited + count,
      450,
    );
    const newRank = computeStarRank(newTotal);
    const newThaw = computeThawState(newTotal);

    set((state) => ({
      progression: {
        ...state.progression,
        totalTreasuresDeposited: newTotal,
        starRank: newRank,
        thawState: newThaw,
        treasuresThisAscent: [],
      },
    }));

    return count;
  },

  addTreasureThisAscent: (treasureId: string) => {
    set((state) => ({
      progression: {
        ...state.progression,
        treasuresThisAscent: [
          ...state.progression.treasuresThisAscent,
          treasureId,
        ],
      },
    }));
  },

  resetAscentTreasures: () => {
    set((state) => ({
      progression: {
        ...state.progression,
        treasuresThisAscent: [],
      },
    }));
  },
});
