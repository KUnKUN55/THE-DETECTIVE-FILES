import { describe, expect, it } from 'vitest';
import manifest from '../../../public/dossiers/manifest.json';

import {
  ALMANAC_VOLUMES,
  ARCHIVE_BY_ID,
  ARCHIVE_DOCUMENTS,
  CASE_DOSSIERS,
  SEALED_DOCUMENTS,
} from '../../data/archive';
import { CROSS_REFERENCE_BUNDLES } from '../../data/archive/crossReference';
import {
  CROSS_REFERENCE_SOLVERS,
  vigenereDecode,
  vigenereEncode,
} from '../../data/archive/solvers';
import { ALL_CASES_LIST, CAMPAIGN_ORDER } from '../../data/cases';
import {
  computeArchiveContentHash,
  extractDocumentText,
  getDocumentAccessStatus,
  searchArchiveDocuments,
  verifyDocumentCode,
} from '../archiveEngine';
import { normalizeAnswer, verifyPuzzleAnswer } from '../caseEngine';
import { normalizeSettings } from '../../stores/gameStore/defaults';
import type { CaseProgressState, EvidenceItem } from '../../types/game';

function serializeEvidenceText(ev: EvidenceItem): string {
  const parts: string[] = [
    ev.id,
    ev.code,
    ev.title,
    ev.englishTitle,
    ev.summary,
    ev.description,
    ...ev.confirmedFacts,
    ...ev.uncertainLeads,
  ];
  if (ev.document) {
    parts.push(
      ev.document.headerTitle,
      ev.document.headerSubtitle ?? '',
      ev.document.stampText ?? '',
      ev.document.documentDate ?? '',
      ev.document.referenceCode ?? '',
      ...(ev.document.paragraphs ?? []),
      ...(ev.document.fields?.map((f) => `${f.label} ${f.value}`) ?? []),
      ...(ev.document.tableHeaders ?? []),
      ...(ev.document.tableRows?.flat() ?? []),
      ev.document.footerNote ?? '',
      ev.document.signatureLine ?? '',
      ev.document.typewriterNote ?? ''
    );
  }
  if (ev.hotspots) {
    parts.push(...ev.hotspots.map((h) => `${h.label} ${h.detail}`));
  }
  if (ev.spatialBlueprint) {
    parts.push(
      ev.spatialBlueprint.title,
      ev.spatialBlueprint.subtitle,
      ...ev.spatialBlueprint.zones.map((z) => `${z.label} ${z.sublabel ?? ''} ${z.detail}`)
    );
  }
  return parts.join('\n');
}

