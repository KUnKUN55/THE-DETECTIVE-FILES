import type {
  ArchiveDocument,
  DocBlock,
  UnlockCondition,
} from '../types/archive';
import type { CaseProgressState } from '../types/game';
import { CAMPAIGN_ORDER } from '../data/cases';
import { getCaseLockStatus, normalizeAnswer } from './caseEngine';

export interface ArchiveAccessResult {
  unlocked: boolean;
  via: 'public' | 'condition' | 'code' | 'locked';
  codeToShare?: string;
  hint?: string;
  requiresPassword?: boolean;
}

export function evaluateUnlockCondition(
  condition: UnlockCondition,
  cases: Record<string, CaseProgressState | undefined>,
  campaignFreePlay: boolean
): boolean {
  switch (condition.type) {
    case 'case-unlocked':
      return getCaseLockStatus(condition.caseId, CAMPAIGN_ORDER, cases, campaignFreePlay).unlocked;
    case 'evidence': {
      const prog = cases[condition.caseId];
      if (!prog) return false;
      const set = new Set(prog.discoveredEvidenceIds);
      return condition.evidenceIds.every((id) => set.has(id));
    }
    case 'puzzle': {
      const prog = cases[condition.caseId];
      if (!prog) return false;
      return prog.solvedPuzzleIds.includes(condition.puzzleId);
    }
    case 'case-closed':
      return Boolean(cases[condition.caseId]?.closed);
    case 'all':
      return condition.conditions.every((sub) =>
        evaluateUnlockCondition(sub, cases, campaignFreePlay)
      );
  }
}

export function getDocumentAccessStatus(
  doc: ArchiveDocument,
  opts: {
    mode: 'in-game' | 'standalone';
    cases: Record<string, CaseProgressState | undefined>;
    campaignFreePlay: boolean;
    unlockedCodes: Record<string, string>;
  }
): ArchiveAccessResult {
  const { access } = doc;
  if (access.type === 'public') {
    return { unlocked: true, via: 'public' };
  }

  const stored = opts.unlockedCodes[doc.id];

  if (access.type === 'password') {
    const matched = Boolean(stored && normalizeAnswer(stored) === normalizeAnswer(access.password));
    return matched
      ? { unlocked: true, via: 'code', codeToShare: access.password, requiresPassword: true }
      : { unlocked: false, via: 'locked', hint: access.hint, requiresPassword: true };
  }

  // conditional access
  const codeMatched = Boolean(
    stored && normalizeAnswer(stored) === normalizeAnswer(access.accessCode)
  );
  if (opts.mode === 'standalone') {
    if (codeMatched) {
      return { unlocked: true, via: 'code', codeToShare: access.accessCode };
    }
    return { unlocked: false, via: 'locked', hint: access.hint };
  }

  const condMet = evaluateUnlockCondition(access.condition, opts.cases, opts.campaignFreePlay);
  if (condMet) {
    return { unlocked: true, via: 'condition', codeToShare: access.accessCode };
  }
  if (codeMatched) {
    return { unlocked: true, via: 'code', codeToShare: access.accessCode };
  }
  return { unlocked: false, via: 'locked', hint: access.hint };
}

export function verifyDocumentCode(doc: ArchiveDocument, input: string): boolean {
  const norm = normalizeAnswer(input);
  if (!norm) return false;
  if (doc.access.type === 'conditional') {
    return norm === normalizeAnswer(doc.access.accessCode);
  }
  if (doc.access.type === 'password') {
    return norm === normalizeAnswer(doc.access.password);
  }
  return true;
}

export function extractBlockText(block: DocBlock): string {
  switch (block.kind) {
    case 'heading':
    case 'paragraph':
    case 'notice':
    case 'stamp':
      return block.text;
    case 'list':
      return block.items.join('\n');
    case 'fields':
      return [block.title ?? '', ...block.rows.map((r) => `${r.label}: ${r.value}`)].join('\n');
    case 'table':
      return [
        block.caption ?? '',
        block.columns.join(' | '),
        ...block.rows.map((r) => r.join(' | ')),
        block.note ?? '',
      ].join('\n');
    case 'article':
      return [
        block.masthead,
        block.dateline,
        block.headline,
        block.byline ?? '',
        ...block.body,
      ].join('\n');
    case 'letter':
      return [block.from, block.to, block.date, ...block.body, block.signature].join('\n');
    case 'map':
      return [
        block.title,
        ...block.features.map((f) => `${f.grid} ${f.label}`),
        block.note ?? '',
      ].join('\n');
    case 'cipher-grid':
      return `${block.title} ${block.mode === 'vigenere' ? 'Vigenère Tabula Recta' : 'Caesar Shift'}`;
  }
}

export function extractDocumentText(doc: ArchiveDocument): string {
  const pageText = doc.pages
    .map((pg) => [pg.title, ...pg.blocks.map(extractBlockText)].join('\n'))
    .join('\n');
  return [
    doc.id,
    doc.reference,
    doc.title,
    doc.titleEn,
    doc.publisher,
    doc.publishedDate,
    doc.summary,
    doc.keywords.join(' '),
    pageText,
  ].join('\n');
}

export interface ArchiveSearchHit {
  doc: ArchiveDocument;
  pageIndex: number;
  snippet: string;
}

export function searchArchiveDocuments(
  docs: ArchiveDocument[],
  query: string
): ArchiveSearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: ArchiveSearchHit[] = [];

  for (const doc of docs) {
    let matchedPage = -1;
    let snippet = '';

    for (let i = 0; i < doc.pages.length; i++) {
      const txt = [doc.pages[i].title, ...doc.pages[i].blocks.map(extractBlockText)].join(' ');
      const pos = txt.toLowerCase().indexOf(q);
      if (pos !== -1) {
        matchedPage = i;
        const start = Math.max(0, pos - 48);
        const end = Math.min(txt.length, pos + q.length + 72);
        snippet = (start > 0 ? '…' : '') + txt.slice(start, end).trim() + (end < txt.length ? '…' : '');
        break;
      }
    }

    if (matchedPage === -1) {
      const meta = `${doc.id} ${doc.reference} ${doc.title} ${doc.titleEn} ${doc.summary} ${doc.keywords.join(' ')}`;
      if (meta.toLowerCase().includes(q)) {
        matchedPage = 0;
        snippet = doc.summary;
      }
    }

    if (matchedPage !== -1) {
      hits.push({ doc, pageIndex: matchedPage, snippet });
    }
  }

  return hits;
}

/** Deterministic FNV-1a 64-bit hex fingerprint of archive documents (browser & Node safe). */
export function computeArchiveContentHash(docs: ArchiveDocument[]): string {
  const payload = JSON.stringify(
    docs.map((d) => ({
      id: d.id,
      reference: d.reference,
      title: d.title,
      classification: d.classification,
      access: d.access,
      pages: d.pages,
    }))
  );
  let h1 = 0x811c9dc5;
  let h2 = 0xcbf29ce4;
  for (let i = 0; i < payload.length; i++) {
    const c = payload.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c ^ (i & 0xff);
    h2 = Math.imul(h2, 0x01000193);
  }
  const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${p1}${p2}`;
}
