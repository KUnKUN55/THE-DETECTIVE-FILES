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
import type { GameStoreState } from './types';

export const DEFAULT_SETTINGS: GameSettings = {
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
  investigationMode: 'full-coop',
  campaignFreePlay: false,
};

/**
 * Migrates older saves that stored `coopAsymmetricMode: boolean` into
 * `investigationMode: 'full-coop' | 'asymmetric' | 'physical'` and drops the legacy key.
 */
export function normalizeSettings(raw: unknown): GameSettings {
  const input = (raw && typeof raw === 'object' ? { ...(raw as Record<string, unknown>) } : {}) as Record<
    string,
    unknown
  >;
  const legacyAsym = input.coopAsymmetricMode;
  delete input.coopAsymmetricMode;

  let investigationMode = input.investigationMode;
  if (
    investigationMode !== 'full-coop' &&
    investigationMode !== 'asymmetric' &&
    investigationMode !== 'physical'
  ) {
    investigationMode = legacyAsym === true ? 'asymmetric' : DEFAULT_SETTINGS.investigationMode;
  }

  return {
    ...DEFAULT_SETTINGS,
    ...(input as Partial<GameSettings>),
    investigationMode: investigationMode as GameSettings['investigationMode'],
  };
}

export function createInitialCaseProgress(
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

let saveTimer: number | null = null;

export function schedulePersist(get: () => GameStoreState, set: (partial: Partial<GameStoreState>) => void) {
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

export function applyDomPreferences(settings: GameSettings) {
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
