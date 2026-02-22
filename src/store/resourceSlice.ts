import type { StateCreator } from 'zustand';
import type { GameStore } from './gameStore';

// --- Types ---

export interface ClimbingTools {
  iceAxes: number;       // Level 1 tools (0-4)
  springboardParts: number; // Level 2 tools (0-4)
  ladders: number;       // Level 3 tools (0-4)
}

export interface SnowballPile {
  id: string;
  targetNumber: number;       // hidden target (same for all piles on a level)
  currentSnowballs: number;   // mutable count of snowballs in this pile
  initialSnowballs: number;   // starting count (for reference)
  activated: boolean;         // true once player successfully activates
  hintRevealed: boolean;      // true once elf reveals the target for this level
  position: { x: number; y: number };
}

// --- Slice State ---

export interface ResourceState {
  resources: {
    coins: number;
    nets: number;
    climbingTools: ClimbingTools;
    snowballs: number;         // carried snowballs
    snowballPiles: SnowballPile[];
  };
}

// --- Slice Actions ---

export interface ResourceActions {
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  addNets: (amount: number) => void;
  useNet: () => boolean;
  addClimbingTool: (
    toolType: keyof ClimbingTools,
    amount?: number,
  ) => void;
  setSnowballPiles: (piles: SnowballPile[]) => void;
  revealHint: () => void;
  activatePile: (pileId: string) => void;
  updatePileSnowballs: (pileId: string, count: number) => void;
  addSnowballs: (amount: number) => void;
  useSnowball: () => boolean;
  resetAscent: () => void;
  syncResources: (data: {
    coins: number;
    nets: number;
    climbingTools: ClimbingTools;
    snowballs: number;
  }) => void;
}

export type ResourceSlice = ResourceState & ResourceActions;

// --- Initial State ---

const INITIAL_NETS = 10;

const initialClimbingTools: ClimbingTools = {
  iceAxes: 0,
  springboardParts: 0,
  ladders: 0,
};

const MAX_TOOLS_PER_TYPE = 4;

// --- Slice Creator ---

export const createResourceSlice: StateCreator<
  GameStore,
  [],
  [],
  ResourceSlice
> = (set, get) => ({
  resources: {
    coins: 0,
    nets: INITIAL_NETS,
    climbingTools: { ...initialClimbingTools },
    snowballs: 0,
    snowballPiles: [],
  },

  addCoins: (amount: number) => {
    if (amount <= 0) return;
    set((state) => ({
      resources: {
        ...state.resources,
        coins: state.resources.coins + amount,
      },
    }));
  },

  spendCoins: (amount: number) => {
    const { coins } = get().resources;
    if (amount <= 0 || coins < amount) return false;
    set((state) => ({
      resources: {
        ...state.resources,
        coins: state.resources.coins - amount,
      },
    }));
    return true;
  },

  addNets: (amount: number) => {
    if (amount <= 0) return;
    set((state) => ({
      resources: {
        ...state.resources,
        nets: state.resources.nets + amount,
      },
    }));
  },

  useNet: () => {
    const { nets } = get().resources;
    if (nets <= 0) return false;
    set((state) => ({
      resources: {
        ...state.resources,
        nets: state.resources.nets - 1,
      },
    }));
    return true;
  },

  addClimbingTool: (
    toolType: keyof ClimbingTools,
    amount: number = 1,
  ) => {
    if (amount <= 0) return;
    set((state) => {
      const current = state.resources.climbingTools[toolType];
      const clamped = Math.min(current + amount, MAX_TOOLS_PER_TYPE);
      return {
        resources: {
          ...state.resources,
          climbingTools: {
            ...state.resources.climbingTools,
            [toolType]: clamped,
          },
        },
      };
    });
  },

  setSnowballPiles: (piles: SnowballPile[]) => {
    set((state) => ({
      resources: {
        ...state.resources,
        snowballPiles: piles,
      },
    }));
  },

  revealHint: () => {
    set((state) => ({
      resources: {
        ...state.resources,
        snowballPiles: state.resources.snowballPiles.map((pile) => ({
          ...pile,
          hintRevealed: true,
        })),
      },
    }));
  },

  activatePile: (pileId: string) => {
    set((state) => ({
      resources: {
        ...state.resources,
        snowballPiles: state.resources.snowballPiles.map((pile) =>
          pile.id === pileId ? { ...pile, activated: true } : pile,
        ),
      },
    }));
  },

  updatePileSnowballs: (pileId: string, count: number) => {
    set((state) => ({
      resources: {
        ...state.resources,
        snowballPiles: state.resources.snowballPiles.map((pile) =>
          pile.id === pileId ? { ...pile, currentSnowballs: count } : pile,
        ),
      },
    }));
  },

  addSnowballs: (amount: number) => {
    if (amount <= 0) return;
    set((state) => ({
      resources: {
        ...state.resources,
        snowballs: state.resources.snowballs + amount,
      },
    }));
  },

  useSnowball: () => {
    const { snowballs } = get().resources;
    if (snowballs <= 0) return false;
    set((state) => ({
      resources: {
        ...state.resources,
        snowballs: state.resources.snowballs - 1,
      },
    }));
    return true;
  },

  resetAscent: () => {
    set((state) => ({
      resources: {
        ...state.resources,
        nets: INITIAL_NETS,
        climbingTools: { ...initialClimbingTools },
        snowballs: 0,
        snowballPiles: [],
      },
      // Note: coins carry over between ascents (per spec section 8.2)
    }));
  },

  syncResources: (data: {
    coins: number;
    nets: number;
    climbingTools: ClimbingTools;
    snowballs: number;
  }) => {
    set((state) => ({
      resources: {
        ...state.resources,
        coins: data.coins,
        nets: data.nets,
        climbingTools: { ...data.climbingTools },
        snowballs: data.snowballs,
      },
    }));
  },
});
