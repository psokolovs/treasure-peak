import { create } from 'zustand';
import {
  createResourceSlice,
  type ResourceSlice,
} from './resourceSlice';
import {
  createProgressionSlice,
  type ProgressionSlice,
} from './progressionSlice';
import {
  createSessionSlice,
  type SessionSlice,
} from './sessionSlice';
import {
  createProfileSlice,
  type ProfileSlice,
} from './profileSlice';

// --- Combined Store Type ---

export type GameStore = ResourceSlice &
  ProgressionSlice &
  SessionSlice &
  ProfileSlice;

// --- Store Creation ---

export const useGameStore = create<GameStore>()((...a) => ({
  ...createResourceSlice(...a),
  ...createProgressionSlice(...a),
  ...createSessionSlice(...a),
  ...createProfileSlice(...a),
}));

/** Reset all slices to their initial default state. */
export function resetGameStore(): void {
  useGameStore.setState(useGameStore.getInitialState());
}
