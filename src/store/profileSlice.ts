import type { StateCreator } from 'zustand';
import type { GameStore } from './gameStore';

// --- Types ---

export interface Prize {
  id: string;
  name: string;
  earnedAt: number; // timestamp
}

export interface Achievement {
  id: string;
  name: string;
  unlockedAt: number; // timestamp
}

/**
 * Per-skill accuracy tracking.
 * Keys are skill categories that align with the problem types in the spec.
 */
export type SkillCategory =
  | 'counting'
  | 'addition'
  | 'subtraction'
  | 'skipCounting'
  | 'tellingTime'
  | 'money'
  | 'placeValue'
  | 'balance'
  | 'multiplication'
  | 'division'
  | 'fractions'
  | 'wordProblems';

export interface SkillAccuracy {
  correct: number;
  total: number;
}

export interface SessionRecord {
  id: string;
  startedAt: number;
  endedAt: number | null;
  treasuresFound: number;
  problemsSolved: number;
  coinsEarned: number;
  ascentCompleted: boolean;
}

// --- Slice State ---

export interface ProfileState {
  profile: {
    playerName: string;
    avatarId: string;
    prizesClaimed: Prize[];
    achievementsUnlocked: Achievement[];
    perSkillAccuracy: Record<SkillCategory, SkillAccuracy>;
    sessionHistory: SessionRecord[];
  };
}

// --- Slice Actions ---

export interface ProfileActions {
  setPlayerName: (name: string) => void;
  setAvatar: (avatarId: string) => void;
  addPrize: (prize: Prize) => void;
  unlockAchievement: (achievement: Achievement) => void;
  hasAchievement: (achievementId: string) => boolean;
  updateSkillAccuracy: (
    skill: SkillCategory,
    correct: boolean,
  ) => void;
  addSessionRecord: (record: SessionRecord) => void;
  updateSessionRecord: (
    sessionId: string,
    updates: Partial<Omit<SessionRecord, 'id'>>,
  ) => void;
}

export type ProfileSlice = ProfileState & ProfileActions;

// --- Initial State ---

function createInitialSkillAccuracy(): Record<
  SkillCategory,
  SkillAccuracy
> {
  const skills: SkillCategory[] = [
    'counting',
    'addition',
    'subtraction',
    'skipCounting',
    'tellingTime',
    'money',
    'placeValue',
    'balance',
    'multiplication',
    'division',
    'fractions',
    'wordProblems',
  ];

  return Object.fromEntries(
    skills.map((skill) => [skill, { correct: 0, total: 0 }]),
  ) as Record<SkillCategory, SkillAccuracy>;
}

// --- Slice Creator ---

export const createProfileSlice: StateCreator<
  GameStore,
  [],
  [],
  ProfileSlice
> = (set, get) => ({
  profile: {
    playerName: '',
    avatarId: '',
    prizesClaimed: [],
    achievementsUnlocked: [],
    perSkillAccuracy: createInitialSkillAccuracy(),
    sessionHistory: [],
  },

  setPlayerName: (name: string) => {
    set((state) => ({
      profile: {
        ...state.profile,
        playerName: name,
      },
    }));
  },

  setAvatar: (avatarId: string) => {
    set((state) => ({
      profile: {
        ...state.profile,
        avatarId,
      },
    }));
  },

  addPrize: (prize: Prize) => {
    set((state) => ({
      profile: {
        ...state.profile,
        prizesClaimed: [...state.profile.prizesClaimed, prize],
      },
    }));
  },

  unlockAchievement: (achievement: Achievement) => {
    // Prevent duplicate unlocks
    const existing = get().profile.achievementsUnlocked;
    if (existing.some((a) => a.id === achievement.id)) return;

    set((state) => ({
      profile: {
        ...state.profile,
        achievementsUnlocked: [
          ...state.profile.achievementsUnlocked,
          achievement,
        ],
      },
    }));
  },

  hasAchievement: (achievementId: string) => {
    return get().profile.achievementsUnlocked.some(
      (a) => a.id === achievementId,
    );
  },

  updateSkillAccuracy: (
    skill: SkillCategory,
    correct: boolean,
  ) => {
    set((state) => {
      const current = state.profile.perSkillAccuracy[skill];
      return {
        profile: {
          ...state.profile,
          perSkillAccuracy: {
            ...state.profile.perSkillAccuracy,
            [skill]: {
              correct: current.correct + (correct ? 1 : 0),
              total: current.total + 1,
            },
          },
        },
      };
    });
  },

  addSessionRecord: (record: SessionRecord) => {
    set((state) => ({
      profile: {
        ...state.profile,
        sessionHistory: [
          ...state.profile.sessionHistory,
          record,
        ],
      },
    }));
  },

  updateSessionRecord: (
    sessionId: string,
    updates: Partial<Omit<SessionRecord, 'id'>>,
  ) => {
    set((state) => ({
      profile: {
        ...state.profile,
        sessionHistory: state.profile.sessionHistory.map(
          (record) =>
            record.id === sessionId
              ? { ...record, ...updates }
              : record,
        ),
      },
    }));
  },
});