describe('Ashford Dossier & Asymmetric Archive System — Automated Consistency QA', () => {
  it('ships exact 38 archive documents (20 Almanac + 12 Dossiers + 6 Sealed) with unique IDs & references', () => {
    expect(ALMANAC_VOLUMES).toHaveLength(20);
    expect(CASE_DOSSIERS).toHaveLength(12);
    expect(SEALED_DOCUMENTS).toHaveLength(6);
    expect(ARCHIVE_DOCUMENTS).toHaveLength(38);

    const ids = new Set(ARCHIVE_DOCUMENTS.map((d) => d.id));
    const refs = new Set(ARCHIVE_DOCUMENTS.map((d) => d.reference));
    expect(ids.size).toBe(38);
    expect(refs.size).toBe(38);

    for (const doc of ARCHIVE_DOCUMENTS) {
      expect(doc.pages.length).toBeGreaterThanOrEqual(1);
      expect(doc.title.trim().length).toBeGreaterThan(2);
      expect(doc.summary.trim().length).toBeGreaterThan(5);
      if (doc.access.type === 'conditional') {
        const pattern =
          doc.collection === 'sealed' ? /^SEAL-\d{2}-[A-Z0-9]{4}$/ : /^ASH-\d{2}-[A-Z0-9]{4}$/;
        expect(doc.access.accessCode).toMatch(pattern);
      }
      if (doc.access.type === 'password') {
        expect(doc.access.password.trim().length).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it('merges all 12 cross-reference puzzles and 12 unlocked evidence items into campaign (280 evidence, 50 puzzles)', () => {
    const totalEvidence = ALL_CASES_LIST.reduce((sum, c) => sum + c.evidence.length, 0);
    const totalPuzzles = ALL_CASES_LIST.reduce((sum, c) => sum + c.puzzles.length, 0);
    const xrefPuzzles = ALL_CASES_LIST.flatMap((c) =>
      c.puzzles.filter((p) => p.type === 'cross-reference')
    );

    expect(totalEvidence).toBe(280);
    expect(totalPuzzles).toBe(50);
    expect(xrefPuzzles).toHaveLength(12);
    expect(CROSS_REFERENCE_BUNDLES).toHaveLength(12);
  });

  describe.each(CROSS_REFERENCE_BUNDLES)('$puzzle.id ($caseId)', (bundle) => {
    const caseDef = ALL_CASES_LIST.find((c) => c.id === bundle.caseId)!;
    const puzzle = caseDef.puzzles.find((p) => p.id === bundle.puzzle.id)!;
    const spec = puzzle.crossReference!;

    it('matches deterministic solver output from records.ts and verifies aliases cleanly', () => {
      const solver = CROSS_REFERENCE_SOLVERS[puzzle.id];
      expect(solver, `Missing solver for ${puzzle.id}`).toBeDefined();

      const solved = solver();
      expect(normalizeAnswer(solved)).toBe(normalizeAnswer(puzzle.correctAnswer));
      expect(normalizeAnswer(spec.validAnswer)).toBe(normalizeAnswer(puzzle.correctAnswer));
      expect(verifyPuzzleAnswer(puzzle, solved)).toBe(true);
      expect(verifyPuzzleAnswer(puzzle, 'WRONG_XREF_ANSWER_999')).toBe(false);

      for (const alias of puzzle.acceptedAliases ?? []) {
        expect(verifyPuzzleAnswer(puzzle, alias)).toBe(true);
      }
    });

    it('grounds every fieldFact verbatim inside required case evidence and every archiveFact verbatim inside referenced archive documents', () => {
      expect(spec.fieldFacts.length).toBeGreaterThanOrEqual(1);
      expect(spec.archiveFacts.length).toBeGreaterThanOrEqual(1);

      const reqEvText = puzzle.requiredEvidenceIds
        .map((id) => {
          const ev = caseDef.evidence.find((e) => e.id === id);
          expect(ev, `Missing required evidence ${id} in ${caseDef.id}`).toBeDefined();
          return serializeEvidenceText(ev!);
        })
        .concat(caseDef.briefingSummary, ...caseDef.briefingReport)
        .join('\n');

      for (const fact of spec.fieldFacts) {
        expect(reqEvText, `fieldFact "${fact}" missing from required evidence of ${puzzle.id}`).toContain(
          fact
        );
      }

      const refDocsText = spec.referenceDocumentIds
        .map((docId) => {
          const doc = ARCHIVE_BY_ID[docId];
          expect(doc, `Missing archive doc ${docId} referenced by ${puzzle.id}`).toBeDefined();
          return extractDocumentText(doc);
        })
        .join('\n');

      for (const fact of spec.archiveFacts) {
        expect(
          refDocsText,
          `archiveFact "${fact}" missing from referenced archive docs (${spec.referenceDocumentIds.join(', ')})`
        ).toContain(fact);
      }
    });

    it('ensures every referenced document unlocks BEFORE or AT the time the case opens (no circular deadlock)', () => {
      const caseIndex = CAMPAIGN_ORDER.indexOf(caseDef.id);
      expect(caseIndex).toBeGreaterThanOrEqual(0);

      // Simulate campaign state where all prior cases are closed and current case has just opened
      const priorClosed: Record<string, CaseProgressState> = {};
      for (let i = 0; i < caseIndex; i++) {
        const prevId = CAMPAIGN_ORDER[i];
        priorClosed[prevId] = { caseId: prevId, closed: true } as unknown as CaseProgressState;
      }

      for (const docId of spec.referenceDocumentIds) {
        const doc = ARCHIVE_BY_ID[docId];
        expect(doc.optional).not.toBe(true);
        const status = getDocumentAccessStatus(doc, {
          mode: 'in-game',
          cases: priorClosed,
          campaignFreePlay: false,
          unlockedCodes: {},
        });
        expect(
          status.unlocked,
          `Referenced doc ${docId} for ${puzzle.id} is NOT unlocked when ${caseDef.id} opens!`
        ).toBe(true);
      }
    });

    it('provides complete 10-item CrossReferenceSpec, 3-step hints, unlocked evidence, and culprit evidence reaction', () => {
      expect(spec.fieldBriefing.length).toBeGreaterThanOrEqual(1);
      expect(spec.analystBriefing.length).toBeGreaterThanOrEqual(1);
      expect(spec.communication.length).toBeGreaterThanOrEqual(1);
      expect(spec.referenceDocumentIds.length).toBeGreaterThanOrEqual(1);
      expect(spec.reasoning.length).toBeGreaterThanOrEqual(2);
      expect(spec.validAnswer.trim().length).toBeGreaterThan(0);
      expect(spec.gameResponse.trim().length).toBeGreaterThan(10);
      expect(spec.evidenceUnlocked).toEqual(puzzle.unlocksEvidenceIds);
      expect(spec.hints).toHaveLength(3);
      for (const h of spec.hints) {
        expect(h.trim().length).toBeGreaterThan(10);
      }
      expect(spec.commonMistakes.length).toBeGreaterThanOrEqual(1);

      // Unlocked evidence exists in case and culprit reacts explicitly to it
      for (const evId of puzzle.unlocksEvidenceIds) {
        expect(caseDef.evidence.some((e) => e.id === evId)).toBe(true);
        const culprit = caseDef.characters.find((c) => c.id === bundle.culpritId);
        expect(culprit?.isCulprit).toBe(true);
        expect(
          culprit?.evidenceReactions.some((r) => r.evidenceId === evId),
          `Culprit ${bundle.culpritId} missing evidenceReaction for ${evId}`
        ).toBe(true);
      }
    });
  });

  it('keeps all 6 Sealed bonus documents optional, non-leaking in standalone mode, and never required by any puzzle', () => {
    const allPuzzleRefIds = new Set(
      ALL_CASES_LIST.flatMap((c) =>
        c.puzzles.flatMap((p) => p.crossReference?.referenceDocumentIds ?? [])
      )
    );

    for (const sealed of SEALED_DOCUMENTS) {
      expect(sealed.optional).toBe(true);
      expect(allPuzzleRefIds.has(sealed.id)).toBe(false);

      // Must stay locked in standalone mode without code
      const lockedStatus = getDocumentAccessStatus(sealed, {
        mode: 'standalone',
        cases: {},
        campaignFreePlay: false,
        unlockedCodes: {},
      });
      expect(lockedStatus.unlocked).toBe(false);
      expect(lockedStatus.codeToShare).toBeUndefined();

      // Unlocks with correct code/password
      const secret =
        sealed.access.type === 'password'
          ? sealed.access.password
          : sealed.access.type === 'conditional'
            ? sealed.access.accessCode
            : '';
      expect(verifyDocumentCode(sealed, secret)).toBe(true);
      expect(verifyDocumentCode(sealed, 'WRONG-CODE-0000')).toBe(false);

      const unlockedStatus = getDocumentAccessStatus(sealed, {
        mode: 'standalone',
        cases: {},
        campaignFreePlay: false,
        unlockedCodes: { [sealed.id]: secret },
      });
      expect(unlockedStatus.unlocked).toBe(true);
    }

    // Verify SEAL-11 password specifically is SENTINEL
    const seal11 = ARCHIVE_BY_ID['SEAL-11'];
    expect(seal11.access.type).toBe('password');
    expect(verifyDocumentCode(seal11, 'SENTINEL')).toBe(true);
    expect(verifyDocumentCode(seal11, 'sentinel')).toBe(true);
  });

  it('upholds Ashford 1994 calendar, Vespera corporate canon, Vigenère cipher math, and hotel room canon', () => {
    // 1994 weekday verification (UTC dates)
    const expectedDays: [string, number][] = [
      ['1994-11-10', 4], // Thu
      ['1994-11-13', 0], // Sun
      ['1994-11-17', 4], // Thu
      ['1994-11-21', 1], // Mon
      ['1994-11-29', 2], // Tue
      ['1994-12-03', 6], // Sat
      ['1994-12-07', 3], // Wed
      ['1994-12-11', 0], // Sun
      ['1994-12-15', 4], // Thu
      ['1994-12-19', 1], // Mon
      ['1994-12-24', 6], // Sat
      ['1979-11-12', 1], // Mon
    ];
    for (const [iso, weekday] of expectedDays) {
      expect(new Date(`${iso}T12:00:00Z`).getUTCDay(), `${iso} weekday`).toBe(weekday);
    }

    // Vigenère canon
    expect(vigenereEncode('BOARDONE', 'WARDEN')).toBe('XORUHBJE');
    expect(vigenereDecode('XORUHBJE', 'WARDEN')).toBe('BOARDONE');

    // Case 05 ship owner canon (1979 ship owned by Vespera Shipping S.A., NOT 1980 Vespera Maritime Trust)
    const case05 = ALL_CASES_LIST.find((c) => c.id === 'case-05-forgotten-evidence')!;
    const ev0523 = case05.evidence.find((e) => e.id === 'EV-05-23')!;
    expect(serializeEvidenceText(ev0523)).toContain('Vespera Shipping S.A.');
    expect(serializeEvidenceText(ev0523)).not.toContain('เจ้าของเรือ: Vespera Maritime Trust');
    const dos05Text = extractDocumentText(ARCHIVE_BY_ID['DOS-05']);
    expect(dos05Text).toContain('HP-7731');
    expect(dos05Text).toContain('S.G. Harbor Trust');

    // Case 06 Dossier witness canvass uses vacant rooms (501, 503, 506, 508)
    const dos06Text = extractDocumentText(ARCHIVE_BY_ID['DOS-06']);
    expect(dos06Text).toContain('503');
    expect(dos06Text).toContain('501');

    // Global full-text search finds known needle cleanly
    const hits = searchArchiveDocuments(ARCHIVE_DOCUMENTS, '8833');
    expect(hits.some((h) => h.doc.id === 'ALM-13')).toBe(true);
  });

  it('migrates legacy coopAsymmetricMode saves cleanly via normalizeSettings', () => {
    const legacyTrue = normalizeSettings({ coopAsymmetricMode: true, detectiveOneName: 'A' });
    expect(legacyTrue.investigationMode).toBe('asymmetric');
    expect('coopAsymmetricMode' in legacyTrue).toBe(false);
    expect(legacyTrue.detectiveOneName).toBe('A');

    const legacyFalse = normalizeSettings({ coopAsymmetricMode: false });
    expect(legacyFalse.investigationMode).toBe('full-coop');
    expect('coopAsymmetricMode' in legacyFalse).toBe(false);

    const physical = normalizeSettings({ investigationMode: 'physical' });
    expect(physical.investigationMode).toBe('physical');
  });

  it('keeps public/dossiers/manifest.json fresh, present on disk, and free of leaked passwords', () => {
    const raw = JSON.stringify(manifest);
    const pdfFilesOnDisk = Object.keys(
      import.meta.glob('../../../public/dossiers/*.pdf', { query: '?url' })
    ).map((p) => p.split('/').pop() ?? p);

    expect(manifest.schemaVersion).toBe(1);
    expect(manifest.contentHash).toBe(computeArchiveContentHash(ARCHIVE_DOCUMENTS));

    // Verify Almanac PDF exists on disk & lists all 20 volumes
    expect(manifest.almanac.encrypted).toBe(false);
    expect(manifest.almanac.volumes).toHaveLength(20);
    expect(manifest.almanac.sizeBytes).toBeGreaterThan(20_000);
    expect(pdfFilesOnDisk).toContain(manifest.almanac.file);

    // Verify all 18 encrypted Dossiers + Sealed PDFs exist on disk
    expect(manifest.documents).toHaveLength(18);
    for (const entry of manifest.documents) {
      expect(entry.encrypted).toBe(true);
      expect(entry.pageCount).toBeGreaterThanOrEqual(1);
      expect(entry.sizeBytes).toBeGreaterThan(5_000);
      expect(pdfFilesOnDisk, `Missing PDF on disk: ${entry.file}`).toContain(entry.file);
    }

    // Security / spoiler check: manifest.json must NOT leak plaintext codes or SENTINEL password
    for (const doc of [...CASE_DOSSIERS, ...SEALED_DOCUMENTS]) {
      if (doc.access.type === 'conditional') {
        expect(raw).not.toContain(doc.access.accessCode);
      } else if (doc.access.type === 'password') {
        expect(raw).not.toContain(`"${doc.access.password}"`);
      }
    }
  });
});
