import { create } from 'zustand';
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
} from '../types/game';
import { PLAYABLE_CASES } from '../data/cases';
import { ASHFORD_LOCATIONS } from '../data/locations/ashfordCity';
import { audioEngine } from '../services/audioEngine';
import {
  evaluateCaseResolution,
  getLocationInspectionForCase,
  verifyObraDinnBatch,
  verifyPuzzleAnswer,
} from '../services/caseEngine';
import {
  clearPersistedSave,
  loadSavePayload,
  persistSavePayload,
  validateSaveFile,
} from '../services/storageService';

export interface ToastNotice {
  id: string;
  title: string;
  description?: string;
  tone: 'discovery' | 'contradiction' | 'info' | 'warning';
}

const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.75,
  musicVolume: 0.48,
  sfxVolume: 0.72,
  ambienceVolume: 0.42,
  muted: false,
  textScale: 'normal',
  reducedMotion: false,
  detectiveOneName: 'นักสืบคนที่ 1',
  detectiveTwoName: 'นักสืบคนที่ 2',
  language: 'th',
  difficultyMode: 'detective',
  coopAsymmetricMode: false,
};

function createInitialCaseProgress(
  caseId: string,
  difficultyMode: DifficultyMode = 'detective'
): CaseProgressState {
  const caseDef = PLAYABLE_CASES[caseId];
  const initialEvidence = caseDef ? caseDef.evidence.filter((e) => e.initialDiscovered) : [];
  const initialEvidenceIds = initialEvidence.map((e) => e.id);

  const now = new Date().toISOString();

  // Dynamic starter Evidence Board cards tailored to ANY case (01–12)
  const victimOrLead = caseDef?.characters.find((c) => c.isVictim) ?? caseDef?.characters[0];
  const starterBoardCards: BoardCardItem[] = [];
  const starterConnections: BoardConnection[] = [];

  if (victimOrLead) {
    starterBoardCards.push({
      id: `card-lead-${victimOrLead.id}`,
      kind: 'character',
      refId: victimOrLead.id,
      title: `${victimOrLead.name} (${victimOrLead.isVictim ? 'ผู้เสียหาย/ศูนย์กลางคดี' : victimOrLead.role})`,
      subtitle: `${victimOrLead.occupation} • ${caseDef?.incidentDate ?? ''}`,
      color: 'burgundy',
      x: 420,
      y: 56,
      ownerTag: 'BOTH',
      groupTag: 'ศูนย์กลางคดี',
    });
  }

  const previewEvs = initialEvidence.slice(0, 3);
  const cardColors: BoardCardItem['color'][] = ['paper', 'amber', 'navy'];
  const xSlots = [100, 420, 740];
  previewEvs.forEach((ev, idx) => {
    starterBoardCards.push({
      id: `card-init-${ev.id}`,
      kind: 'evidence',
      refId: ev.id,
      title: `${ev.code} ${ev.title}`,
      subtitle: ev.summary.slice(0, 68) + (ev.summary.length > 68 ? '…' : ''),
      color: cardColors[idx % cardColors.length],
      x: xSlots[idx] ?? 100 + idx * 300,
      y: idx === 1 ? 250 : 225,
      ownerTag: idx % 2 === 0 ? 'D1' : 'D2',
      groupTag: ev.category,
    });
  });

  if (caseDef && difficultyMode === 'rookie') {
    starterBoardCards.push({
      id: `card-note-starter-${caseDef.id}`,
      kind: 'note',
      title: `ประเด็นสืบสวนเปิดแฟ้ม (${caseDef.caseNumber})`,
      noteBody:
        caseDef.investigationObjectives
          .slice(0, 3)
          .map((o, i) => `${i + 1}) ${o}`)
          .join('\n') + '\n\nลากการ์ดหรือกด "ปักหมุดหลักฐาน" เพื่อโยงเส้นด้ายร่วมกัน!',
      color: 'amber',
      x: 410,
      y: 440,
      ownerTag: 'BOTH',
      groupTag: 'สมมติฐาน',
    });
  }

  if (starterBoardCards.length >= 2) {
    starterConnections.push({
      id: `conn-init-1-${caseId}`,
      fromId: starterBoardCards[0].id,
      toId: starterBoardCards[1].id,
      type: 'timeline',
      label: 'เบาะแสตั้งต้นของคดี',
    });
  }

  const rawStarterTimeline = caseDef?.starterTimeline ?? [];
  const filteredTimeline =
    difficultyMode === 'rookie'
      ? rawStarterTimeline
      : rawStarterTimeline.filter((t) => t.reliability === 'verified');

  const starterTimeline: TimelineEntry[] =
    filteredTimeline.length > 0
      ? filteredTimeline.map((t, idx) => ({ ...t, id: `tl-init-${caseId}-${idx}` }))
      : [];

  const starterNotes: NotebookEntry[] =
    difficultyMode === 'rookie'
      ? [
          {
            id: `note-init-${caseId}`,
            title:
              caseDef?.starterNote?.title ??
              `บันทึกเปิดแฟ้ม ${caseDef?.caseNumber ?? ''}: ${caseDef?.title ?? ''}`,
            category: 'hypothesis',
            content:
              caseDef?.starterNote?.content ??
              `ภารกิจหลัก: ${caseDef?.investigationObjectives.join(' • ') ?? ''}`,
            linkedEvidenceIds: initialEvidenceIds.slice(0, 2),
            authorTag: 'BOTH',
            updatedAt: now,
            resolved: false,
          },
        ]
      : [];

  return {
    caseId,
    startedAt: now,
    lastPlayedAt: now,
    discoveredEvidenceIds: initialEvidenceIds,
    examinedEvidenceIds: [],
    visitedLocationIds: ['detective-agency'],
    completedInspectionPointIds: [],
    askedTopicIds: [],
    presentedEvidenceLog: {},
    exposedContradictions: [],
    solvedPuzzleIds: [],
    revealedHintIds: [],
    boardCards: starterBoardCards,
    boardConnections: starterConnections,
    timelineEntries: starterTimeline,
    notebookEntries: starterNotes,
    resolutionDraft: {},
    detectiveStatementDraft: '',
    closed: false,
    hoursUsed: 0,
    triggeredPressureEvents: [],
    witnessMistakes: {},
    witnessLawyeredIds: [],
    brokenTestimonyLineIds: [],
    unlockedDeductionIds: [],
    obraDinnDraft: {},
    confirmedObraDinnSlotIds: [],
    reconstructionDraft: {},
    dualDraftD1: {},
    dualDraftD2: {},
    dualSubmissionStage: 'joint',
  };
}

