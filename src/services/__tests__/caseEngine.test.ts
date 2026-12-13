import { describe, expect, it } from 'vitest';
import { CASE_01_LOCKED_ROOM } from '../../data/cases/case01';
import { ASHFORD_LOCATIONS } from '../../data/locations/ashfordCity';
import { CAMPAIGN_CASE_LIST } from '../../data/campaigns/ashfordFiles';
import {
  evaluateCaseResolution,
  validateCaseContent,
  verifyPuzzleAnswer,
} from '../caseEngine';
import { validateSaveFile } from '../storageService';
import { CaseProgressState } from '../../types/game';

describe('THE DETECTIVE FILES — Automated Content & Narrative QA', () => {
  it('contains at least 25 canonical Ashford City locations and 12 main campaign cases', () => {
    expect(ASHFORD_LOCATIONS.length).toBeGreaterThanOrEqual(25);
    expect(CAMPAIGN_CASE_LIST.length).toBe(12);
    const uniqueLocIds = new Set(ASHFORD_LOCATIONS.map((l) => l.id));
    expect(uniqueLocIds.size).toBe(ASHFORD_LOCATIONS.length);
  });

  it('passes full Case 01 referential integrity and 100% evidence reachability check', () => {
    const report = validateCaseContent(CASE_01_LOCKED_ROOM, ASHFORD_LOCATIONS);
    expect(report.errors).toEqual([]);
    expect(report.valid).toBe(true);
    expect(report.stats.evidenceCount).toBe(28);
    expect(report.stats.reachableEvidenceCount).toBe(28);
    expect(report.stats.unreachableEvidenceIds).toEqual([]);
  });

  it('covers all 5 mandatory evidence categories in Case 01', () => {
    const categories = new Set(CASE_01_LOCKED_ROOM.evidence.map((e) => e.category));
    expect(categories.has('physical')).toBe(true);
    expect(categories.has('documentary')).toBe(true);
    expect(categories.has('digital')).toBe(true);
    expect(categories.has('forensic')).toBe(true);
    expect(categories.has('testimonial')).toBe(true);
  });

  it('verifies all 4 deterministic puzzles accurately and rejects wrong guesses', () => {
    const cipher = CASE_01_LOCKED_ROOM.puzzles.find((p) => p.id === 'puzzle-cipher-vespera')!;
    const safe = CASE_01_LOCKED_ROOM.puzzles.find((p) => p.id === 'puzzle-safe-blackwood')!;
    const time = CASE_01_LOCKED_ROOM.puzzles.find((p) => p.id === 'puzzle-algor-mortis')!;
    const codicil = CASE_01_LOCKED_ROOM.puzzles.find((p) => p.id === 'puzzle-codicil-forgery')!;

    expect(verifyPuzzleAnswer(cipher, 'vespera')).toBe(true);
    expect(verifyPuzzleAnswer(cipher, 'BLACKWOOD')).toBe(false);

    expect(verifyPuzzleAnswer(safe, '197904')).toBe(true);
    expect(verifyPuzzleAnswer(safe, '19-79-04')).toBe(true);
    expect(verifyPuzzleAnswer(safe, '199410')).toBe(false);
    expect(safe.unlocksEvidenceIds).toEqual(['EV-01-27', 'EV-01-28']);

    expect(verifyPuzzleAnswer(time, '21:45')).toBe(true);
    expect(verifyPuzzleAnswer(time, '22:45')).toBe(false);

    expect(verifyPuzzleAnswer(codicil, '2')).toBe(true);
    expect(verifyPuzzleAnswer(codicil, 'ข้อ 2')).toBe(true);
    expect(verifyPuzzleAnswer(codicil, '1')).toBe(false);
  });

  it('scores a complete Master Detective resolution at 100/100 and penalizes framing Julian', () => {
    const mockProgress: CaseProgressState = {
      caseId: CASE_01_LOCKED_ROOM.id,
      startedAt: new Date().toISOString(),
      lastPlayedAt: new Date().toISOString(),
      discoveredEvidenceIds: CASE_01_LOCKED_ROOM.evidence.map((e) => e.id),
      examinedEvidenceIds: [],
      visitedLocationIds: [],
      completedInspectionPointIds: [],
      askedTopicIds: [],
      presentedEvidenceLog: {},
      exposedContradictions: [],
      solvedPuzzleIds: CASE_01_LOCKED_ROOM.puzzles.map((p) => p.id),
      revealedHintIds: [],
      boardCards: [],
      boardConnections: [],
      timelineEntries: [],
      notebookEntries: [],
      resolutionDraft: {},
      detectiveStatementDraft: '',
      closed: false,
    };

    const perfectAnswers = {
      'res-culprit': 'crane',
      'res-time-of-death': 't-2145',
      'res-locked-room': 'm-suture-ice',
      'res-supporting-evidence': ['EV-01-05', 'EV-01-12', 'EV-01-24', 'EV-01-28'],
      'res-motive': 'mot-coverup',
      'res-sequence': ['seq-1', 'seq-2', 'seq-3', 'seq-4'],
      'res-summary-note':
        'จูเลียนอยู่ท่าเรือเก่าตอน 21:42 และเวลาตายจริงคือ 21:45 น. ส่วนเอเลนอร์อยู่เรือนกระจกทำให้เสื้อโค้ตแห้งของเครนเผยพิรุธ',
    };

    const perfectRes = evaluateCaseResolution(
      CASE_01_LOCKED_ROOM,
      mockProgress,
      perfectAnswers,
      'สรุปปิดคดีสมบูรณ์'
    );
    expect(perfectRes.score).toBe(100);
    expect(perfectRes.maxScore).toBe(100);
    expect(perfectRes.rank).toContain('Master Detective');
    expect(perfectRes.evidenceCoverage.missedIds).toEqual([]);

    const wrongAnswers = {
      'res-culprit': 'julian',
      'res-time-of-death': 't-2245',
      'res-locked-room': 'm-suicide',
      'res-supporting-evidence': ['EV-01-01'],
      'res-motive': 'mot-debt',
      'res-sequence': ['seq-4', 'seq-3', 'seq-2', 'seq-1'],
      'res-summary-note': 'เดาว่าจูเลียนทำ',
    };

    const wrongRes = evaluateCaseResolution(CASE_01_LOCKED_ROOM, mockProgress, wrongAnswers, '');
    expect(wrongRes.score).toBe(0);
    expect(wrongRes.breakdown.every((b) => !b.correct)).toBe(true);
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
