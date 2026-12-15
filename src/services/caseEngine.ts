import {
  CaseDefinition,
  CaseProgressState,
  CityLocation,
  LocationInspectionPoint,
  PressureEvent,
  PuzzleDefinition,
  ResolutionSubmission,
} from '../types/game';

export function normalizeAnswer(raw: string): string {
  return raw.trim().toUpperCase().replace(/[\s\-:.,]+/g, '');
}

export function verifyPuzzleAnswer(puzzle: PuzzleDefinition, userInput: string): boolean {
  const normalized = normalizeAnswer(userInput);
  if (!normalized) return false;
  const targets = [puzzle.correctAnswer, ...(puzzle.acceptedAliases ?? [])].map(normalizeAnswer);
  return targets.includes(normalized);
}

/** Resolves active inspection points for a specific case at a given city location */
export function getLocationInspectionForCase(
  caseDef: CaseDefinition,
  location: CityLocation
): {
  active: boolean;
  narrative?: string;
  points: LocationInspectionPoint[];
  associatedCharacterIds?: string[];
} {
  if (caseDef.locationInspections) {
    const ov = caseDef.locationInspections[location.id];
    if (ov) {
      return {
        active: true,
        narrative: ov.narrative,
        points: ov.points,
        associatedCharacterIds: ov.associatedCharacterIds,
      };
    }
    return { active: false, points: [] };
  }

  // Fallback for Case 01 legacy fields on CityLocation
  if (caseDef.id === 'case-01-locked-room' && location.activeInCase01) {
    return {
      active: true,
      narrative: location.inspectionNarrative,
      points: location.inspectionPoints ?? [],
      associatedCharacterIds: location.associatedCharacterIds,
    };
  }
  return { active: false, points: [] };
}

export function evaluateCaseResolution(
  caseDef: CaseDefinition,
  progress: CaseProgressState,
  answers: Record<string, string | string[]>,
  detectiveStatement: string
): ResolutionSubmission {
  let score = 0;
  let maxScore = 0;

  const breakdown = caseDef.resolutionQuestions.map((q) => {
    maxScore += q.points;
    const rawAns = answers[q.id];
    let earnedPoints = 0;
    let correct = false;

    if (q.kind === 'single-character' || q.kind === 'single-choice') {
      const val = typeof rawAns === 'string' ? rawAns : '';
      correct = Boolean(q.correctIds && q.correctIds.includes(val));
      earnedPoints = correct ? q.points : 0;
    } else if (q.kind === 'time-input') {
      const normalized = normalizeAnswer(typeof rawAns === 'string' ? rawAns : '');
      const targets = (q.correctIds ?? []).map(normalizeAnswer);
      correct = Boolean(normalized && targets.includes(normalized));
      earnedPoints = correct ? q.points : 0;
    } else if (q.kind === 'multi-evidence') {
      const selected = Array.isArray(rawAns) ? rawAns : [];
      const expected = q.correctIds ?? [];
      const hits = selected.filter((id) => expected.includes(id)).length;
      const wrong = selected.filter((id) => !expected.includes(id)).length;
      const required = q.minCorrectEvidence ?? expected.length;
      if (hits >= required && wrong === 0) {
        correct = true;
        earnedPoints = q.points;
      } else if (hits > 0) {
        const ratio = Math.max(0, (hits - wrong * 0.5) / expected.length);
        earnedPoints = Math.round(q.points * Math.min(0.8, ratio));
        correct = earnedPoints >= Math.ceil(q.points * 0.75);
      }
    } else if (q.kind === 'ordered-events') {
      const selected = Array.isArray(rawAns) ? rawAns : [];
      const expected = q.correctIds ?? [];
      let exactMatches = 0;
      for (let i = 0; i < expected.length; i++) {
        if (selected[i] === expected[i]) exactMatches++;
      }
      correct = exactMatches === expected.length && selected.length === expected.length;
      earnedPoints = Math.round((exactMatches / Math.max(1, expected.length)) * q.points);
    } else if (q.kind === 'short-text') {
      const text = (typeof rawAns === 'string' ? rawAns : '').toLowerCase();
      const keywords = (q.acceptedKeywords ?? []).map((k) => k.toLowerCase());
      const matches = keywords.filter((kw) => text.includes(kw)).length;
      const threshold = Math.min(2, keywords.length);
      correct = matches >= threshold;
      if (correct) {
        earnedPoints = q.points;
      } else if (matches > 0) {
        earnedPoints = Math.round(q.points * 0.5);
      }
    }

    score += earnedPoints;
    return {
      questionId: q.id,
      title: q.title,
      correct,
      earnedPoints,
      maxPoints: q.points,
      explanation: q.explanation,
    };
  });

  const totalEvidence = caseDef.evidence.length;
  const discoveredSet = new Set(progress.discoveredEvidenceIds);
  const missedIds = caseDef.evidence.filter((e) => !discoveredSet.has(e.id)).map((e) => e.id);
  const foundCount = totalEvidence - missedIds.length;

  const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  let rank = 'นักสืบฝึกหัด (Apprentice Investigator)';
  if (pct >= 92 && foundCount >= Math.floor(totalEvidence * 0.85)) {
    rank = 'ยอดนักสืบระดับตำนาน (Master Detective)';
  } else if (pct >= 80) {
    rank = 'สารวัตรสืบสวนอาวุโส (Senior Inspector)';
  } else if (pct >= 60) {
    rank = 'นักสืบภาคสนาม (Field Detective)';
  }

  return {
    answers,
    detectiveStatement,
    submittedAt: new Date().toISOString(),
    score,
    maxScore,
    rank,
    breakdown,
    evidenceCoverage: {
      found: foundCount,
      total: totalEvidence,
      missedIds,
    },
  };
}

