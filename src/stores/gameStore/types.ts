import type { StoreApi } from 'zustand';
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
} from '../../types/game';
import { PLAYABLE_CASES } from '../../data/cases';
import { ASHFORD_LOCATIONS } from '../../data/locations/ashfordCity';
import { audioEngine } from '../../services/audioEngine';
import {
  evaluateCaseResolution,
  getLocationInspectionForCase,
  verifyObraDinnBatch,
  verifyPuzzleAnswer,
} from '../../services/caseEngine';
import {
  clearPersistedSave,
  loadSavePayload,
  persistSavePayload,
  validateSaveFile,
} from '../../services/storageService';

export interface ToastNotice {
  id: string;
  title: string;
  description?: string;
  tone: 'discovery' | 'contradiction' | 'info' | 'warning';
}

export interface GameStoreState {
  hydrated: boolean;
  screen: AppScreen;
  activeCaseId: string | null;
  activeTab: WorkspaceTab;
  selectedEvidenceId: string | null;
  compareEvidenceId: string | null;
  activeDetectiveTurn: 'D1' | 'D2';
  pendingHandoffTo: 'D1' | 'D2' | null;
  settings: GameSettings;
  cases: Record<string, CaseProgressState>;
  manualSlots: SaveSlotSnapshot[];
  toasts: ToastNotice[];
  lastSavedAt: string | null;

  hydrate: () => Promise<void>;
  setScreen: (screen: AppScreen) => void;
  setActiveTab: (tab: WorkspaceTab) => void;
  setActiveDetectiveTurn: (who: 'D1' | 'D2') => void;
  confirmDetectiveHandoff: () => void;
  cancelDetectiveHandoff: () => void;
  openEvidenceViewer: (evidenceId: string | null) => void;
  setCompareEvidenceId: (evidenceId: string | null) => void;

  startOrContinueCase: (caseId: string, goToBriefing?: boolean) => void;
  resetCaseProgress: (caseId: string) => void;
  spendInvestigationHours: (hours: number, reason: string) => void;

  discoverEvidence: (evidenceIds: string[], reasonTitle?: string) => string[];
  markEvidenceExamined: (evidenceId: string) => void;

  visitLocation: (locationId: string) => void;
  inspectLocationPoint: (locationId: string, pointId: string) => string[];

  askInterrogationTopic: (characterId: string, topicId: string) => {
    newlyUnlockedEvidence: string[];
  };
  presentEvidenceToCharacter: (
    characterId: string,
    evidenceId: string
  ) => {
    matched: boolean;
    reaction: string;
    demeanorShift?: string;
    exposesContradiction?: boolean;
    newlyUnlockedEvidence: string[];
    mistakePenalty?: boolean;
    lawyeredUp?: boolean;
  };
  crossExamineTestimonyLine: (
    characterId: string,
    lineId: string,
    evidenceId: string
  ) => {
    success: boolean;
    reaction: string;
    isInnocentLie?: boolean;
    innocentLieReason?: string;
    contradictionSummary?: string;
    newlyUnlockedEvidence: string[];
    lawyeredUp?: boolean;
  };
  requestOfficialSummons: (characterId: string) => void;

  /** Deduction Space */
  combineEvidenceDeduction: (evIdA: string, evIdB: string) => {
    matched: boolean;
    deductionTitle?: string;
    deductionConclusion?: string;
  };

  solvePuzzle: (puzzleId: string, answer: string) => {
    correct: boolean;
    newlyUnlockedEvidence: string[];
  };

  revealHint: (hintId: string) => void;

  // Evidence Board actions
  addBoardCard: (card: Omit<BoardCardItem, 'id'>) => void;
  pinEvidenceToBoard: (evidenceId: string) => void;
  pinCharacterToBoard: (characterId: string) => void;
  moveBoardCard: (cardId: string, x: number, y: number) => void;
  updateBoardCard: (cardId: string, patch: Partial<BoardCardItem>) => void;
  removeBoardCard: (cardId: string) => void;
  addBoardConnection: (
    fromId: string,
    toId: string,
    type: BoardConnectionType,
    label: string
  ) => void;
  updateBoardConnection: (connId: string, patch: Partial<BoardConnection>) => void;
  removeBoardConnection: (connId: string) => void;
  autoLayoutBoard: () => void;

  // Timeline actions
  addTimelineEntry: (entry: Omit<TimelineEntry, 'id'>) => void;
  updateTimelineEntry: (id: string, patch: Partial<TimelineEntry>) => void;
  removeTimelineEntry: (id: string) => void;

  // Notebook actions
  addNotebookEntry: (entry: Omit<NotebookEntry, 'id' | 'updatedAt'>) => void;
  updateNotebookEntry: (id: string, patch: Partial<NotebookEntry>) => void;
  removeNotebookEntry: (id: string) => void;

  // Case Resolution (Standard + Obra Dinn + Reconstruction + Dual 2P)
  setResolutionDraftAnswer: (questionId: string, value: string | string[]) => void;
  setDetectiveStatementDraft: (text: string) => void;
  setObraDinnDraft: (slotId: string, value: string) => void;
  checkObraDinnBatch: () => { confirmedCount: number; message: string };
  setReconstructionAssignment: (assignmentId: string, zoneId: string) => void;
  setDualSubmissionStage: (
    stage: NonNullable<CaseProgressState['dualSubmissionStage']>
  ) => void;
  setDualDraftAnswer: (
    who: 'D1' | 'D2',
    questionId: string,
    value: string | string[]
  ) => void;
  mergeDualDraftsToJoint: () => void;
  submitCaseResolution: () => void;

  // Settings & Save management
  updateSettings: (patch: Partial<GameSettings>) => void;
  saveToManualSlot: (slotId: string, label: string) => void;
  loadFromManualSlot: (slotId: string) => void;
  exportSaveJson: () => string;
  importSaveJson: (rawJson: string) => { ok: boolean; error?: string };
  wipeAllLocalSaves: () => Promise<void>;

  pushToast: (notice: Omit<ToastNotice, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export type StoreSet = StoreApi<GameStoreState>['setState'];
export type StoreGet = StoreApi<GameStoreState>['getState'];
