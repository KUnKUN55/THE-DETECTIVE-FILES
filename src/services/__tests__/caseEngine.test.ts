import { describe, expect, it } from 'vitest';
import { ALL_CASES_LIST, PLAYABLE_CASES, getNextCaseId } from '../../data/cases';
import { CASE_01_LOCKED_ROOM } from '../../data/cases/case01';
import { ASHFORD_LOCATIONS } from '../../data/locations/ashfordCity';
import { CAMPAIGN_CASE_LIST } from '../../data/campaigns/ashfordFiles';
import {
  evaluateCaseResolution,
  getResolutionUnlockStatus,
  normalizeAnswer,
  validateCaseContent,
  verifyObraDinnBatch,
  verifyPuzzleAnswer,
} from '../caseEngine';
import { validateSaveFile } from '../storageService';
import { CaseProgressState } from '../../types/game';
import { SIGNATURE_PORTRAITS } from '../../utils/portraitCatalog';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function decodeCaesarShift3(cipher: string): string {
  return cipher
    .toUpperCase()
    .split('')
    .map((ch) => {
      const idx = ALPHABET.indexOf(ch);
      return idx === -1 ? ch : ALPHABET[(idx - 3 + 26) % 26];
    })
    .join('');
}

describe('THE DETECTIVE FILES — Full 12-Case Campaign Automated QA', () => {
  it('ships all 12 playable main cases, 25 canonical Ashford City locations, 250+ evidence items, and 100% real .jpg portraits', () => {
    expect(ALL_CASES_LIST.length).toBe(12);
    expect(CAMPAIGN_CASE_LIST.length).toBe(12);
    expect(ASHFORD_LOCATIONS.length).toBeGreaterThanOrEqual(25);

    const uniqueLocIds = new Set(ASHFORD_LOCATIONS.map((l) => l.id));
    expect(uniqueLocIds.size).toBe(ASHFORD_LOCATIONS.length);

    const totalEvidence = ALL_CASES_LIST.reduce((sum, c) => sum + c.evidence.length, 0);
    expect(totalEvidence).toBeGreaterThanOrEqual(250);

    for (const overview of CAMPAIGN_CASE_LIST) {
      expect(overview.status).toBe('playable');
      expect(PLAYABLE_CASES[overview.id]).toBeDefined();
    }

    // Every character across all 12 cases uses a real photographic .jpg portrait (zero SVG placeholders)
    for (const c of ALL_CASES_LIST) {
      for (const ch of c.characters) {
        expect(ch.portrait).toMatch(/^\/images\/portrait-.*\.jpg$/);
      }
    }

    expect(getNextCaseId('case-01-locked-room')).toBe('case-02-missing-letter');
    expect(getNextCaseId('case-11-connection')).toBe('case-12-final-truth');
    expect(getNextCaseId('case-12-final-truth')).toBeNull();
  });

  it('keeps portraits consistent: unique per case, stable per person, signature faces never reused', () => {
    const signatureOwners = new Map<string, Set<string>>();
    const portraitByPerson = new Map<string, Set<string>>();
    const signatureFiles = new Set<string>(Object.values(SIGNATURE_PORTRAITS));

    for (const c of ALL_CASES_LIST) {
      const inCase = c.characters.map((ch) => ch.portrait);
      expect(new Set(inCase).size, `${c.caseNumber} reuses a portrait`).toBe(inCase.length);

      for (const ch of c.characters) {
        if (!portraitByPerson.has(ch.englishName)) portraitByPerson.set(ch.englishName, new Set());
        portraitByPerson.get(ch.englishName)!.add(ch.portrait);
        if (signatureFiles.has(ch.portrait)) {
          if (!signatureOwners.has(ch.portrait)) signatureOwners.set(ch.portrait, new Set());
          signatureOwners.get(ch.portrait)!.add(ch.englishName);
        }
      }
    }

    for (const [person, files] of portraitByPerson) {
      expect([...files], `${person} changes portrait between cases`).toHaveLength(1);
    }
    for (const [file, owners] of signatureOwners) {
      expect([...owners], `${file} is shared by different people`).toHaveLength(1);
    }
  });

  it('enforces Case Resolution lock gate and Obra Dinn batch-of-3 verification', () => {
    const partialProgress: CaseProgressState = {
      caseId: CASE_01_LOCKED_ROOM.id,
      startedAt: new Date().toISOString(),
      lastPlayedAt: new Date().toISOString(),
      discoveredEvidenceIds: CASE_01_LOCKED_ROOM.evidence.slice(0, 9).map((e) => e.id),
      examinedEvidenceIds: [],
      visitedLocationIds: [],
      completedInspectionPointIds: [],
      askedTopicIds: [],
      presentedEvidenceLog: {},
      exposedContradictions: [],
      solvedPuzzleIds: [],
      revealedHintIds: [],
      boardCards: [],
      boardConnections: [],
      timelineEntries: [],
      notebookEntries: [],
      resolutionDraft: {},
      detectiveStatementDraft: '',
      closed: false,
    };

    expect(getResolutionUnlockStatus(CASE_01_LOCKED_ROOM, partialProgress).unlocked).toBe(false);

    const unlockedByEvidence = {
      ...partialProgress,
      discoveredEvidenceIds: CASE_01_LOCKED_ROOM.evidence.slice(0, 20).map((e) => e.id),
    };
    expect(getResolutionUnlockStatus(CASE_01_LOCKED_ROOM, unlockedByEvidence).unlocked).toBe(true);

    const unlockedByPuzzles = {
      ...partialProgress,
      solvedPuzzleIds: CASE_01_LOCKED_ROOM.puzzles.map((p) => p.id),
    };
    expect(getResolutionUnlockStatus(CASE_01_LOCKED_ROOM, unlockedByPuzzles).unlocked).toBe(true);

    // Obra Dinn batch-of-3 rejects 2 correct slots and confirms 3 simultaneous correct slots
    const twoRight = verifyObraDinnBatch(
      CASE_01_LOCKED_ROOM,
      { 'od-culprit': 'crane', 'od-time': '21:45', 'od-poison': 'EV-01-01' },
      []
    );
    expect(twoRight.newlyConfirmedIds).toEqual([]);

    const threeRight = verifyObraDinnBatch(
      CASE_01_LOCKED_ROOM,
      { 'od-culprit': 'crane', 'od-time': '21:45', 'od-poison': 'EV-01-22' },
      []
    );
    expect(threeRight.newlyConfirmedIds).toHaveLength(3);
  });

  describe.each(ALL_CASES_LIST)('$caseNumber — $englishTitle ($id)', (caseDef) => {
    it('passes referential integrity and 100% evidence reachability validation', () => {
      const report = validateCaseContent(caseDef, ASHFORD_LOCATIONS);
      expect(report.errors).toEqual([]);
      expect(report.valid).toBe(true);
      expect(report.stats.evidenceCount).toBeGreaterThanOrEqual(20);
      expect(report.stats.reachableEvidenceCount).toBe(report.stats.evidenceCount);
      expect(report.stats.unreachableEvidenceIds).toEqual([]);
    });

    it('covers all 5 mandatory evidence categories, 3-level hints, and exact 100-point resolution', () => {
      const categories = new Set(caseDef.evidence.map((e) => e.category));
      expect(categories.has('physical')).toBe(true);
      expect(categories.has('documentary')).toBe(true);
      expect(categories.has('digital')).toBe(true);
      expect(categories.has('forensic')).toBe(true);
      expect(categories.has('testimonial')).toBe(true);

      const hintLevels = new Set(caseDef.hints.map((h) => h.level));
      expect(hintLevels.has(1)).toBe(true);
      expect(hintLevels.has(2)).toBe(true);
      expect(hintLevels.has(3)).toBe(true);

      const totalPoints = caseDef.resolutionQuestions.reduce((s, q) => s + q.points, 0);
      expect(totalPoints).toBe(100);
      expect(caseDef.characters.some((c) => c.isCulprit)).toBe(true);
    });

    it('verifies all puzzles deterministically (including Caesar Shift -3 math) and rejects wrong answers', () => {
      expect(caseDef.puzzles.length).toBeGreaterThanOrEqual(3);
      for (const puzzle of caseDef.puzzles) {
        expect(verifyPuzzleAnswer(puzzle, puzzle.correctAnswer)).toBe(true);
        expect(verifyPuzzleAnswer(puzzle, 'INVALID_GUESS_999999')).toBe(false);

        if (puzzle.type === 'cipher' && puzzle.cipherText) {
          expect(normalizeAnswer(decodeCaesarShift3(puzzle.cipherText))).toBe(
            normalizeAnswer(puzzle.correctAnswer)
          );
        }
      }
    });

    it('achieves 100/100 Master Detective rank with true answers', () => {
      const mockProgress: CaseProgressState = {
        caseId: caseDef.id,
        startedAt: new Date().toISOString(),
        lastPlayedAt: new Date().toISOString(),
        discoveredEvidenceIds: caseDef.evidence.map((e) => e.id),
        examinedEvidenceIds: [],
        visitedLocationIds: [],
        completedInspectionPointIds: [],
        askedTopicIds: [],
        presentedEvidenceLog: {},
        exposedContradictions: [],
        solvedPuzzleIds: caseDef.puzzles.map((p) => p.id),
        revealedHintIds: [],
        boardCards: [],
        boardConnections: [],
        timelineEntries: [],
        notebookEntries: [],
        resolutionDraft: {},
        detectiveStatementDraft: '',
        closed: false,
      };

      const answers: Record<string, string | string[]> = {};
      for (const q of caseDef.resolutionQuestions) {
        if (
          q.kind === 'single-character' ||
          q.kind === 'single-choice' ||
          q.kind === 'time-input'
        ) {
          answers[q.id] = q.correctIds?.[0] ?? '';
        } else if (q.kind === 'multi-evidence' || q.kind === 'ordered-events') {
          answers[q.id] = q.correctIds ?? [];
        } else if (q.kind === 'short-text') {
          answers[q.id] = (q.acceptedKeywords ?? []).slice(0, 3).join(' ');
        }
      }

      const result = evaluateCaseResolution(caseDef, mockProgress, answers, 'Complete QA check');
      expect(result.score).toBe(100);
      expect(result.maxScore).toBe(100);
      expect(result.rank).toContain('Master Detective');
      expect(result.evidenceCoverage.missedIds).toEqual([]);
    });
  });

  it('validates save file schema and rejects tampered imports', () => {
    expect(validateSaveFile(null).valid).toBe(false);
    expect(validateSaveFile({ app: 'OTHER_APP' }).valid).toBe(false);
    expect(
      validateSaveFile({
        schemaVersion: 1,
        app: 'THE_DETECTIVE_FILES',
        exportedAt: new Date().toISOString(),
        settings: {},
        activeCaseId: null,
        cases: {},
        manualSlots: [],
      }).valid
    ).toBe(true);
  });

  it('handles large-scale campaign data (500 evidence items) cleanly under 100ms', () => {
    const start = performance.now();
    const syntheticEvidence = Array.from({ length: 500 }, (_, i) => ({
      ...CASE_01_LOCKED_ROOM.evidence[0],
      id: `EV-STRESS-${i}`,
      code: `EV-S-${i}`,
      relatedEvidenceIds: [],
      initialDiscovered: true,
    }));
    const syntheticCase = {
      ...CASE_01_LOCKED_ROOM,
      evidence: syntheticEvidence,
      characters: CASE_01_LOCKED_ROOM.characters.map((c) => ({
        ...c,
        topics: [],
        evidenceReactions: [],
      })),
      puzzles: [],
      resolutionQuestions: [],
    };
    const report = validateCaseContent(syntheticCase, ASHFORD_LOCATIONS);
    const elapsed = performance.now() - start;
    expect(report.valid).toBe(true);
    expect(report.stats.evidenceCount).toBe(500);
    expect(elapsed).toBeLessThan(100);
  });
});
