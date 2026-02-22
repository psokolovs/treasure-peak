import type { StateCreator } from 'zustand';
import type { GameStore } from './gameStore';

// --- Types ---

export enum GameState {
  EXPLORING = 'EXPLORING',
  PROBLEM_OVERLAY = 'PROBLEM_OVERLAY',
  CHALLENGE_ROOM = 'CHALLENGE_ROOM',
  SHOP = 'SHOP',
  PAUSED = 'PAUSED',
  CUTSCENE = 'CUTSCENE',
}

/** Level numbers 1-3 corresponding to the three mountain zones */
export type LevelNumber = 1 | 2 | 3;

export enum ElfType {
  Plain = 'Plain',
  Scroll = 'Scroll',
  GoldenScroll = 'GoldenScroll',
  Mischief = 'Mischief',
}

export interface ElfEncounter {
  elfId: string;
  elfType: ElfType;
  caught: boolean;
  problemSolved: boolean | null; // null if no problem (Plain Elf)
  timestamp: number;
}

export interface EnemyState {
  snowbullies: {
    id: string;
    active: boolean;
    position: { x: number; y: number };
  }[];
  mischiefElves: {
    id: string;
    active: boolean;
    position: { x: number; y: number };
  }[];
}

export interface RoomCompletions {
  timeIgloo: number;
  goldRoom: number;
  crystalCave: number;
}

// --- Valid state transitions (per spec section 8 GameState Machine) ---

const VALID_TRANSITIONS: Record<GameState, GameState[]> = {
  [GameState.EXPLORING]: [
    GameState.PROBLEM_OVERLAY,
    GameState.CHALLENGE_ROOM,
    GameState.SHOP,
    GameState.PAUSED,
    GameState.CUTSCENE,
  ],
  [GameState.PROBLEM_OVERLAY]: [
    GameState.EXPLORING,
    GameState.PAUSED,
  ],
  [GameState.CHALLENGE_ROOM]: [
    GameState.EXPLORING,
    GameState.PAUSED,
  ],
  [GameState.SHOP]: [
    GameState.EXPLORING,
    GameState.PAUSED,
  ],
  [GameState.PAUSED]: [
    // PAUSED returns to the previous state; transitions are handled specially
    GameState.EXPLORING,
    GameState.PROBLEM_OVERLAY,
    GameState.CHALLENGE_ROOM,
    GameState.SHOP,
    GameState.CUTSCENE,
  ],
  [GameState.CUTSCENE]: [
    GameState.EXPLORING,
    GameState.PAUSED,
  ],
};

// --- Slice State ---

export interface SessionState {
  session: {
    currentGameState: GameState;
    previousGameState: GameState | null; // for returning from PAUSED
    currentLevel: LevelNumber;
    currentScene: string;
    isPaused: boolean;
    ascentInProgress: boolean;
    elfEncounters: ElfEncounter[];
    enemyState: EnemyState;
    roomCompletions: RoomCompletions;
  };
}

// --- Slice Actions ---

export interface SessionActions {
  setGameState: (newState: GameState) => boolean;
  setLevel: (level: LevelNumber) => void;
  setScene: (sceneName: string) => void;
  setPaused: (paused: boolean) => void;
  setAscentInProgress: (inProgress: boolean) => void;
  addElfEncounter: (encounter: ElfEncounter) => void;
  clearElfEncounters: () => void;
  setEnemyState: (enemyState: EnemyState) => void;
  addRoomCompletion: (
    room: keyof RoomCompletions,
  ) => void;
  resetSessionForAscent: () => void;
}

export type SessionSlice = SessionState & SessionActions;

// --- Initial State ---

const initialEnemyState: EnemyState = {
  snowbullies: [],
  mischiefElves: [],
};

const initialRoomCompletions: RoomCompletions = {
  timeIgloo: 0,
  goldRoom: 0,
  crystalCave: 0,
};

// --- Slice Creator ---

