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

export type SettingsSlice = Pick<
  GameStoreState,
  'updateSettings' | 'saveToManualSlot' | 'loadFromManualSlot' | 'exportSaveJson' | 'importSaveJson' | 'wipeAllLocalSaves' | 'pushToast' | 'dismissToast'
>;

export const createSettingsSlice = (set: StoreSet, get: StoreGet): SettingsSlice => ({
  // ======================== SETTINGS & SAVE SLOTS ========================
  updateSettings: (patch) => {
    const next = { ...get().settings, ...patch };
    applyDomPreferences(next);
    set({ settings: next });
    schedulePersist(get, set);
  },

  saveToManualSlot: (slotId, label) => {
    const state = get();
    const snapshot: SaveSlotSnapshot = {
      slotId,
      label,
      savedAt: new Date().toISOString(),
      activeCaseId: state.activeCaseId,
      cases: JSON.parse(JSON.stringify(state.cases)),
    };
    const others = state.manualSlots.filter((s) => s.slotId !== slotId);
    set({ manualSlots: [snapshot, ...others] });
    audioEngine.playSfx('folder');
    schedulePersist(get, set);
    get().pushToast({ title: `บันทึกช่อง "${label}" เรียบร้อยแล้ว`, tone: 'info' });
  },

  loadFromManualSlot: (slotId) => {
    const slot = get().manualSlots.find((s) => s.slotId === slotId);
    if (!slot) return;
    audioEngine.playSfx('folder');
    set({
      activeCaseId: slot.activeCaseId,
      cases: JSON.parse(JSON.stringify(slot.cases)),
      screen: slot.activeCaseId ? 'workspace' : 'headquarters',
    });
    schedulePersist(get, set);
    get().pushToast({ title: `โหลดบันทึก "${slot.label}" สำเร็จ`, tone: 'discovery' });
  },

  exportSaveJson: () => {
    const state = get();
    const payload: SaveFileExport = {
      schemaVersion: 1,
      app: 'THE_DETECTIVE_FILES',
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      activeCaseId: state.activeCaseId,
      cases: state.cases,
      manualSlots: state.manualSlots,
    };
    return JSON.stringify(payload, null, 2);
  },

  importSaveJson: (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson);
      const check = validateSaveFile(parsed);
      if (!check.valid) return { ok: false, error: check.error };
      const data = parsed as SaveFileExport;
      const mergedSettings = normalizeSettings(data.settings);
      applyDomPreferences(mergedSettings);
      set({
        settings: mergedSettings,
        activeCaseId: data.activeCaseId,
        cases: data.cases,
        manualSlots: data.manualSlots ?? [],
        lastSavedAt: data.exportedAt,
      });
      schedulePersist(get, set);
      get().pushToast({ title: 'นำเข้าไฟล์บันทึกการสืบสวนสำเร็จ!', tone: 'discovery' });
      return { ok: true };
    } catch {
      return { ok: false, error: 'ไม่สามารถอ่านรูปแบบ JSON ของไฟล์บันทึกได้' };
    }
  },

  wipeAllLocalSaves: async () => {
    await clearPersistedSave();
    applyDomPreferences(DEFAULT_SETTINGS);
    set({
      activeCaseId: null,
      cases: {},
      manualSlots: [],
      settings: DEFAULT_SETTINGS,
      screen: 'main-menu',
      lastSavedAt: null,
    });
  },

  pushToast: (notice) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...notice, id }] }));
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        get().dismissToast(id);
      }, 5200);
    }
  },

  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
});
