import { create } from 'zustand';
import {
  AppScreen,
  BoardCardItem,
  BoardConnection,
  BoardConnectionType,
  CaseProgressState,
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
};

function createInitialCaseProgress(caseId: string): CaseProgressState {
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

  if (caseDef) {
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
  if (starterBoardCards.length >= 4) {
    starterConnections.push({
      id: `conn-init-2-${caseId}`,
      fromId: starterBoardCards[2].id,
      toId: starterBoardCards[3].id,
      type: 'contradicts',
      label: 'ตรวจหาความขัดแย้ง!',
    });
  }

  const starterTimeline: TimelineEntry[] = caseDef?.starterTimeline
    ? caseDef.starterTimeline.map((t, idx) => ({ ...t, id: `tl-init-${caseId}-${idx}` }))
    : [
        {
          id: `tl-init-${caseId}-0`,
          date: caseDef?.incidentDate ?? 'พ.ย. 1994',
          time: '00:00',
          title: `เกิดเหตุการณ์หลัก — ${caseDef?.title ?? ''}`,
          location: caseDef?.primaryLocationLabel ?? 'Ashford City',
          characters: caseDef?.victimName ?? 'บุคคลที่เกี่ยวข้อง',
          source: 'แฟ้มมอบหมายคดีเริ่มต้น',
          reliability: 'unverified',
          notes: caseDef?.briefingSummary ?? '',
          ownerTag: 'BOTH',
        },
      ];

  const starterNotes: NotebookEntry[] = [
    {
      id: `note-init-${caseId}`,
      title: caseDef?.starterNote?.title ?? `บันทึกเปิดแฟ้ม ${caseDef?.caseNumber ?? ''}: ${caseDef?.title ?? ''}`,
      category: 'hypothesis',
      content:
        caseDef?.starterNote?.content ??
        `ภารกิจหลัก: ${caseDef?.investigationObjectives.join(' • ') ?? ''}`,
      linkedEvidenceIds: initialEvidenceIds.slice(0, 2),
      authorTag: 'BOTH',
      updatedAt: now,
      resolved: false,
    },
  ];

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
  settings: GameSettings;
  cases: Record<string, CaseProgressState>;
  manualSlots: SaveSlotSnapshot[];
  toasts: ToastNotice[];
  lastSavedAt: string | null;

  hydrate: () => Promise<void>;
  setScreen: (screen: AppScreen) => void;
  setActiveTab: (tab: WorkspaceTab) => void;
  setActiveDetectiveTurn: (who: 'D1' | 'D2') => void;
  openEvidenceViewer: (evidenceId: string | null) => void;
  setCompareEvidenceId: (evidenceId: string | null) => void;

  startOrContinueCase: (caseId: string, goToBriefing?: boolean) => void;
  resetCaseProgress: (caseId: string) => void;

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

  // Case Resolution
  setResolutionDraftAnswer: (questionId: string, value: string | string[]) => void;
  setDetectiveStatementDraft: (text: string) => void;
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
    set({ activeDetectiveTurn: who });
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
      : createInitialCaseProgress(caseId);

    set({
      activeCaseId: caseId,
      cases: { ...state.cases, [caseId]: progress },
      screen: goToBriefing ? 'case-briefing' : 'workspace',
      activeTab: 'board',
    });
    schedulePersist(get, set);
  },

  resetCaseProgress: (caseId) => {
    const fresh = createInitialCaseProgress(caseId);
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
    const asked = current.askedTopicIds.includes(topicId)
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

    const rule = char.evidenceReactions.find((r) => r.evidenceId === evidenceId);
    const prevLog = current.presentedEvidenceLog[characterId] ?? [];
    const nextLog = prevLog.includes(evidenceId) ? prevLog : [...prevLog, evidenceId];

    const nextContradictions =
      rule?.exposesContradiction &&
      rule.contradictionSummary &&
      !current.exposedContradictions.includes(rule.contradictionSummary)
        ? [...current.exposedContradictions, rule.contradictionSummary]
        : current.exposedContradictions;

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
        },
      },
    });

    if (rule?.exposesContradiction) {
      audioEngine.playSfx('contradiction');
      get().pushToast({
        title: `พบข้อขัดแย้งของ ${char.name}!`,
        description: rule.contradictionSummary,
        tone: 'contradiction',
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
