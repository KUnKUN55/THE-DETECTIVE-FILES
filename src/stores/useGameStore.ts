import { create } from 'zustand';
import type { GameStoreState } from './gameStore/types';
import { createNavigationSlice } from './gameStore/slices/navigationSlice';
import { createCaseSlice } from './gameStore/slices/caseSlice';
import { createBoardSlice } from './gameStore/slices/boardSlice';
import { createJournalSlice } from './gameStore/slices/journalSlice';
import { createResolutionSlice } from './gameStore/slices/resolutionSlice';
import { createSettingsSlice } from './gameStore/slices/settingsSlice';

export type { GameStoreState, ToastNotice } from './gameStore/types';

/**
 * Global game store, assembled from feature slices in ./gameStore/slices.
 * Every slice gets the same set/get, so actions can call each other through get().
 */
export const useGameStore = create<GameStoreState>()((set, get) => ({
  ...createNavigationSlice(set, get),
  ...createCaseSlice(set, get),
  ...createBoardSlice(set, get),
  ...createJournalSlice(set, get),
  ...createResolutionSlice(set, get),
  ...createSettingsSlice(set, get),
}));
