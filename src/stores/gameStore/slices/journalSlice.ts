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
  schedulePersist,
} from '../defaults';

export type JournalSlice = Pick<
  GameStoreState,
  'addTimelineEntry' | 'updateTimelineEntry' | 'removeTimelineEntry' | 'addNotebookEntry' | 'updateNotebookEntry' | 'removeNotebookEntry'
>;

export const createJournalSlice = (set: StoreSet, get: StoreGet): JournalSlice => ({
  // ======================== TIMELINE ========================
  addTimelineEntry: (entry) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    audioEngine.playSfx('typewriter');
    const item: TimelineEntry = {
      ...entry,
      id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const next = [...current.timelineEntries, item].sort((a, b) => a.time.localeCompare(b.time));
    set({
      cases: {
        ...state.cases,
        [caseId]: { ...current, timelineEntries: next },
      },
    });
    schedulePersist(get, set);
  },

  updateTimelineEntry: (id, patch) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    const next = current.timelineEntries
      .map((e) => (e.id === id ? { ...e, ...patch } : e))
      .sort((a, b) => a.time.localeCompare(b.time));
    set({
      cases: {
        ...state.cases,
        [caseId]: { ...current, timelineEntries: next },
      },
    });
    schedulePersist(get, set);
  },

  removeTimelineEntry: (id) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    audioEngine.playSfx('click');
    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          timelineEntries: current.timelineEntries.filter((e) => e.id !== id),
        },
      },
    });
    schedulePersist(get, set);
  },

  // ======================== NOTEBOOK ========================
  addNotebookEntry: (entry) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    audioEngine.playSfx('typewriter');
    const note: NotebookEntry = {
      ...entry,
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString(),
    };
    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          notebookEntries: [note, ...current.notebookEntries],
        },
      },
    });
    schedulePersist(get, set);
  },

  updateNotebookEntry: (id, patch) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          notebookEntries: current.notebookEntries.map((n) =>
            n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
          ),
        },
      },
    });
    schedulePersist(get, set);
  },

  removeNotebookEntry: (id) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    audioEngine.playSfx('click');
    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          notebookEntries: current.notebookEntries.filter((n) => n.id !== id),
        },
      },
    });
    schedulePersist(get, set);
  },
});
