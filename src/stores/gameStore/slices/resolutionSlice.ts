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

export type ResolutionSlice = Pick<
  GameStoreState,
  'setResolutionDraftAnswer' | 'setDetectiveStatementDraft' | 'setObraDinnDraft' | 'checkObraDinnBatch' | 'setReconstructionAssignment' | 'setDualSubmissionStage' | 'setDualDraftAnswer' | 'mergeDualDraftsToJoint' | 'submitCaseResolution'
>;

export const createResolutionSlice = (set: StoreSet, get: StoreGet): ResolutionSlice => ({
  // ======================== RESOLUTION ========================
  setResolutionDraftAnswer: (questionId, value) => {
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
          resolutionDraft: { ...current.resolutionDraft, [questionId]: value },
        },
      },
    });
    schedulePersist(get, set);
  },

  setDetectiveStatementDraft: (text) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    set({
      cases: {
        ...state.cases,
        [caseId]: { ...current, detectiveStatementDraft: text },
      },
    });
    schedulePersist(get, set);
  },

  setObraDinnDraft: (slotId, value) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;
    if ((current.confirmedObraDinnSlotIds ?? []).includes(slotId)) return;

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          obraDinnDraft: { ...(current.obraDinnDraft ?? {}), [slotId]: value },
        },
      },
    });
    schedulePersist(get, set);
  },

  checkObraDinnBatch: () => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return { confirmedCount: 0, message: '' };
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    if (!current || !caseDef) return { confirmedCount: 0, message: '' };

    const already = current.confirmedObraDinnSlotIds ?? [];
    const { newlyConfirmedIds, remainingNeeded } = verifyObraDinnBatch(
      caseDef,
      current.obraDinnDraft ?? {},
      already
    );

    if (newlyConfirmedIds.length > 0) {
      audioEngine.playSfx('unlock');
      const nextConfirmed = [...already, ...newlyConfirmedIds];
      set({
        cases: {
          ...state.cases,
          [caseId]: {
            ...current,
            confirmedObraDinnSlotIds: nextConfirmed,
          },
        },
      });
      const msg = `ยืนยันถูกต้องพร้อมกัน ${newlyConfirmedIds.length} ช่อง! ถูกล็อกเป็นข้อเท็จจริงแล้ว`;
      get().pushToast({ title: 'Obra Dinn Deduction Verified!', description: msg, tone: 'discovery' });
      schedulePersist(get, set);
      return { confirmedCount: newlyConfirmedIds.length, message: msg };
    }

    audioEngine.playSfx('click');
    const msg = `ยังไม่ครบ ${remainingNeeded} ช่องที่ถูกต้องพร้อมกัน — ระบบจะไม่เฉลยรายช่องเพื่อป้องกันการเดาสุ่ม`;
    return { confirmedCount: 0, message: msg };
  },

  setReconstructionAssignment: (assignmentId, zoneId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    audioEngine.playSfx('pin');
    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          reconstructionDraft: { ...(current.reconstructionDraft ?? {}), [assignmentId]: zoneId },
        },
      },
    });
    schedulePersist(get, set);
  },

  setDualSubmissionStage: (stage) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    audioEngine.playSfx('folder');
    set({
      cases: {
        ...state.cases,
        [caseId]: { ...current, dualSubmissionStage: stage },
      },
    });
    schedulePersist(get, set);
  },

  setDualDraftAnswer: (who, questionId, value) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    const patch =
      who === 'D1'
        ? { dualDraftD1: { ...(current.dualDraftD1 ?? {}), [questionId]: value } }
        : { dualDraftD2: { ...(current.dualDraftD2 ?? {}), [questionId]: value } };

    set({
      cases: {
        ...state.cases,
        [caseId]: { ...current, ...patch },
      },
    });
    schedulePersist(get, set);
  },

  mergeDualDraftsToJoint: () => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    const d1 = current.dualDraftD1 ?? {};
    const d2 = current.dualDraftD2 ?? {};
    const merged: Record<string, string | string[]> = { ...current.resolutionDraft };
    for (const key of Object.keys({ ...d1, ...d2 })) {
      if (JSON.stringify(d1[key]) === JSON.stringify(d2[key]) && d1[key] !== undefined) {
        merged[key] = d1[key];
      } else if (d1[key] !== undefined) {
        merged[key] = d1[key];
      } else if (d2[key] !== undefined) {
        merged[key] = d2[key];
      }
    }

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          resolutionDraft: merged,
          dualSubmissionStage: 'joint',
        },
      },
    });
    get().pushToast({
      title: 'รวมคำตอบของคู่หูลงแบบฟอร์มร่วมแล้ว',
      description: 'ตรวจสอบข้อที่เห็นต่างกันก่อนกดยื่นรายงานปิดคดีขั้นสุดท้าย',
      tone: 'info',
    });
    schedulePersist(get, set);
  },

  submitCaseResolution: () => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    if (!current || !caseDef) return;

    const result = evaluateCaseResolution(
      caseDef,
      current,
      current.resolutionDraft,
      current.detectiveStatementDraft
    );

    audioEngine.setScene('resolution');
    audioEngine.playSfx('discovery');

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          submittedResolution: result,
          closed: true,
          lastPlayedAt: new Date().toISOString(),
        },
      },
    });
    schedulePersist(get, set);
  },
});
