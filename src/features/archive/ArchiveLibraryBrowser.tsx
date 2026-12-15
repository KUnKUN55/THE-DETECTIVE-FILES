import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  FileText,
  KeyRound,
  Library,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ArchiveCollection, ArchiveDocument } from '../../types/archive';
import type { CaseProgressState } from '../../types/game';
import {
  ARCHIVE_DOCUMENTS,
  getArchiveDocument,
  getCaseDossier,
} from '../../data/archive';
import {
  getDocumentAccessStatus,
  searchArchiveDocuments,
} from '../../services/archiveEngine';
import { useArchiveStore } from '../../stores/useArchiveStore';
import { DocumentViewer } from './DocumentViewer';

interface ArchiveLibraryBrowserProps {
  mode: 'in-game' | 'standalone';
  cases: Record<string, CaseProgressState | undefined>;
  campaignFreePlay: boolean;
  activeCaseId?: string;
  highlightedDocIds?: string[];
}

type FilterTab = 'all' | ArchiveCollection | 'bookmarks';

export const ArchiveLibraryBrowser: React.FC<ArchiveLibraryBrowserProps> = ({
  mode,
  cases,
  campaignFreePlay,
  activeCaseId,
  highlightedDocIds = [],
}) => {
  const {
    selectedDocId,
    selectedPageIndex,
    bookmarks,
    unlockedCodes,
    openDocument,
    setPageIndex,
    removeBookmark,
    submitAccessCode,
  } = useArchiveStore();

  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [globalQuery, setGlobalQuery] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [viewerHighlight, setViewerHighlight] = useState('');

  const accessMap = useMemo(() => {
    const map: Record<string, ReturnType<typeof getDocumentAccessStatus>> = {};
    for (const doc of ARCHIVE_DOCUMENTS) {
      map[doc.id] = getDocumentAccessStatus(doc, {
        mode,
        cases,
        campaignFreePlay,
        unlockedCodes,
      });
    }
    return map;
  }, [mode, cases, campaignFreePlay, unlockedCodes]);

  const unlockedDocs = useMemo(
    () => ARCHIVE_DOCUMENTS.filter((d) => accessMap[d.id]?.unlocked),
    [accessMap]
  );

  const searchHits = useMemo(() => {
    if (!globalQuery.trim()) return [];
    return searchArchiveDocuments(unlockedDocs, globalQuery);
  }, [unlockedDocs, globalQuery]);

  const filteredCatalog = useMemo(() => {
    if (filterTab === 'all') return ARCHIVE_DOCUMENTS;
    if (filterTab === 'bookmarks') return [];
    return ARCHIVE_DOCUMENTS.filter((d) => d.collection === filterTab);
  }, [filterTab]);

  const selectedDoc: ArchiveDocument =
    getArchiveDocument(selectedDocId) ?? ARCHIVE_DOCUMENTS[0];
  const selectedStatus = accessMap[selectedDoc.id] ?? { unlocked: false, via: 'locked' };
  const currentDossier = activeCaseId ? getCaseDossier(activeCaseId) : undefined;

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitAccessCode(selectedDoc.id, codeInput);
    if (!res.ok) {
      setCodeError(res.error ?? 'รหัสไม่ถูกต้อง');
    } else {
      setCodeError('');
      setCodeInput('');
    }
  };

  return (
    <div className="space-y-4">
      {/* Quick Case Context Bar */}
      {(currentDossier || highlightedDocIds.length > 0) && (
        <div className="noir-panel rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 border border-brass-500/35">
          <div className="flex items-center gap-2 text-xs text-parchment-200">
            <Sparkles className="w-4 h-4 text-brass-400 shrink-0" />
            <span>เอกสารอ้างอิงที่เกี่ยวข้องกับคดีปัจจุบัน:</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {Array.from(
              new Set([
                ...(currentDossier ? [currentDossier.id] : []),
                ...highlightedDocIds,
              ])
            ).map((docId) => {
              const doc = getArchiveDocument(docId);
              if (!doc) return null;
              const isSelected = selectedDoc.id === docId;
              return (
                <button
                  key={docId}
                  type="button"
                  onClick={() => {
                    setViewerHighlight('');
                    openDocument(docId, 0);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-colors ${
                    isSelected
                      ? 'bg-brass-500 text-charcoal-950 border-brass-300 font-bold'
                      : 'bg-charcoal-900 hover:bg-charcoal-800 text-brass-300 border-brass-500/40'
                  }`}
                >
                  {doc.id} • {doc.title.slice(0, 26)}
                  {doc.title.length > 26 ? '…' : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Split Layout: Left Catalog + Right Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Sidebar Catalog */}
        <aside className="lg:col-span-4 xl:col-span-3 noir-panel rounded-xl p-3.5 space-y-3">
          {/* Global Full-Text Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-parchment-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="ค้นหาข้ามทุกเอกสารที่ปลดล็อก..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs text-parchment-100 focus:outline-none focus:border-brass-500"
            />
          </div>

          {/* Filter Pills */}
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {(
              [
                { id: 'all', label: `ทั้งหมด (${ARCHIVE_DOCUMENTS.length})`, icon: <Library className="w-3.5 h-3.5" /> },
                { id: 'almanac', label: 'Almanac (20)', icon: <BookOpen className="w-3.5 h-3.5" /> },
                { id: 'dossier', label: 'Dossier (12)', icon: <FileText className="w-3.5 h-3.5" /> },
                { id: 'sealed', label: 'ผนึกพิเศษ (6)', icon: <Lock className="w-3.5 h-3.5" /> },
                { id: 'bookmarks', label: `คั่นหน้า (${bookmarks.length})`, icon: <BookMarked className="w-3.5 h-3.5" /> },
              ] as { id: FilterTab; label: string; icon: React.ReactNode }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border transition-colors ${
                  tab.id === 'bookmarks' ? 'col-span-2' : ''
                } ${
                  filterTab === tab.id
                    ? 'bg-brass-500 text-charcoal-950 border-brass-300 font-semibold'
                    : 'bg-charcoal-900 text-parchment-300 border-charcoal-800 hover:border-brass-500/40'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Search Results OR Bookmarks OR Catalog List */}
          <div className="max-h-[62vh] overflow-y-auto pr-1 space-y-1.5">
            {globalQuery.trim() ? (
              searchHits.length === 0 ? (
                <div className="text-center py-8 text-xs text-parchment-400">
                  ไม่พบคำว่า &ldquo;{globalQuery}&rdquo; ในเอกสารที่ปลดล็อกแล้ว
                </div>
              ) : (
                searchHits.map((hit) => (
                  <button
                    key={`${hit.doc.id}-${hit.pageIndex}`}
                    type="button"
                    onClick={() => {
                      setViewerHighlight(globalQuery);
                      openDocument(hit.doc.id, hit.pageIndex);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                      selectedDoc.id === hit.doc.id
                        ? 'bg-brass-500/15 border-brass-400/70'
                        : 'bg-charcoal-950/75 border-charcoal-800 hover:border-brass-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-brass-300">
                      <span>{hit.doc.id}</span>
                      <span>หน้า {hit.pageIndex + 1}</span>
                    </div>
                    <div className="text-xs font-semibold text-parchment-100 mt-0.5">
                      {hit.doc.title}
                    </div>
                    <p className="text-[11px] text-parchment-400 line-clamp-2 mt-1">
                      {hit.snippet}
                    </p>
                  </button>
                ))
              )
            ) : filterTab === 'bookmarks' ? (
              bookmarks.length === 0 ? (
                <div className="text-center py-8 text-xs text-parchment-400">
                  ยังไม่มีหน้าที่คั่นไว้ — กดปุ่ม &ldquo;คั่นหน้า&rdquo; ด้านบนเอกสารเพื่อบันทึกจุดอ้างอิงสำคัญ
                </div>
              ) : (
                bookmarks.map((bm) => (
                  <div
                    key={`${bm.docId}-${bm.pageIndex}`}
                    className="flex items-center gap-1.5 p-2 rounded-lg bg-charcoal-950/80 border border-charcoal-800"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setViewerHighlight('');
                        openDocument(bm.docId, bm.pageIndex);
                      }}
                      className="flex-1 text-left"
                    >
                      <div className="text-[10px] font-mono text-brass-300">
                        {bm.docId} • หน้า {bm.pageIndex + 1}
                      </div>
                      <div className="text-xs text-parchment-100 line-clamp-1">{bm.label}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBookmark(bm.docId, bm.pageIndex)}
                      className="p-1 text-parchment-400 hover:text-rose-400"
                      title="ลบคั่นหน้า"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )
            ) : (
              filteredCatalog.map((doc) => {
                const st = accessMap[doc.id];
                const active = selectedDoc.id === doc.id;
                const isRelevant =
                  doc.caseId === activeCaseId || highlightedDocIds.includes(doc.id);

                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      setViewerHighlight('');
                      setCodeError('');
                      openDocument(doc.id, 0);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                      active
                        ? 'bg-brass-500/20 border-brass-400 text-parchment-50'
                        : 'bg-charcoal-950/70 border-charcoal-800 hover:border-brass-500/40 text-parchment-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-brass-400">
                        {doc.id} • {doc.reference}
                      </span>
                      {st?.unlocked ? (
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-parchment-400/70 shrink-0" />
                      )}
                    </div>
                    <div className="text-xs font-semibold leading-snug mt-0.5 flex items-center gap-1.5">
                      <span className="line-clamp-1">{doc.title}</span>
                    </div>
                    {isRelevant && (
                      <span className="inline-block mt-1 text-[10px] font-mono px-1.5 py-0.2 rounded bg-burgundy-800/70 text-parchment-100">
                        เกี่ยวข้องกับคดีนี้
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Document Viewer OR Locked Gate */}
        <section className="lg:col-span-8 xl:col-span-9 min-w-0">
          {selectedStatus.unlocked ? (
            <DocumentViewer
              key={`${selectedDoc.id}-${viewerHighlight}`}
              doc={selectedDoc}
              pageIndex={selectedPageIndex}
              onPageChange={setPageIndex}
              accessCodeToShare={selectedStatus.codeToShare}
              initialSearch={viewerHighlight}
            />
          ) : (
            <div className="noir-panel rounded-2xl p-8 max-w-xl mx-auto text-center space-y-5 border border-brass-500/40">
              <div className="w-16 h-16 rounded-full bg-burgundy-900/40 border border-brass-500/50 flex items-center justify-center mx-auto">
                <Lock className="w-8 h-8 text-brass-300" />
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-mono uppercase tracking-widest text-brass-400">
                  {selectedDoc.id} • {selectedDoc.reference} • {selectedDoc.classification}
                </div>
                <h3 className="font-serif text-2xl text-parchment-50">{selectedDoc.title}</h3>
                <p className="text-xs font-serif italic text-parchment-400">
                  {selectedDoc.titleEn}
                </p>
              </div>

              <div className="rounded-xl bg-charcoal-950/85 border border-charcoal-800 p-4 text-left space-y-1.5">
                <div className="text-[11px] font-mono text-brass-300 uppercase">
                  เงื่อนไขการเปิดผนึกเอกสาร
                </div>
                <p className="text-xs text-parchment-200 leading-relaxed">
                  {selectedStatus.hint ?? 'เอกสารนี้ยังปิดผนึกอยู่ — ปลดล็อกได้ด้วย Access Code หรือรหัสผ่านจากเกม'}
                </p>
              </div>

              <form onSubmit={handleUnlockSubmit} className="space-y-2.5">
                <label className="block text-xs text-parchment-300">
                  {selectedStatus.requiresPassword
                    ? 'กรอกรหัสผ่านลับเพื่อปลดผนึกเอกสารนี้:'
                    : 'กรอก Access Code (เช่น ASH-01-KQ7M) เพื่อปลดล็อก:'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder={selectedStatus.requiresPassword ? 'พิมพ์รหัสผ่าน...' : 'ASH-XX-XXXX'}
                    className="flex-1 px-3.5 py-2.5 rounded-lg bg-charcoal-950 border border-charcoal-700 font-mono text-sm uppercase tracking-wider text-parchment-50 focus:outline-none focus:border-brass-500"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
                  >
                    <KeyRound className="w-4 h-4" />
                    ปลดผนึก
                  </button>
                </div>
                {codeError && <p className="text-xs text-rose-400">{codeError}</p>}
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
