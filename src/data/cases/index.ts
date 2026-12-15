import { CaseDefinition } from '../../types/game';
import { CASE_01_LOCKED_ROOM } from './case01';
import { CASE_02_MISSING_LETTER } from './case02';
import { CASE_03_LAST_PASSENGER } from './case03';
import { CASE_04_FALSE_IDENTITY } from './case04';
import { CASE_05_FORGOTTEN_EVIDENCE } from './case05';
import { CASE_06_SILENT_WITNESS } from './case06';
import { CASE_07_EMPTY_OFFICE } from './case07';
import { CASE_08_BLACKWOOD_LEGACY } from './case08';
import { CASE_09_FALSE_ALIBI } from './case09';
import { CASE_10_ARCHIVE } from './case10';
import { CASE_11_CONNECTION } from './case11';
import { CASE_12_FINAL_TRUTH } from './case12';
import { CASE_PRESSURE_EVENTS } from './pressureEvents';
import { CROSS_REFERENCE_BY_CASE } from '../archive/crossReference';

const BASE_CASES: CaseDefinition[] = [
  CASE_01_LOCKED_ROOM,
  CASE_02_MISSING_LETTER,
  CASE_03_LAST_PASSENGER,
  CASE_04_FALSE_IDENTITY,
  CASE_05_FORGOTTEN_EVIDENCE,
  CASE_06_SILENT_WITNESS,
  CASE_07_EMPTY_OFFICE,
  CASE_08_BLACKWOOD_LEGACY,
  CASE_09_FALSE_ALIBI,
  CASE_10_ARCHIVE,
  CASE_11_CONNECTION,
  CASE_12_FINAL_TRUTH,
];

/**
 * Campaign order. Case-specific extras kept in their own data files
 * (Inspector pressure events + Ashford Archive cross-reference puzzles,
 * unlocked evidence, and culprit reactions) are attached cleanly here.
 */
export const ALL_CASES_LIST: CaseDefinition[] = BASE_CASES.map((c) => {
  const xref = CROSS_REFERENCE_BY_CASE[c.id];
  const withPressure: CaseDefinition = {
    ...c,
    pressureEvents: c.pressureEvents ?? CASE_PRESSURE_EVENTS[c.id],
  };
  if (!xref) return withPressure;

  return {
    ...withPressure,
    evidence: [...withPressure.evidence, xref.unlockedEvidence],
    puzzles: [...withPressure.puzzles, xref.puzzle],
    characters: withPressure.characters.map((ch) =>
      ch.id === xref.culpritId
        ? {
            ...ch,
            evidenceReactions: [...ch.evidenceReactions, xref.culpritReaction],
          }
        : ch
    ),
  };
});

export const CAMPAIGN_ORDER: string[] = ALL_CASES_LIST.map((c) => c.id);

export const PLAYABLE_CASES: Record<string, CaseDefinition> = Object.fromEntries(
  ALL_CASES_LIST.map((c) => [c.id, c])
);

export function getCaseById(caseId: string): CaseDefinition | undefined {
  return PLAYABLE_CASES[caseId];
}

export function getNextCaseId(caseId: string): string | null {
  const idx = ALL_CASES_LIST.findIndex((c) => c.id === caseId);
  if (idx === -1 || idx + 1 >= ALL_CASES_LIST.length) return null;
  return ALL_CASES_LIST[idx + 1].id;
}