export const createSessionSlice: StateCreator<
  GameStore,
  [],
  [],
  SessionSlice
> = (set, get) => ({
  session: {
    currentGameState: GameState.EXPLORING,
    previousGameState: null,
    currentLevel: 1,
    currentScene: 'LevelScene',
    isPaused: false,
    ascentInProgress: false,
    elfEncounters: [],
    enemyState: { ...initialEnemyState },
    roomCompletions: { ...initialRoomCompletions },
  },

  /**
   * Transition to a new game state if the transition is valid.
   * Returns true if the transition was applied, false if rejected.
   */
  setGameState: (newState: GameState) => {
    const { currentGameState, previousGameState } = get().session;

    // Handle entering PAUSED: store the current state for later return
    if (newState === GameState.PAUSED) {
      if (currentGameState === GameState.PAUSED) return false;
      const allowed =
        VALID_TRANSITIONS[currentGameState].includes(GameState.PAUSED);
      if (!allowed) return false;

      set((state) => ({
        session: {
          ...state.session,
          currentGameState: GameState.PAUSED,
          previousGameState: currentGameState,
          isPaused: true,
        },
      }));
      return true;
    }

    // Handle exiting PAUSED: return to the previous state
    if (currentGameState === GameState.PAUSED) {
      const returnTarget = previousGameState ?? GameState.EXPLORING;
      // When unpausing, only allow returning to the previous state
      if (newState !== returnTarget) return false;

      set((state) => ({
        session: {
          ...state.session,
          currentGameState: returnTarget,
          previousGameState: null,
          isPaused: false,
        },
      }));
      return true;
    }

    // Normal state transitions
    const allowed =
      VALID_TRANSITIONS[currentGameState].includes(newState);
    if (!allowed) return false;

    set((state) => ({
      session: {
        ...state.session,
        currentGameState: newState,
        previousGameState: null,
      },
    }));
    return true;
  },

  setLevel: (level: LevelNumber) => {
    set((state) => ({
      session: {
        ...state.session,
        currentLevel: level,
      },
    }));
  },

  setScene: (sceneName: string) => {
    set((state) => ({
      session: {
        ...state.session,
        currentScene: sceneName,
      },
    }));
  },

  setPaused: (paused: boolean) => {
    if (paused) {
      get().setGameState(GameState.PAUSED);
    } else {
      const { previousGameState } = get().session;
      if (previousGameState) {
        get().setGameState(previousGameState);
      }
    }
  },

  setAscentInProgress: (inProgress: boolean) => {
    set((state) => ({
      session: {
        ...state.session,
        ascentInProgress: inProgress,
      },
    }));
  },

  addElfEncounter: (encounter: ElfEncounter) => {
    set((state) => ({
      session: {
        ...state.session,
        elfEncounters: [
          ...state.session.elfEncounters,
          encounter,
        ],
      },
    }));
  },

  clearElfEncounters: () => {
    set((state) => ({
      session: {
        ...state.session,
        elfEncounters: [],
      },
    }));
  },

  setEnemyState: (enemyState: EnemyState) => {
    set((state) => ({
      session: {
        ...state.session,
        enemyState,
      },
    }));
  },

  addRoomCompletion: (room: keyof RoomCompletions) => {
    set((state) => ({
      session: {
        ...state.session,
        roomCompletions: {
          ...state.session.roomCompletions,
          [room]: state.session.roomCompletions[room] + 1,
        },
      },
    }));
  },

  /**
   * Reset session state for a new ascent (per spec section 8.2).
   * This resets level, encounters, enemies, and room completions
   * while preserving game state and scene.
   */
  resetSessionForAscent: () => {
    set((state) => ({
      session: {
        ...state.session,
        currentLevel: 1 as LevelNumber,
        currentScene: 'LevelScene',
        ascentInProgress: true,
        elfEncounters: [],
        enemyState: {
          snowbullies: [],
          mischiefElves: [],
        },
        roomCompletions: { ...initialRoomCompletions },
      },
    }));
  },
});