/**
 * Checks whether the Case Resolution panel should be unlocked:
 * Requires solving ALL case puzzles OR discovering >= 70% of evidence (or case already closed).
 */
export function getResolutionUnlockStatus(caseDef: CaseDefinition, progress: CaseProgressState) {
  const totalPuzzles = caseDef.puzzles.length;
  const puzzlesSolved = progress.solvedPuzzleIds.length;
  const totalEvidence = caseDef.evidence.length;
  const evidenceFound = progress.discoveredEvidenceIds.length;
  const requiredEvidence = Math.ceil(totalEvidence * 0.7);
  const evidencePct = totalEvidence > 0 ? Math.round((evidenceFound / totalEvidence) * 100) : 100;
  const unlocked =
    progress.closed ||
    (totalPuzzles > 0 && puzzlesSolved >= totalPuzzles) ||
    evidenceFound >= requiredEvidence;

  return {
    unlocked,
    puzzlesSolved,
    totalPuzzles,
    evidenceFound,
    totalEvidence,
    requiredEvidence,
    evidencePct,
  };
}

/**
 * Return of the Obra Dinn batch-of-3 verification:
 * Confirms slots ONLY when at least 3 currently unconfirmed slots are simultaneously correct
 * (or all remaining unconfirmed slots if fewer than 3 remain).
 */
export function verifyObraDinnBatch(
  caseDef: CaseDefinition,
  draft: Record<string, string>,
  alreadyConfirmed: string[]
): { newlyConfirmedIds: string[]; remainingNeeded: number } {
  const slots = caseDef.obraDinnSlots ?? [];
  const confirmedSet = new Set(alreadyConfirmed);
  const unconfirmedSlots = slots.filter((s) => !confirmedSet.has(s.id));

  const correctUnconfirmed: string[] = [];
  for (const slot of unconfirmedSlots) {
    const raw = (draft[slot.id] ?? '').trim();
    if (!raw) continue;
    const normRaw = slot.kind === 'time' ? normalizeAnswer(raw) : raw;
    const ok = slot.correctValues.some((cv) =>
      slot.kind === 'time' ? normalizeAnswer(cv) === normRaw : cv === normRaw
    );
    if (ok) correctUnconfirmed.push(slot.id);
  }

  const batchTarget = Math.min(3, unconfirmedSlots.length);
  if (batchTarget > 0 && correctUnconfirmed.length >= batchTarget) {
    return {
      newlyConfirmedIds: correctUnconfirmed.slice(0, batchTarget),
      remainingNeeded: Math.max(0, unconfirmedSlots.length - batchTarget),
    };
  }

  return {
    newlyConfirmedIds: [],
    remainingNeeded: batchTarget,
  };
}

export interface ContentValidationReport {
  valid: boolean;
  errors: string[];
  stats: {
    evidenceCount: number;
    characterCount: number;
    puzzleCount: number;
    reachableEvidenceCount: number;
    unreachableEvidenceIds: string[];
  };
}

/**
 * Automated Content Integrity & Reachability Validator (Part 19 QA Specification).
 * Works dynamically across all 12 campaign cases.
 */
