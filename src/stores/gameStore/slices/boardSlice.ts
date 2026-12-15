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

export type BoardSlice = Pick<
  GameStoreState,
  'addBoardCard' | 'pinEvidenceToBoard' | 'pinCharacterToBoard' | 'moveBoardCard' | 'updateBoardCard' | 'removeBoardCard' | 'addBoardConnection' | 'updateBoardConnection' | 'removeBoardConnection' | 'autoLayoutBoard'
>;

export const createBoardSlice = (set: StoreSet, get: StoreGet): BoardSlice => ({
  // ======================== EVIDENCE BOARD ========================
  addBoardCard: (card) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    audioEngine.playSfx('pin');
    const newCard: BoardCardItem = {
      ...card,
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          boardCards: [...current.boardCards, newCard],
        },
      },
    });
    schedulePersist(get, set);
  },

  pinEvidenceToBoard: (evidenceId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    const ev = caseDef?.evidence.find((e) => e.id === evidenceId);
    if (!current || !ev) return;

    const already = current.boardCards.find((c) => c.kind === 'evidence' && c.refId === evidenceId);
    if (already) {
      get().pushToast({
        title: `${ev.code} อยู่บนกระดานหลักฐานแล้ว`,
        tone: 'info',
      });
      return;
    }

    const idx = current.boardCards.length;
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const colorMap = {
      physical: 'amber',
      documentary: 'paper',
      digital: 'navy',
      forensic: 'sage',
      testimonial: 'burgundy',
    } as const;

    get().addBoardCard({
      kind: 'evidence',
      refId: ev.id,
      title: `${ev.code} ${ev.title}`,
      subtitle: ev.summary.slice(0, 74) + (ev.summary.length > 74 ? '…' : ''),
      color: colorMap[ev.category],
      x: 90 + col * 290,
      y: 80 + row * 195,
      ownerTag: state.activeDetectiveTurn,
      groupTag: ev.category,
    });
    get().pushToast({
      title: `ปักหมุด ${ev.code} ลงกระดานหลักฐานแล้ว`,
      tone: 'info',
    });
  },

  pinCharacterToBoard: (characterId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    const ch = caseDef?.characters.find((c) => c.id === characterId);
    if (!current || !ch) return;

    const already = current.boardCards.find(
      (c) => c.kind === 'character' && c.refId === characterId
    );
    if (already) {
      get().pushToast({ title: `${ch.name} อยู่บนกระดานแล้ว`, tone: 'info' });
      return;
    }

    const idx = current.boardCards.length;
    get().addBoardCard({
      kind: 'character',
      refId: ch.id,
      title: ch.name,
      subtitle: `${ch.occupation} • อายุ ${ch.age}`,
      color: ch.isVictim ? 'burgundy' : 'navy',
      x: 120 + (idx % 4) * 290,
      y: 90 + Math.floor(idx / 4) * 195,
      ownerTag: state.activeDetectiveTurn,
      groupTag: 'บุคคล',
    });
  },

  moveBoardCard: (cardId, x, y) => {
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
          boardCards: current.boardCards.map((c) =>
            c.id === cardId ? { ...c, x: Math.max(16, Math.round(x)), y: Math.max(16, Math.round(y)) } : c
          ),
        },
      },
    });
    schedulePersist(get, set);
  },

  updateBoardCard: (cardId, patch) => {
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
          boardCards: current.boardCards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)),
        },
      },
    });
    schedulePersist(get, set);
  },

  removeBoardCard: (cardId) => {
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
          boardCards: current.boardCards.filter((c) => c.id !== cardId),
          boardConnections: current.boardConnections.filter(
            (cn) => cn.fromId !== cardId && cn.toId !== cardId
          ),
        },
      },
    });
    schedulePersist(get, set);
  },

  addBoardConnection: (fromId, toId, type, label) => {
    if (fromId === toId) return;
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    const dup = current.boardConnections.find(
      (cn) =>
        (cn.fromId === fromId && cn.toId === toId) || (cn.fromId === toId && cn.toId === fromId)
    );
    if (dup) return;

    audioEngine.playSfx('string');
    const conn: BoardConnection = {
      id: `conn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromId,
      toId,
      type,
      label,
    };
    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          boardConnections: [...current.boardConnections, conn],
        },
      },
    });

    // Auto-check Deduction Space when connecting two evidence cards on the corkboard!
    const fromCard = current.boardCards.find((c) => c.id === fromId);
    const toCard = current.boardCards.find((c) => c.id === toId);
    if (fromCard?.kind === 'evidence' && toCard?.kind === 'evidence' && fromCard.refId && toCard.refId) {
      get().combineEvidenceDeduction(fromCard.refId, toCard.refId);
    }

    schedulePersist(get, set);
  },

  updateBoardConnection: (connId, patch) => {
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
          boardConnections: current.boardConnections.map((c) =>
            c.id === connId ? { ...c, ...patch } : c
          ),
        },
      },
    });
    schedulePersist(get, set);
  },

  removeBoardConnection: (connId) => {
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
          boardConnections: current.boardConnections.filter((c) => c.id !== connId),
        },
      },
    });
    schedulePersist(get, set);
  },

  autoLayoutBoard: () => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    audioEngine.playSfx('paper');
    const sorted = [...current.boardCards].sort((a, b) => a.kind.localeCompare(b.kind));
    const laidOut = sorted.map((card, idx) => ({
      ...card,
      x: 70 + (idx % 4) * 305,
      y: 70 + Math.floor(idx / 4) * 210,
    }));

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          boardCards: laidOut,
        },
      },
    });
    schedulePersist(get, set);
  },
});
