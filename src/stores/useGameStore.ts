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
import { PLAYABLE_CASES } from '../data/cases/case01';
import { ASHFORD_LOCATIONS } from '../data/locations/ashfordCity';
import { audioEngine } from '../services/audioEngine';
import { evaluateCaseResolution, verifyPuzzleAnswer } from '../services/caseEngine';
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
  const initialEvidenceIds = caseDef
    ? caseDef.evidence.filter((e) => e.initialDiscovered).map((e) => e.id)
    : [];

  const now = new Date().toISOString();

  // Seed initial Evidence Board with core dossier cards so 2 players immediately feel at home
  const starterBoardCards: BoardCardItem[] = [
    {
      id: 'card-victim-edward',
      kind: 'character',
      refId: 'edward',
      title: 'เอ็ดเวิร์ด แบล็กวูด (ผู้เสียชีวิต)',
      subtitle: 'พบศพในห้องทำงานชั้น 2 • 23:22 น.',
      color: 'burgundy',
      x: 420,
      y: 60,
      ownerTag: 'BOTH',
      groupTag: 'ศูนย์กลางคดี',
    },
    {
      id: 'card-ev-01-01',
      kind: 'evidence',
      refId: 'EV-01-01',
      title: 'EV-01-01 ภาพถ่ายห้องทำงาน',
      subtitle: 'ห้องปิดตาย • พรมเปียกใต้หิ้งหนังสือ',
      color: 'paper',
      x: 110,
      y: 230,
      ownerTag: 'D1',
      groupTag: 'สถานที่เกิดเหตุ',
    },
    {
      id: 'card-ev-01-03',
      kind: 'evidence',
      refId: 'EV-01-03',
      title: 'EV-01-03 นาฬิกาแตก (22:45 น.)',
      subtitle: 'มีรอยแหนบขีดบนเข็มนาที!',
      color: 'amber',
      x: 420,
      y: 260,
      ownerTag: 'D2',
      groupTag: 'ไทม์ไลน์',
    },
    {
      id: 'card-ev-01-21',
      kind: 'evidence',
      refId: 'EV-01-21',
      title: 'EV-01-21 ผลชันสูตร (34.1°C)',
      subtitle: 'ชี้เวลาตายจริง 21:30–22:00 น.',
      color: 'navy',
      x: 740,
      y: 230,
      ownerTag: 'D1',
      groupTag: 'นิติเวช',
    },
    {
      id: 'card-note-starter',
      kind: 'note',
      title: 'คำถามเปิดประเด็นของคู่หู',
      noteBody:
        '1) นาฬิกาหยุด 22:45 น. ขัดกับอุณหภูมิศพ 34.1°C!\n2) ประตูล็อกจากด้านในได้อย่างไร และทำไมมีเสียงดังตอน 23:15 น.?\n3) ลากการ์ดหรือกด "ปักหมุดหลักฐาน" เพื่อเชื่อมเส้นด้ายร่วมกัน!',
      color: 'amber',
      x: 410,
      y: 440,
      ownerTag: 'BOTH',
      groupTag: 'สมมติฐาน',
    },
  ];

  const starterConnections: BoardConnection[] = [
    {
      id: 'conn-starter-1',
      fromId: 'card-ev-01-03',
      toId: 'card-ev-01-21',
      type: 'contradicts',
      label: 'เวลา 22:45 ขัดกับผลชันสูตร 34.1°C!',
    },
    {
      id: 'conn-starter-2',
      fromId: 'card-victim-edward',
      toId: 'card-ev-01-01',
      type: 'timeline',
      label: 'จุดพบศพชั้น 2',
    },
  ];

  const starterTimeline: TimelineEntry[] = [
    {
      id: 'tl-init-1',
      date: '10 พ.ย. 1994',
      time: '19:30',
      title: 'มื้อค่ำตระกูลแบล็กวูด — เอ็ดเวิร์ดทะเลาะกับจูเลียน',
      location: 'ห้องอาหาร คฤหาสน์แบล็กวูด',
      characters: 'เอ็ดเวิร์ด, เอเลนอร์, จูเลียน, ดร.เครน, คลาร่า',
      source: 'EV-01-25 / คำให้การเบื้องต้น',
      reliability: 'verified',
      notes: 'เอ็ดเวิร์ดโกรธเรื่องบัญชีบริษัทและขู่ตัดสิทธิ์จูเลียน',
      ownerTag: 'BOTH',
    },
    {
      id: 'tl-init-2',
      date: '10 พ.ย. 1994',
      time: '20:04',
      title: 'จูเลียนขับรถออกจากคฤหาสน์',
      location: 'ประตูรั้วคฤหาสน์แบล็กวูด',
      characters: 'จูเลียน แบล็กวูด',
      source: 'EV-01-17 (CCTV ประตูรั้ว)',
      reliability: 'verified',
      notes: 'บันทึกภาพจากกล้องประตูรั้วชัดเจน',
      ownerTag: 'D1',
    },
    {
      id: 'tl-init-3',
      date: '10 พ.ย. 1994',
      time: '22:45',
      title: 'เข็มนาฬิกาตั้งโต๊ะหยุดเดิน (ต้องตรวจสอบ!)',
      location: 'ห้องทำงานชั้น 2',
      characters: 'ไม่ทราบผู้เกี่ยวข้อง',
      source: 'EV-01-03 (นาฬิกาแตก)',
      reliability: 'contradicted',
      notes: 'ขัดแย้งกับอุณหภูมิศพ 34.1°C ตอน 00:30 น. และมีรอยแหนบขีดบนเข็มนาที',
      ownerTag: 'D2',
    },
    {
      id: 'tl-init-4',
      date: '10 พ.ย. 1994',
      time: '23:15',
      title: 'ได้ยินเสียงของหนักตกโครมในห้องทำงานที่ล็อกอยู่',
      location: 'หน้าห้องทำงานชั้น 2',
      characters: 'ดร.เครน, พ่อบ้านเฮนรี',
      source: 'EV-01-25 (รายงานตำรวจ)',
      reliability: 'verified',
      notes: 'พังประตูเข้าไปพบศพเวลา 23:22 น. ร่วมกับจูเลียน',
      ownerTag: 'BOTH',
    },
  ];

  const starterNotes: NotebookEntry[] = [
    {
      id: 'note-init-1',
      title: 'ข้อสงสัยแรก: ความขัดแย้งระหว่างนาฬิกา 22:45 น. กับรายงานชันสูตร',
      category: 'contradiction',
      content:
        'รายงานชันสูตร (EV-01-21) ระบุอุณหภูมิศพตอน 00:30 น. อยู่ที่ 34.1°C ซึ่งหมายความว่าเอ็ดเวิร์ดน่าจะเสียชีวิตช่วง 21:30–22:00 น. ไม่ใช่ 22:45 น. ต้องไปลงพื้นที่หาหลักฐานยืนยันเวลาเสียชีวิตที่แท้จริง!',
      linkedEvidenceIds: ['EV-01-03', 'EV-01-21'],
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
    const loc = ASHFORD_LOCATIONS.find((l) => l.id === locationId);
    const point = loc?.inspectionPoints?.find((p) => p.id === pointId);
    if (!current || !loc || !point) return [];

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
