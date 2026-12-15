import {
  AppScreen,
  BoardCardItem,
  BoardConnection,
  BoardConnectionType,
  CaseProgressState,
  DifficultyMode,
  GameSettings,
  NotebookEntry,
  SaveFileExport,
  SaveSlotSnapshot,
  TimelineEntry,
  WorkspaceTab,
} from '../../../types/game';
import { PLAYABLE_CASES } from '../../../data/cases';
import { ASHFORD_LOCATIONS } from '../../../data/locations/ashfordCity';
import { audioEngine } from '../../../services/audioEngine';
import {
  evaluateCaseResolution,
  getLocationInspectionForCase,
  verifyObraDinnBatch,
  verifyPuzzleAnswer,
} from '../../../services/caseEngine';
import {
  clearPersistedSave,
  loadSavePayload,
  persistSavePayload,
  validateSaveFile,
} from '../../../services/storageService';
import type { GameStoreState, StoreGet, StoreSet, ToastNotice } from '../types';
import {
  DEFAULT_SETTINGS,
  applyDomPreferences,
  createInitialCaseProgress,
  normalizeSettings,
  schedulePersist,
} from '../defaults';

export type NavigationSlice = Pick<
  GameStoreState,
  'hydrated' | 'screen' | 'activeCaseId' | 'activeTab' | 'selectedEvidenceId' | 'compareEvidenceId' | 'activeDetectiveTurn' | 'pendingHandoffTo' | 'settings' | 'cases' | 'manualSlots' | 'toasts' | 'lastSavedAt' | 'hydrate' | 'setScreen' | 'setActiveTab' | 'setActiveDetectiveTurn' | 'confirmDetectiveHandoff' | 'cancelDetectiveHandoff' | 'openEvidenceViewer' | 'setCompareEvidenceId'
>;

export const createNavigationSlice = (set: StoreSet, get: StoreGet): NavigationSlice => ({
  hydrated: false,
  screen: 'main-menu',
  activeCaseId: null,
  activeTab: 'board',
  selectedEvidenceId: null,
  compareEvidenceId: null,
  activeDetectiveTurn: 'D1',
  pendingHandoffTo: null,
  settings: DEFAULT_SETTINGS,
  cases: {},
  manualSlots: [],
  toasts: [],
  lastSavedAt: null,

  hydrate: async () => {
    const saved = await loadSavePayload();
    if (saved) {
      const mergedSettings = normalizeSettings(saved.settings);
      applyDomPreferences(mergedSettings);
      set({
        hydrated: true,
        settings: mergedSettings,
        activeCaseId: saved.activeCaseId,
        cases: saved.cases,
        manualSlots: saved.manualSlots ?? [],
        lastSavedAt: saved.exportedAt,
      });
    } else {
      applyDomPreferences(DEFAULT_SETTINGS);
      set({ hydrated: true });
    }
  },

  setScreen: (screen) => {
    audioEngine.unlock();
    if (screen === 'main-menu') audioEngine.setScene('main-menu');
    else if (screen === 'headquarters' || screen === 'case-briefing') {
      audioEngine.setScene('investigation');
    }
    set({ screen });
  },

  setActiveTab: (tab) => {
    audioEngine.unlock();
    audioEngine.playSfx('paper');
    if (tab === 'interrogation') audioEngine.setScene('interrogation');
    else if (tab === 'puzzles') audioEngine.setScene('puzzle');
    else if (tab === 'resolution') audioEngine.setScene('resolution');
    else if (tab === 'map') audioEngine.setScene('crime-scene');
    else audioEngine.setScene('investigation');
    set({ activeTab: tab });
  },

  setActiveDetectiveTurn: (who) => {
    audioEngine.playSfx('click');
    const state = get();
    if (state.settings.investigationMode === 'asymmetric' && state.activeDetectiveTurn !== who) {
      set({ pendingHandoffTo: who });
    } else {
      set({ activeDetectiveTurn: who, pendingHandoffTo: null });
    }
  },

  confirmDetectiveHandoff: () => {
    const target = get().pendingHandoffTo;
    if (!target) return;
    audioEngine.playSfx('folder');
    set({ activeDetectiveTurn: target, pendingHandoffTo: null });
  },

  cancelDetectiveHandoff: () => {
    set({ pendingHandoffTo: null });
  },

  openEvidenceViewer: (evidenceId) => {
    if (evidenceId) {
      audioEngine.playSfx('folder');
      get().markEvidenceExamined(evidenceId);
    }
    set({ selectedEvidenceId: evidenceId });
  },

  setCompareEvidenceId: (evidenceId) => {
    if (evidenceId) audioEngine.playSfx('paper');
    set({ compareEvidenceId: evidenceId });
  },
});