export function validateCaseContent(
  caseDef: CaseDefinition,
  locations: CityLocation[]
): ContentValidationReport {
  const errors: string[] = [];
  const evidenceIds = new Set(caseDef.evidence.map((e) => e.id));
  const characterIds = new Set(caseDef.characters.map((c) => c.id));
  const locationIds = new Set(locations.map((l) => l.id));

  if (evidenceIds.size !== caseDef.evidence.length) {
    errors.push(`[${caseDef.id}] Duplicate evidence ID detected.`);
  }
  if (characterIds.size !== caseDef.characters.length) {
    errors.push(`[${caseDef.id}] Duplicate character ID detected.`);
  }
  if (!locationIds.has(caseDef.primaryLocationId)) {
    errors.push(`[${caseDef.id}] Primary location ${caseDef.primaryLocationId} not found in Ashford City.`);
  }

  // Validate locationInspections keys & unlock IDs
  if (caseDef.locationInspections) {
    for (const [locId, ov] of Object.entries(caseDef.locationInspections)) {
      if (!locationIds.has(locId)) {
        errors.push(`[${caseDef.id}] locationInspections references unknown locationId ${locId}`);
      }
      for (const pt of ov.points) {
        for (const eid of pt.unlocksEvidenceIds) {
          if (!evidenceIds.has(eid)) {
            errors.push(`[${caseDef.id}] Inspection ${pt.id} unlocks unknown evidence ${eid}`);
          }
        }
      }
      for (const cid of ov.associatedCharacterIds ?? []) {
        if (!characterIds.has(cid)) {
          errors.push(`[${caseDef.id}] locationInspections[${locId}] references unknown character ${cid}`);
        }
      }
    }
  }

  // Validate evidence references
  for (const ev of caseDef.evidence) {
    if (!locationIds.has(ev.locationId)) {
      errors.push(`[${caseDef.id}] Evidence ${ev.id} references unknown locationId ${ev.locationId}`);
    }
    for (const cid of ev.relatedCharacterIds) {
      if (!characterIds.has(cid)) {
        errors.push(`[${caseDef.id}] Evidence ${ev.id} references unknown characterId ${cid}`);
      }
    }
    for (const lid of ev.relatedLocationIds) {
      if (!locationIds.has(lid)) {
        errors.push(`[${caseDef.id}] Evidence ${ev.id} references unknown relatedLocationId ${lid}`);
      }
    }
    for (const eid of ev.relatedEvidenceIds) {
      if (!evidenceIds.has(eid)) {
        errors.push(`[${caseDef.id}] Evidence ${ev.id} references unknown relatedEvidenceId ${eid}`);
      }
    }
  }

  // Validate characters
  for (const ch of caseDef.characters) {
    for (const topic of ch.topics) {
      if (topic.requiresEvidenceId && !evidenceIds.has(topic.requiresEvidenceId)) {
        errors.push(`[${caseDef.id}] Topic ${topic.id} requires unknown evidence ${topic.requiresEvidenceId}`);
      }
      for (const uid of topic.unlocksEvidenceIds ?? []) {
        if (!evidenceIds.has(uid)) {
          errors.push(`[${caseDef.id}] Topic ${topic.id} unlocks unknown evidence ${uid}`);
        }
      }
    }
    for (const reaction of ch.evidenceReactions) {
      if (!evidenceIds.has(reaction.evidenceId)) {
        errors.push(`[${caseDef.id}] Reaction on ${ch.id} references unknown evidence ${reaction.evidenceId}`);
      }
      for (const uid of reaction.unlocksEvidenceIds ?? []) {
        if (!evidenceIds.has(uid)) {
          errors.push(`[${caseDef.id}] Reaction on ${ch.id} unlocks unknown evidence ${uid}`);
        }
      }
    }
  }

  // Validate puzzles
  for (const p of caseDef.puzzles) {
    for (const rid of p.requiredEvidenceIds) {
      if (!evidenceIds.has(rid)) {
        errors.push(`[${caseDef.id}] Puzzle ${p.id} requires unknown evidence ${rid}`);
      }
    }
    for (const uid of p.unlocksEvidenceIds) {
      if (!evidenceIds.has(uid)) {
        errors.push(`[${caseDef.id}] Puzzle ${p.id} unlocks unknown evidence ${uid}`);
      }
    }
    if (!verifyPuzzleAnswer(p, p.correctAnswer)) {
      errors.push(`[${caseDef.id}] Puzzle ${p.id} fails self-verification.`);
    }
  }

  // Fixed-point reachability simulation
  const reachable = new Set<string>(
    caseDef.evidence.filter((e) => e.initialDiscovered).map((e) => e.id)
  );
  let changed = true;
  while (changed) {
    changed = false;
    for (const loc of locations) {
      const info = getLocationInspectionForCase(caseDef, loc);
      if (!info.active) continue;
      for (const pt of info.points) {
        for (const eid of pt.unlocksEvidenceIds) {
          if (!reachable.has(eid)) {
            reachable.add(eid);
            changed = true;
          }
        }
      }
    }
    for (const ch of caseDef.characters) {
      for (const t of ch.topics) {
        if (!t.requiresEvidenceId || reachable.has(t.requiresEvidenceId)) {
          for (const eid of t.unlocksEvidenceIds ?? []) {
            if (!reachable.has(eid)) {
              reachable.add(eid);
              changed = true;
            }
          }
        }
      }
      for (const r of ch.evidenceReactions) {
        if (reachable.has(r.evidenceId)) {
          for (const eid of r.unlocksEvidenceIds ?? []) {
            if (!reachable.has(eid)) {
              reachable.add(eid);
              changed = true;
            }
          }
        }
      }
    }
    for (const p of caseDef.puzzles) {
      if (p.requiredEvidenceIds.every((id) => reachable.has(id))) {
        for (const eid of p.unlocksEvidenceIds) {
          if (!reachable.has(eid)) {
            reachable.add(eid);
            changed = true;
          }
        }
      }
    }
  }

  const unreachableEvidenceIds = caseDef.evidence
    .map((e) => e.id)
    .filter((id) => !reachable.has(id));
  if (unreachableEvidenceIds.length > 0) {
    errors.push(`[${caseDef.id}] Unreachable evidence: ${unreachableEvidenceIds.join(', ')}`);
  }

  // Validate resolution questions
  for (const q of caseDef.resolutionQuestions) {
    if (q.kind === 'single-character') {
      for (const cid of q.correctIds ?? []) {
        if (!characterIds.has(cid)) {
          errors.push(`[${caseDef.id}] Resolution ${q.id} references unknown character ${cid}`);
        }
      }
    }
    if (q.kind === 'multi-evidence') {
      for (const eid of q.correctIds ?? []) {
        if (!evidenceIds.has(eid)) {
          errors.push(`[${caseDef.id}] Resolution ${q.id} references unknown evidence ${eid}`);
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    stats: {
      evidenceCount: caseDef.evidence.length,
      characterCount: caseDef.characters.length,
      puzzleCount: caseDef.puzzles.length,
      reachableEvidenceCount: reachable.size,
      unreachableEvidenceIds,
    },
  };
}

/**
 * Campaign gating: a case opens once the case before it (campaign order) is closed.
 * The first case is always open. A case that already has saved progress stays open,
 * so older saves made before gating existed are never locked out. Free Play opens all.
 */
export function getCaseLockStatus(
  caseId: string,
  orderedCaseIds: string[],
  cases: Record<string, CaseProgressState | undefined>,
  freePlay: boolean
): { unlocked: boolean; requiredCaseId: string | null } {
  const idx = orderedCaseIds.indexOf(caseId);
  if (idx === -1) return { unlocked: false, requiredCaseId: null };
  if (idx === 0 || freePlay || cases[caseId]) return { unlocked: true, requiredCaseId: null };
  const previousId = orderedCaseIds[idx - 1];
  return {
    unlocked: Boolean(cases[previousId]?.closed),
    requiredCaseId: previousId,
  };
}

/** Used when a case has no pressureEvents of its own. */
export const DEFAULT_PRESSURE_EVENTS: PressureEvent[] = [
  {
    id: 'day2-superintendent',
    atHour: 8,
    title: 'เหตุการณ์กดดัน (วันที่ 2): ผู้กำกับการเร่งรัดจับกุม!',
    description:
      'ผู้กำกับการเตรียมออกหมายจับผู้ต้องสงสัยหลัก — เวลาสืบสวนเหลือ 16 ชั่วโมง กรุณาเร่งหาหลักฐานหักล้าง!',
    tone: 'warning',
  },
  {
    id: 'day3-shredding',
    atHour: 16,
    title: 'เหตุการณ์กดดัน (วันที่ 3): คนร้ายเริ่มทำลายร่องรอย!',
    description:
      'สายข่าวแจ้งความเคลื่อนไหวผิดปกติในห้องเอกสาร — เหลือเวลาสืบสวนวันสุดท้าย (8 ชั่วโมง)!',
    tone: 'contradiction',
  },
];

/**
 * Returns pressure events that become due when the clock reaches `hoursUsed`.
 * Saves made before case-specific events existed stored the generic IDs
 * ('day2-superintendent' / 'day3-shredding'); those count as already fired for
 * the event at the same hour, so an old save never sees the warning twice.
 */
export function getDuePressureEvents(
  caseDef: CaseDefinition,
  hoursUsed: number,
  alreadyTriggered: string[]
): PressureEvent[] {
  const events = caseDef.pressureEvents?.length ? caseDef.pressureEvents : DEFAULT_PRESSURE_EVENTS;
  const fired = new Set(alreadyTriggered);
  const legacyHours = new Set(
    DEFAULT_PRESSURE_EVENTS.filter((e) => fired.has(e.id)).map((e) => e.atHour)
  );
  return events
    .filter((e) => hoursUsed >= e.atHour && !fired.has(e.id) && !legacyHours.has(e.atHour))
    .sort((a, b) => a.atHour - b.atHour);
}
