import { create } from 'zustand';
import { getArchiveDocument } from '../data/archive';
import { verifyDocumentCode } from '../services/archiveEngine';
import { audioEngine } from '../services/audioEngine';

const STORAGE_KEY = 'the-detective-files-archive-v1';

export interface ArchiveBookmark {
  docId: string;
  pageIndex: number;
  label: string;
  createdAt: string;
}

interface PersistedArchive {
  bookmarks: ArchiveBookmark[];
  unlockedCodes: Record<string, string>;
}

function loadPersisted(): PersistedArchive {
  if (typeof localStorage === 'undefined') return { bookmarks: [], unlockedCodes: {} };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { bookmarks: [], unlockedCodes: {} };
    const parsed = JSON.parse(raw) as Partial<PersistedArchive>;
    return {
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      unlockedCodes:
        parsed.unlockedCodes && typeof parsed.unlockedCodes === 'object'
          ? parsed.unlockedCodes
          : {},
    };
  } catch {
    return { bookmarks: [], unlockedCodes: {} };
  }
}

function savePersisted(data: PersistedArchive): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

interface ArchiveStoreState {
  selectedDocId: string;
  selectedPageIndex: number;
  bookmarks: ArchiveBookmark[];
  unlockedCodes: Record<string, string>;

  openDocument: (docId: string, pageIndex?: number) => void;
  setPageIndex: (pageIndex: number) => void;
  toggleBookmark: (docId: string, pageIndex: number, label: string) => void;
  removeBookmark: (docId: string, pageIndex: number) => void;
  submitAccessCode: (docId: string, input: string) => { ok: boolean; error?: string };
  clearArchiveData: () => void;
}

const initial = loadPersisted();

export const useArchiveStore = create<ArchiveStoreState>((set, get) => ({
  selectedDocId: 'ALM-01',
  selectedPageIndex: 0,
  bookmarks: initial.bookmarks,
  unlockedCodes: initial.unlockedCodes,

  openDocument: (docId, pageIndex = 0) => {
    audioEngine.playSfx('paper');
    set({ selectedDocId: docId, selectedPageIndex: pageIndex });
  },

  setPageIndex: (pageIndex) => {
    audioEngine.playSfx('paper');
    set({ selectedPageIndex: Math.max(0, pageIndex) });
  },

  toggleBookmark: (docId, pageIndex, label) => {
    const cur = get().bookmarks;
    const exists = cur.some((b) => b.docId === docId && b.pageIndex === pageIndex);
    const next = exists
      ? cur.filter((b) => !(b.docId === docId && b.pageIndex === pageIndex))
      : [{ docId, pageIndex, label, createdAt: new Date().toISOString() }, ...cur];
    audioEngine.playSfx('pin');
    savePersisted({ bookmarks: next, unlockedCodes: get().unlockedCodes });
    set({ bookmarks: next });
  },

  removeBookmark: (docId, pageIndex) => {
    const next = get().bookmarks.filter((b) => !(b.docId === docId && b.pageIndex === pageIndex));
    savePersisted({ bookmarks: next, unlockedCodes: get().unlockedCodes });
    set({ bookmarks: next });
  },

  submitAccessCode: (docId, input) => {
    const doc = getArchiveDocument(docId);
    if (!doc) return { ok: false, error: 'ไม่พบเอกสารที่ระบุ' };
    if (!verifyDocumentCode(doc, input)) {
      audioEngine.playSfx('click');
      return {
        ok: false,
        error:
          doc.access.type === 'password'
            ? 'รหัสผ่านไม่ถูกต้อง ตรวจสอบคำใบ้จากหลักฐานในคดีอีกครั้ง'
            : 'Access Code ไม่ถูกต้อง (รูปแบบเช่น ASH-01-XXXX)',
      };
    }
    const nextCodes = { ...get().unlockedCodes, [docId]: input.trim().toUpperCase() };
    audioEngine.playSfx('unlock');
    savePersisted({ bookmarks: get().bookmarks, unlockedCodes: nextCodes });
    set({ unlockedCodes: nextCodes });
    return { ok: true };
  },

  clearArchiveData: () => {
    savePersisted({ bookmarks: [], unlockedCodes: {} });
    set({ bookmarks: [], unlockedCodes: {} });
  },
}));
