import {
  CaseDefinition,
  CaseProgressState,
  CityLocation,
  PuzzleDefinition,
  ResolutionSubmission,
} from '../types/game';

export function normalizeAnswer(raw: string): string {
  return raw.trim().toUpperCase().replace(/[\s\-:]+/g, '');
}

export function verifyPuzzleAnswer(puzzle: PuzzleDefinition, userInput: string): boolean {
  const normalized = normalizeAnswer(userInput);
  if (!normalized) return false;
  const targets = [puzzle.correctAnswer, ...(puzzle.acceptedAliases ?? [])].map(normalizeAnswer);
  return targets.includes(normalized);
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

  // Bonus evaluation for evidence discovery completeness (does not penalize speed)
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
 * Ensures zero broken IDs, zero unreachable clues, and deterministic puzzle solutions.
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
    errors.push('Duplicate evidence ID detected.');
  }
  if (characterIds.size !== caseDef.characters.length) {
    errors.push('Duplicate character ID detected.');
  }
  if (!locationIds.has(caseDef.primaryLocationId)) {
    errors.push(`Primary location ${caseDef.primaryLocationId} not found in Ashford City atlas.`);
  }

  // Validate all references inside evidence
  for (const ev of caseDef.evidence) {
    if (!locationIds.has(ev.locationId)) {
      errors.push(`Evidence ${ev.id} references unknown locationId ${ev.locationId}`);
    }
    for (const cid of ev.relatedCharacterIds) {
      if (!characterIds.has(cid)) {
        errors.push(`Evidence ${ev.id} references unknown characterId ${cid}`);
      }
    }
    for (const lid of ev.relatedLocationIds) {
      if (!locationIds.has(lid)) {
        errors.push(`Evidence ${ev.id} references unknown relatedLocationId ${lid}`);
      }
    }
    for (const eid of ev.relatedEvidenceIds) {
      if (!evidenceIds.has(eid)) {
        errors.push(`Evidence ${ev.id} references unknown relatedEvidenceId ${eid}`);
      }
    }
  }

  // Validate character interrogation and reaction references
  for (const ch of caseDef.characters) {
    for (const topic of ch.topics) {
      if (topic.requiresEvidenceId && !evidenceIds.has(topic.requiresEvidenceId)) {
        errors.push(`Topic ${topic.id} requires unknown evidence ${topic.requiresEvidenceId}`);
      }
      for (const uid of topic.unlocksEvidenceIds ?? []) {
        if (!evidenceIds.has(uid)) {
          errors.push(`Topic ${topic.id} unlocks unknown evidence ${uid}`);
        }
      }
    }
    for (const reaction of ch.evidenceReactions) {
      if (!evidenceIds.has(reaction.evidenceId)) {
        errors.push(`Reaction on ${ch.id} references unknown evidence ${reaction.evidenceId}`);
      }
      for (const uid of reaction.unlocksEvidenceIds ?? []) {
        if (!evidenceIds.has(uid)) {
          errors.push(`Reaction on ${ch.id} unlocks unknown evidence ${uid}`);
        }
      }
    }
  }

  // Validate puzzles
  for (const p of caseDef.puzzles) {
    for (const rid of p.requiredEvidenceIds) {
      if (!evidenceIds.has(rid)) {
        errors.push(`Puzzle ${p.id} requires unknown evidence ${rid}`);
      }
    }
    for (const uid of p.unlocksEvidenceIds) {
      if (!evidenceIds.has(uid)) {
        errors.push(`Puzzle ${p.id} unlocks unknown evidence ${uid}`);
      }
    }
    if (!verifyPuzzleAnswer(p, p.correctAnswer)) {
      errors.push(`Puzzle ${p.id} fails self-verification on its own correctAnswer.`);
    }
  }

  // Fixed-point reachability simulation from initial evidence + active locations + interrogations + puzzles
  const reachable = new Set<string>(
    caseDef.evidence.filter((e) => e.initialDiscovered).map((e) => e.id)
  );
  let changed = true;
  while (changed) {
    changed = false;
    // Active locations unlock inspection points
    for (const loc of locations) {
      if (!loc.activeInCase01) continue;
      for (const pt of loc.inspectionPoints ?? []) {
        for (const eid of pt.unlocksEvidenceIds) {
          if (!reachable.has(eid)) {
            reachable.add(eid);
            changed = true;
          }
        }
      }
    }
    // Interrogations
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
    // Puzzles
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
    errors.push(`Unreachable evidence detected: ${unreachableEvidenceIds.join(', ')}`);
  }

  // Validate resolution questions
  for (const q of caseDef.resolutionQuestions) {
    if (q.kind === 'single-character') {
      for (const cid of q.correctIds ?? []) {
        if (!characterIds.has(cid)) {
          errors.push(`Resolution question ${q.id} references unknown character ${cid}`);
        }
      }
    }
    if (q.kind === 'multi-evidence') {
      for (const eid of q.correctIds ?? []) {
        if (!evidenceIds.has(eid)) {
          errors.push(`Resolution question ${q.id} references unknown evidence ${eid}`);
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