interface GameStoreState {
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

let saveTimer: number | null = null;

function schedulePersist(get: () => GameStoreState, set: (partial: Partial<GameStoreState>) => void) {
  if (typeof window === 'undefined') return;
  if (saveTimer !== null) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    const state = get();
    const now = new Date().toISOString();
    const payload: SaveFileExport = {
      schemaVersion: 1,
      app: 'THE_DETECTIVE_FILES',
      exportedAt: now,
      settings: state.settings,
      activeCaseId: state.activeCaseId,
      cases: state.cases,
      manualSlots: state.manualSlots,
    };
    persistSavePayload(payload).then(() => {
      set({ lastSavedAt: now });
    });
  }, 220);
}

function applyDomPreferences(settings: GameSettings) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.textScale = settings.textScale;
  document.documentElement.dataset.reducedMotion = String(settings.reducedMotion);
  audioEngine.updateSettings({
    masterVolume: settings.masterVolume,
    musicVolume: settings.musicVolume,
    sfxVolume: settings.sfxVolume,
    ambienceVolume: settings.ambienceVolume,
    muted: settings.muted,
  });
}

export const useGameStore = create<GameStoreState>((set, get) => ({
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
      const mergedSettings = { ...DEFAULT_SETTINGS, ...saved.settings };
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
    if (state.settings.coopAsymmetricMode && state.activeDetectiveTurn !== who) {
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

  startOrContinueCase: (caseId, goToBriefing = true) => {
    audioEngine.unlock();
    audioEngine.playSfx('folder');
    const state = get();
    const existing = state.cases[caseId];
    const progress = existing
      ? { ...existing, lastPlayedAt: new Date().toISOString() }
      : createInitialCaseProgress(caseId, state.settings.difficultyMode);

    set({
      activeCaseId: caseId,
      cases: { ...state.cases, [caseId]: progress },
      screen: goToBriefing ? 'case-briefing' : 'workspace',
      activeTab: 'board',
    });
    schedulePersist(get, set);
  },

  resetCaseProgress: (caseId) => {
    const fresh = createInitialCaseProgress(caseId, get().settings.difficultyMode);
    set((s) => ({
      cases: { ...s.cases, [caseId]: fresh },
      selectedEvidenceId: null,
      compareEvidenceId: null,
    }));
    schedulePersist(get, set);
    get().pushToast({
      title: 'รีเซ็ตแฟ้มคดีเรียบร้อยแล้ว',
      description: 'เริ่มการสืบสวนคดีนี้ใหม่ตั้งแต่ต้น',
      tone: 'info',
    });
  },

  spendInvestigationHours: (hours, _reason) => {
    const state = get();
    if (state.settings.difficultyMode !== 'inspector') return;
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current || current.closed) return;

    const prevHours = current.hoursUsed ?? 0;
    const nextHours = Math.min(24, prevHours + hours);
    const prevEvents = current.triggeredPressureEvents ?? [];
    const nextEvents = [...prevEvents];

    if (nextHours >= 8 && !nextEvents.includes('day2-superintendent')) {
      nextEvents.push('day2-superintendent');
      get().pushToast({
        title: 'เหตุการณ์กดดัน (วันที่ 2): ผู้กำกับการเร่งรัดจับกุม!',
        description:
          'ผู้กำกับการเตรียมออกหมายจับผู้ต้องสงสัยหลัก — เวลาสืบสวนเหลือ 16 ชั่วโมง กรุณาเร่งหาหลักฐานหักล้าง!',
        tone: 'warning',
      });
    }
    if (nextHours >= 16 && !nextEvents.includes('day3-shredding')) {
      nextEvents.push('day3-shredding');
      get().pushToast({
        title: 'เหตุการณ์กดดัน (วันที่ 3): คนร้ายเริ่มทำลายร่องรอย!',
        description:
          'สายข่าวแจ้งความเคลื่อนไหวผิดปกติในห้องเอกสาร — เหลือเวลาสืบสวนวันสุดท้าย (8 ชั่วโมง)!',
        tone: 'contradiction',
      });
    }

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          hoursUsed: nextHours,
          triggeredPressureEvents: nextEvents,
        },
      },
    });
    schedulePersist(get, set);
  },

  discoverEvidence: (evidenceIds, reasonTitle) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return [];
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    if (!current || !caseDef) return [];

    const existing = new Set(current.discoveredEvidenceIds);
    const newlyAdded = evidenceIds.filter((id) => !existing.has(id));
    if (newlyAdded.length === 0) return [];

    const updated: CaseProgressState = {
      ...current,
      lastPlayedAt: new Date().toISOString(),
      discoveredEvidenceIds: [...current.discoveredEvidenceIds, ...newlyAdded],
    };

    set({ cases: { ...state.cases, [caseId]: updated } });
    audioEngine.playSfx('discovery');
    schedulePersist(get, set);

    const names = newlyAdded
      .map((id) => caseDef.evidence.find((e) => e.id === id)?.title ?? id)
      .join(', ');

    get().pushToast({
      title: reasonTitle ?? `ค้นพบหลักฐานใหม่ (${newlyAdded.length} ชิ้น)`,
      description: names,
      tone: 'discovery',
    });
    return newlyAdded;
  },

  markEvidenceExamined: (evidenceId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current || current.examinedEvidenceIds.includes(evidenceId)) return;

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          examinedEvidenceIds: [...current.examinedEvidenceIds, evidenceId],
        },
      },
    });
    schedulePersist(get, set);
  },

  visitLocation: (locationId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current || current.visitedLocationIds.includes(locationId)) return;

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          lastPlayedAt: new Date().toISOString(),
          visitedLocationIds: [...current.visitedLocationIds, locationId],
        },
      },
    });
    schedulePersist(get, set);
  },

  inspectLocationPoint: (locationId, pointId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return [];
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    const loc = ASHFORD_LOCATIONS.find((l) => l.id === locationId);
    if (!current || !caseDef || !loc) return [];
    const locInfo = getLocationInspectionForCase(caseDef, loc);
    const point = locInfo.points.find((p) => p.id === pointId);
    if (!point) return [];

    const alreadyDone = current.completedInspectionPointIds.includes(pointId);
    const visited = current.visitedLocationIds.includes(locationId)
      ? current.visitedLocationIds
      : [...current.visitedLocationIds, locationId];

    if (!alreadyDone) {
      set({
        cases: {
          ...state.cases,
          [caseId]: {
            ...current,
            visitedLocationIds: visited,
            completedInspectionPointIds: [...current.completedInspectionPointIds, pointId],
          },
        },
      });
      get().spendInvestigationHours(2, `ลงพื้นที่ ${loc.name}`);
    }
    const unlocked = get().discoverEvidence(
      point.unlocksEvidenceIds,
      `ตรวจพื้นที่: ${loc.name}`
    );
    schedulePersist(get, set);
    return unlocked;
  },

  askInterrogationTopic: (characterId, topicId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return { newlyUnlockedEvidence: [] };
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    const char = caseDef?.characters.find((c) => c.id === characterId);
    const topic = char?.topics.find((t) => t.id === topicId);
    if (!current || !char || !topic) return { newlyUnlockedEvidence: [] };

    audioEngine.playSfx('paper');
    const wasAlreadyAsked = current.askedTopicIds.includes(topicId);
    const asked = wasAlreadyAsked
      ? current.askedTopicIds
      : [...current.askedTopicIds, topicId];

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          lastPlayedAt: new Date().toISOString(),
          askedTopicIds: asked,
        },
      },
    });

    if (!wasAlreadyAsked) {
      get().spendInvestigationHours(1, `สอบปากคำ ${char.name}`);
    }

    const newlyUnlockedEvidence = topic.unlocksEvidenceIds
      ? get().discoverEvidence(topic.unlocksEvidenceIds, `ได้หลักฐานจากการสอบปากคำ ${char.name}`)
      : [];

    schedulePersist(get, set);
    return { newlyUnlockedEvidence };
  },

  presentEvidenceToCharacter: (characterId, evidenceId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return { matched: false, reaction: '', newlyUnlockedEvidence: [] };
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    const char = caseDef?.characters.find((c) => c.id === characterId);
    if (!current || !char) return { matched: false, reaction: '', newlyUnlockedEvidence: [] };

    const lawyered = current.witnessLawyeredIds ?? [];
    if (lawyered.includes(characterId)) {
      return {
        matched: false,
        reaction: `${char.name} ปฏิเสธการตอบคำถามเพิ่มเติมจนกว่าจะมีหมายเรียกอย่างเป็นทางการจากสารวัตรเกรย์`,
        newlyUnlockedEvidence: [],
        lawyeredUp: true,
      };
    }

    const rule = char.evidenceReactions.find((r) => r.evidenceId === evidenceId);
    const prevLog = current.presentedEvidenceLog[characterId] ?? [];
    const isRepeat = prevLog.includes(evidenceId);
    const nextLog = isRepeat ? prevLog : [...prevLog, evidenceId];

    const nextContradictions =
      rule?.exposesContradiction &&
      rule.contradictionSummary &&
      !current.exposedContradictions.includes(rule.contradictionSummary)
        ? [...current.exposedContradictions, rule.contradictionSummary]
        : current.exposedContradictions;

    // Witness Cooperation Penalty on wrong evidence in Detective/Inspector modes
    const stakesEnabled = state.settings.difficultyMode !== 'rookie';
    const prevMistakes = { ...(current.witnessMistakes ?? {}) };
    let nextLawyered = [...lawyered];
    let mistakePenalty = false;
    let lawyeredUp = false;

    if (!rule && stakesEnabled && !isRepeat) {
      mistakePenalty = true;
      const newCount = (prevMistakes[characterId] ?? 0) + 1;
      prevMistakes[characterId] = newCount;
      if (newCount >= 3 && !nextLawyered.includes(characterId)) {
        nextLawyered.push(characterId);
        lawyeredUp = true;
      }
    }

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          lastPlayedAt: new Date().toISOString(),
          presentedEvidenceLog: {
            ...current.presentedEvidenceLog,
            [characterId]: nextLog,
          },
          exposedContradictions: nextContradictions,
          witnessMistakes: prevMistakes,
          witnessLawyeredIds: nextLawyered,
        },
      },
    });

    if (!isRepeat) {
      get().spendInvestigationHours(1, `ยื่นหลักฐานต่อ ${char.name}`);
    }

    if (rule?.exposesContradiction) {
      audioEngine.playSfx('contradiction');
      get().pushToast({
        title: `พบข้อขัดแย้งของ ${char.name}!`,
        description: rule.contradictionSummary,
        tone: 'contradiction',
      });
    } else if (lawyeredUp) {
      audioEngine.playSfx('contradiction');
      get().pushToast({
        title: `${char.name} ขอให้ทนายความเข้าร่วม!`,
        description:
          'ยื่นหลักฐานผิดพลาดครบ 3 ครั้ง พยานยุติการให้ปากคำชั่วคราว (ใช้หมายเรียกสารวัตรเกรย์เพื่อเปิดการสอบปากคำใหม่)',
        tone: 'warning',
      });
    } else if (mistakePenalty) {
      audioEngine.playSfx('click');
      const left = Math.max(0, 3 - (prevMistakes[characterId] ?? 0));
      get().pushToast({
        title: `${char.name} เริ่มไม่พอใจ! (เหลือความร่วมมือ ${left}/3)`,
        description: 'หลักฐานชิ้นนี้ไม่เกี่ยวข้องกับคำให้การ ระวังพยานจะขอเรียกทนายความ',
        tone: 'warning',
      });
    } else {
      audioEngine.playSfx('paper');
    }

    const newlyUnlockedEvidence = rule?.unlocksEvidenceIds
      ? get().discoverEvidence(rule.unlocksEvidenceIds, `หลักฐานใหม่จาก ${char.name}`)
      : [];

    schedulePersist(get, set);
    return {
      matched: Boolean(rule),
      reaction: rule ? rule.reaction : char.defaultFallbackReaction,
      demeanorShift: rule?.demeanorShift,
      exposesContradiction: rule?.exposesContradiction,
      newlyUnlockedEvidence,
      mistakePenalty,
      lawyeredUp,
    };
  },

  crossExamineTestimonyLine: (characterId, lineId, evidenceId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return { success: false, reaction: '', newlyUnlockedEvidence: [] };
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    const char = caseDef?.characters.find((c) => c.id === characterId);
    const line = char?.testimonyLines?.find((l) => l.id === lineId);
    if (!current || !char || !line) {
      return { success: false, reaction: '', newlyUnlockedEvidence: [] };
    }

    const lawyered = current.witnessLawyeredIds ?? [];
    if (lawyered.includes(characterId)) {
      return {
        success: false,
        reaction: `${char.name} ปฏิเสธการซักค้านจนกว่าทนายความหรือหมายเรียกอย่างเป็นทางการจะมาถึง`,
        newlyUnlockedEvidence: [],
        lawyeredUp: true,
      };
    }

    const isMatch = Boolean(line.contradictingEvidenceIds?.includes(evidenceId));
    if (isMatch) {
      audioEngine.playSfx('contradiction');
      const broken = current.brokenTestimonyLineIds ?? [];
      const nextBroken = broken.includes(lineId) ? broken : [...broken, lineId];
      const nextContradictions =
        line.contradictionSummary && !current.exposedContradictions.includes(line.contradictionSummary)
          ? [...current.exposedContradictions, line.contradictionSummary]
          : current.exposedContradictions;

      set({
        cases: {
          ...state.cases,
          [caseId]: {
            ...current,
            brokenTestimonyLineIds: nextBroken,
            exposedContradictions: nextContradictions,
            lastPlayedAt: new Date().toISOString(),
          },
        },
      });

      get().spendInvestigationHours(1, `ซักค้านคำให้การ ${char.name}`);
      get().pushToast({
        title: line.isInnocentLie
          ? `จับโกหก ${char.name} ได้! (ตรวจสอบว่าเป็นฆาตกรหรือไม่)`
          : `คัดค้านสำเร็จ! หักล้างคำให้การของ ${char.name}`,
        description: line.contradictionSummary,
        tone: 'contradiction',
      });

      const newlyUnlockedEvidence = line.unlocksEvidenceIds
        ? get().discoverEvidence(line.unlocksEvidenceIds, `เปิดโปงหลักฐานจาก ${char.name}`)
        : [];
      schedulePersist(get, set);
      return {
        success: true,
        reaction: line.contradictionReaction ?? 'คำให้การนี้ขัดแย้งกับหลักฐานอย่างชัดเจน!',
        isInnocentLie: line.isInnocentLie,
        innocentLieReason: line.innocentLieReason,
        contradictionSummary: line.contradictionSummary,
        newlyUnlockedEvidence,
      };
    }

    // Wrong line or wrong evidence → Witness cooperation strike!
    const stakesEnabled = state.settings.difficultyMode !== 'rookie';
    const prevMistakes = { ...(current.witnessMistakes ?? {}) };
    const nextLawyered = [...lawyered];
    let lawyeredUp = false;

    if (stakesEnabled) {
      const nextCount = (prevMistakes[characterId] ?? 0) + 1;
      prevMistakes[characterId] = nextCount;
      if (nextCount >= 3 && !nextLawyered.includes(characterId)) {
        nextLawyered.push(characterId);
        lawyeredUp = true;
      }
      set({
        cases: {
          ...state.cases,
          [caseId]: {
            ...current,
            witnessMistakes: prevMistakes,
            witnessLawyeredIds: nextLawyered,
          },
        },
      });
    }

    audioEngine.playSfx('click');
    const left = Math.max(0, 3 - (prevMistakes[characterId] ?? 0));
    get().pushToast({
      title: lawyeredUp
        ? `${char.name} ขอเรียกทนายความทันที!`
        : `คำคัดค้านไม่ตรงประเด็น (เหลือความร่วมมือ ${left}/3)`,
      description: 'ประโยคที่เลือกหรือหลักฐานที่ยื่นยังไม่ขัดแย้งกันโดยตรง',
      tone: 'warning',
    });
    schedulePersist(get, set);
    return {
      success: false,
      reaction: `“${char.defaultFallbackReaction}”`,
      newlyUnlockedEvidence: [],
      lawyeredUp,
    };
  },

  requestOfficialSummons: (characterId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current) return;

    audioEngine.playSfx('folder');
    const nextMistakes = { ...(current.witnessMistakes ?? {}), [characterId]: 1 };
    const nextLawyered = (current.witnessLawyeredIds ?? []).filter((id) => id !== characterId);
    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          witnessMistakes: nextMistakes,
          witnessLawyeredIds: nextLawyered,
        },
      },
    });
    get().spendInvestigationHours(2, 'ขอหมายเรียกพยานผ่านสารวัตรเกรย์');
    get().pushToast({
      title: 'สารวัตรเกรย์ออกหมายเรียกสอบปากคำเพิ่มเติมแล้ว',
      description: 'พยานกลับมาให้การต่อได้อีกครั้ง (เหลือความร่วมมือ 2/3)',
      tone: 'info',
    });
    schedulePersist(get, set);
  },

  combineEvidenceDeduction: (evIdA, evIdB) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId || evIdA === evIdB) return { matched: false };
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    if (!current || !caseDef?.deductions) return { matched: false };

    const rule = caseDef.deductions.find(
      (d) =>
        (d.evidenceIds[0] === evIdA && d.evidenceIds[1] === evIdB) ||
        (d.evidenceIds[0] === evIdB && d.evidenceIds[1] === evIdA)
    );
    if (!rule) return { matched: false };

    const existing = current.unlockedDeductionIds ?? [];
    if (!existing.includes(rule.id)) {
      audioEngine.playSfx('unlock');
      set({
        cases: {
          ...state.cases,
          [caseId]: {
            ...current,
            unlockedDeductionIds: [...existing, rule.id],
          },
        },
      });
      get().pushToast({
        title: `ปลดล็อกข้อสรุปอนุมานใหม่: ${rule.title}`,
        description: rule.conclusion,
        tone: 'discovery',
      });
      schedulePersist(get, set);
    }
    return {
      matched: true,
      deductionTitle: rule.title,
      deductionConclusion: rule.conclusion,
    };
  },

  solvePuzzle: (puzzleId, answer) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return { correct: false, newlyUnlockedEvidence: [] };
    const current = state.cases[caseId];
    const caseDef = PLAYABLE_CASES[caseId];
    const puzzle = caseDef?.puzzles.find((p) => p.id === puzzleId);
    if (!current || !puzzle) return { correct: false, newlyUnlockedEvidence: [] };

    const correct = verifyPuzzleAnswer(puzzle, answer);
    if (!correct) {
      audioEngine.playSfx('click');
      return { correct: false, newlyUnlockedEvidence: [] };
    }

    audioEngine.playSfx('unlock');
    const solved = current.solvedPuzzleIds.includes(puzzleId)
      ? current.solvedPuzzleIds
      : [...current.solvedPuzzleIds, puzzleId];

    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          lastPlayedAt: new Date().toISOString(),
          solvedPuzzleIds: solved,
        },
      },
    });

    const newlyUnlockedEvidence = puzzle.unlocksEvidenceIds.length
      ? get().discoverEvidence(puzzle.unlocksEvidenceIds, `ไขปริศนาสำเร็จ: ${puzzle.title}`)
      : [];

    if (newlyUnlockedEvidence.length === 0) {
      get().pushToast({
        title: `ไขปริศนาสำเร็จ: ${puzzle.title}`,
        description: 'บันทึกผลวิเคราะห์ลงแฟ้มคดีแล้ว',
        tone: 'discovery',
      });
    }

    schedulePersist(get, set);
    return { correct: true, newlyUnlockedEvidence };
  },

  revealHint: (hintId) => {
    const state = get();
    const caseId = state.activeCaseId;
    if (!caseId) return;
    const current = state.cases[caseId];
    if (!current || current.revealedHintIds.includes(hintId)) return;

    audioEngine.playSfx('paper');
    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          revealedHintIds: [...current.revealedHintIds, hintId],
        },
      },
    });
    schedulePersist(get, set);
  },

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
      const mergedSettings = { ...DEFAULT_SETTINGS, ...data.settings };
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
}));
