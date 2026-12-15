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
import { CAMPAIGN_ORDER, PLAYABLE_CASES } from '../../../data/cases';
import { ASHFORD_LOCATIONS } from '../../../data/locations/ashfordCity';
import { audioEngine } from '../../../services/audioEngine';
import {
  evaluateCaseResolution,
  getCaseLockStatus,
  getDuePressureEvents,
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

export type CaseSlice = Pick<
  GameStoreState,
  'startOrContinueCase' | 'resetCaseProgress' | 'spendInvestigationHours' | 'discoverEvidence' | 'markEvidenceExamined' | 'visitLocation' | 'inspectLocationPoint' | 'askInterrogationTopic' | 'presentEvidenceToCharacter' | 'crossExamineTestimonyLine' | 'requestOfficialSummons' | 'combineEvidenceDeduction' | 'solvePuzzle' | 'revealHint'
>;

export const createCaseSlice = (set: StoreSet, get: StoreGet): CaseSlice => ({
  startOrContinueCase: (caseId, goToBriefing = true) => {
    audioEngine.unlock();
    const state = get();
    const lock = getCaseLockStatus(caseId, CAMPAIGN_ORDER, state.cases, state.settings.campaignFreePlay);
    if (!lock.unlocked) {
      const required = lock.requiredCaseId ? PLAYABLE_CASES[lock.requiredCaseId] : undefined;
      get().pushToast({
        title: 'แฟ้มคดียังถูกปิดผนึก',
        description: required
          ? `ต้องปิดคดี ${required.caseNumber} "${required.title}" ก่อน หรือเปิดโหมดเล่นอิสระในหน้าตั้งค่า`
          : 'ไม่พบแฟ้มคดีนี้ในแคมเปญ',
        tone: 'warning',
      });
      return;
    }
    audioEngine.playSfx('folder');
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

    const caseDef = PLAYABLE_CASES[caseId];
    const due = caseDef ? getDuePressureEvents(caseDef, nextHours, prevEvents) : [];
    for (const event of due) {
      nextEvents.push(event.id);
      get().pushToast({ title: event.title, description: event.description, tone: event.tone });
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
});
