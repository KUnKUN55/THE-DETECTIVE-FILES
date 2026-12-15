import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  KeyRound,
  Maximize2,
  Minimize2,
  Printer,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ArchiveDocument } from '../../types/archive';
import { extractBlockText } from '../../services/archiveEngine';
import { useArchiveStore } from '../../stores/useArchiveStore';
import { DocumentPage } from './DocumentPage';
import './dossier.css';

interface DocumentViewerProps {
  doc: ArchiveDocument;
  pageIndex: number;
  onPageChange: (idx: number) => void;
  accessCodeToShare?: string;
  initialSearch?: string;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  doc,
  pageIndex,
  onPageChange,
  accessCodeToShare,
  initialSearch = '',
}) => {
  const { bookmarks, toggleBookmark } = useArchiveStore();
  const [zoom, setZoom] = useState<number>(100);
  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [fullscreen, setFullscreen] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const safePage = Math.min(Math.max(0, pageIndex), doc.pages.length - 1);
  const isBookmarked = bookmarks.some((b) => b.docId === doc.id && b.pageIndex === safePage);

  const matchingPages = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    const hits: number[] = [];
    doc.pages.forEach((pg, idx) => {
      const text = [pg.title, ...pg.blocks.map(extractBlockText)].join(' ').toLowerCase();
      if (text.includes(q)) hits.push(idx);
    });
    return hits;
  }, [doc, searchTerm]);

  const pdfHref =
    doc.collection === 'almanac' ? '/dossiers/ASHFORD_ALMANAC.pdf' : `/dossiers/${doc.id}.pdf`;

  const handleCopyCode = () => {
    if (!accessCodeToShare) return;
    navigator.clipboard?.writeText(accessCodeToShare).catch(() => undefined);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const containerClass = fullscreen
    ? 'fixed inset-0 z-50 bg-charcoal-950/98 backdrop-blur-md flex flex-col p-4 overflow-hidden'
    : 'flex flex-col space-y-3';

  return (
    <div className={containerClass}>
      {/* Reader Toolbar */}
      <div className="noir-panel rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 print:hidden">
        {/* Pagination */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 0}
            onClick={() => onPageChange(safePage - 1)}
            className="p-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-parchment-200 disabled:opacity-40"
            title="หน้าก่อนหน้า"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono text-parchment-200 px-2">
            หน้า {safePage + 1} / {doc.pages.length}
          </span>
          <button
            type="button"
            disabled={safePage >= doc.pages.length - 1}
            onClick={() => onPageChange(safePage + 1)}
            className="p-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-parchment-200 disabled:opacity-40"
            title="หน้าถัดไป"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* In-document Search */}
        <div className="flex items-center gap-1.5 flex-1 min-w-[180px] max-w-xs">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-parchment-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาคำในเอกสารนี้..."
              className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs text-parchment-100 focus:outline-none focus:border-brass-500"
            />
          </div>
          {searchTerm.trim() && (
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[11px] font-mono text-brass-300">
                {matchingPages.length > 0 ? `พบ ${matchingPages.length} หน้า` : 'ไม่พบ'}
              </span>
              {matchingPages.length > 0 && !matchingPages.includes(safePage) && (
                <button
                  type="button"
                  onClick={() => onPageChange(matchingPages[0])}
                  className="text-[11px] px-2 py-1 rounded bg-brass-500/20 text-brass-300 hover:bg-brass-500 hover:text-charcoal-950"
                >
                  ไปหน้า {matchingPages[0] + 1}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Zoom + Actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center rounded-lg bg-charcoal-900 border border-charcoal-700 p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(75, z - 10))}
              className="p-1 text-parchment-300 hover:text-brass-300"
              title="ย่อเอกสาร"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono px-1.5 text-parchment-200">{zoom}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(150, z + 10))}
              className="p-1 text-parchment-300 hover:text-brass-300"
              title="ขยายเอกสาร"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              toggleBookmark(doc.id, safePage, `${doc.reference} • ${doc.pages[safePage]?.title ?? doc.title}`)
            }
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
              isBookmarked
                ? 'bg-brass-500 text-charcoal-950 border-brass-300 font-semibold'
                : 'bg-charcoal-900 hover:bg-charcoal-800 text-parchment-200 border-charcoal-700'
            }`}
            title="คั่นหน้าเอกสารนี้"
          >
            {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isBookmarked ? 'คั่นหน้าแล้ว' : 'คั่นหน้า'}</span>
          </button>

          <a
            href={pdfHref}
            download
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-xs text-brass-300"
            title={
              accessCodeToShare
                ? `ดาวน์โหลด PDF (เข้ารหัสด้วยรหัส ${accessCodeToShare})`
                : 'ดาวน์โหลดไฟล์ PDF สำหรับพิมพ์'
            }
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">PDF</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="p-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-parchment-300"
            title="พิมพ์เอกสารหน้านี้"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className="p-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-parchment-300"
            title={fullscreen ? 'ออกจากโหมดเต็มจอ' : 'ขยายเต็มหน้าจอ'}
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Shareable Access Code Bar (for 2nd device #/archive or encrypted PDF) */}
      {accessCodeToShare && (
        <div className="rounded-xl bg-charcoal-900/90 border border-brass-500/35 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs print:hidden">
          <div className="flex items-center gap-2 text-parchment-200">
            <KeyRound className="w-3.5 h-3.5 text-brass-400 shrink-0" />
            <span>
              รหัสเปิดเอกสารบนอุปกรณ์ที่ 2 (<span className="font-mono text-brass-300">#/archive</span>) และรหัสเปิดไฟล์ PDF:
            </span>
            <code className="px-2 py-0.5 rounded bg-charcoal-950 border border-brass-500/50 text-brass-300 font-mono font-bold tracking-wider">
              {accessCodeToShare}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-brass-500/15 hover:bg-brass-500 text-brass-300 hover:text-charcoal-950 transition-colors font-medium"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedCode ? 'คัดลอกแล้ว' : 'คัดลอกรหัส'}
          </button>
        </div>
      )}

      {/* Paper Viewport */}
      <div className={`overflow-auto rounded-xl ${fullscreen ? 'flex-1 bg-charcoal-900/60 p-4' : 'max-h-[76vh]'}`}>
        <div
          className="mx-auto transition-transform origin-top"
          style={{
            width: `${Math.min(100, zoom)}%`,
            maxWidth: zoom > 100 ? `${Math.round(860 * (zoom / 100))}px` : '860px',
            fontSize: `${zoom}%`,
          }}
        >
          <DocumentPage doc={doc} pageIndex={safePage} highlightQuery={searchTerm} showHeader />
        </div>
      </div>
    </div>
  );
};
