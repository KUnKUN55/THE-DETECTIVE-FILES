/**
 * ASHFORD DOSSIER & ASYMMETRIC INFORMATION SYSTEM — content model.
 *
 * One structured source feeds three outputs:
 *   1. the in-game Document Viewer (React, `DocumentPage`)
 *   2. the standalone second-device reader (`#/archive`)
 *   3. the printable PDFs (`npm run dossiers:build`, same React renderer → HTML → Edge → PDF)
 *
 * Documents are built from blocks; blocks hold plain strings only, so every word is
 * searchable in the viewer and selectable / searchable inside the generated PDF.
 */

export type InvestigationMode = 'full-coop' | 'asymmetric' | 'physical';

export type ArchiveCollection = 'almanac' | 'dossier' | 'sealed';

export type Classification = 'PUBLIC' | 'RESTRICTED' | 'CONFIDENTIAL' | 'SEALED';

export interface MapFeature {
  /** Grid reference such as "F7" (column A–J, row 1–10). */
  grid: string;
  label: string;
  kind: 'landmark' | 'station' | 'exit' | 'crossing' | 'district' | 'water';
}

export type DocBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'notice'; tone: 'info' | 'warning'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'fields'; title?: string; rows: { label: string; value: string }[] }
  | { kind: 'table'; caption?: string; columns: string[]; rows: string[][]; note?: string }
  | {
      kind: 'article';
      masthead: string;
      dateline: string;
      headline: string;
      byline?: string;
      body: string[];
    }
  | {
      kind: 'letter';
      from: string;
      to: string;
      date: string;
      body: string[];
      signature: string;
    }
  | { kind: 'map'; title: string; features: MapFeature[]; note?: string }
  | { kind: 'cipher-grid'; title: string; mode: 'caesar' | 'vigenere' }
  | { kind: 'stamp'; text: string };

export interface ArchivePage {
  title: string;
  blocks: DocBlock[];
}

/**
 * When a non-public document opens.
 *  - case-unlocked : the case is reachable in the campaign (or free play is on)
 *  - evidence      : every listed evidence item has been discovered
 *  - puzzle        : the puzzle has been solved
 *  - case-closed   : the case has been closed
 *  - all           : multi-step — every sub-condition must hold
 */
export type UnlockCondition =
  | { type: 'case-unlocked'; caseId: string }
  | { type: 'evidence'; caseId: string; evidenceIds: string[] }
  | { type: 'puzzle'; caseId: string; puzzleId: string }
  | { type: 'case-closed'; caseId: string }
  | { type: 'all'; conditions: UnlockCondition[] };

export type DocumentAccess =
  | { type: 'public' }
  /** Opens automatically in-game when the condition holds; the access code then
   *  appears so a second device or the encrypted PDF can be opened with it. */
  | { type: 'conditional'; condition: UnlockCondition; accessCode: string; hint: string }
  /** Opens only when the player types the password (found by playing). The same
   *  password opens the encrypted PDF. */
  | { type: 'password'; caseId: string; password: string; hint: string };

export interface ArchiveDocument {
  id: string;
  /** Printed catalogue reference, e.g. "AAL/VOL-04". */
  reference: string;
  collection: ArchiveCollection;
  /** Almanac volume number (1–20) or dossier number (1–12). */
  number: number;
  title: string;
  titleEn: string;
  caseId?: string;
  classification: Classification;
  publisher: string;
  publishedDate: string;
  summary: string;
  keywords: string[];
  access: DocumentAccess;
  /** Bonus material: never required by any puzzle. */
  optional?: boolean;
  pages: ArchivePage[];
}

/** The ten documentation items required for every cross-reference puzzle. */
export interface CrossReferenceSpec {
  kind:
    | 'reference-table'
    | 'phone-lookup'
    | 'railway-schedule'
    | 'identity-verification'
    | 'historical-cross-reference'
    | 'timeline-reconstruction'
    | 'building-plan'
    | 'archive-catalog-search'
    | 'geographic-matching'
    | 'document-comparison'
    | 'cipher'
    | 'multi-document-deduction';
  /** 1. Player A (Field Investigator) — shown in-game only. */
  fieldBriefing: string[];
  /** Exact strings that must appear in the required evidence (or the case brief). */
  fieldFacts: string[];
  /** 2. Player B (Archive Analyst) — what to look up and where. */
  analystBriefing: string[];
  /** 3. What the two players must tell each other. */
  communication: string[];
  /** 4. Archive documents needed (ids in ARCHIVE_DOCUMENTS). */
  referenceDocumentIds: string[];
  /** Exact strings that must appear inside the referenced documents. */
  archiveFacts: string[];
  /** 5. Reasoning chain. */
  reasoning: string[];
  /** 6. Valid answer (mirrors PuzzleDefinition.correctAnswer). */
  validAnswer: string;
  /** 7. Game response on success. */
  gameResponse: string;
  /** 8. Evidence unlocked. */
  evidenceUnlocked: string[];
  /** 9. Hint progression (3 steps, subtle → strong). */
  hints: [string, string, string];
  /** 10. Common incorrect interpretations. */
  commonMistakes: { answer: string; why: string }[];
}
