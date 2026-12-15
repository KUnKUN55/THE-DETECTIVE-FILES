import React from 'react';
import { ArrowLeft, Download, Library, ShieldCheck } from 'lucide-react';
import { ArchiveLibraryBrowser } from './ArchiveLibraryBrowser';

/**
 * Standalone Second-Device Ashford Archive Reader mounted at `#/archive`.
 * Works completely independently without game save state:
 *   - Ashford Almanac Vol. 1–20 are public and readable immediately
 *   - Case Dossiers (DOS-01..12) & Sealed Docs (SEAL-01..12) unlock via Access Code / Password
 */
export const ArchiveReaderApp: React.FC = () => {
  const handleBackToGame = () => {
    window.location.hash = '';
  };

  return (
    <div className="min-h-screen bg-charcoal-950 text-parchment-100 flex flex-col">
      <header className="sticky top-0 z-40 bg-charcoal-950/95 backdrop-blur border-b border-brass-500/30 px-4 py-3 print:hidden">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-emblem.svg"
              alt="THE DETECTIVE FILES"
              className="w-9 h-9 rounded-full border border-brass-500/45 shadow"
            />
            <div>
              <div className="flex items-center gap-2">
                <Library className="w-4 h-4 text-brass-400" />
                <h1 className="font-serif text-lg sm:text-xl font-bold text-parchment-50 tracking-wide">
                  ASHFORD CITY ARCHIVE — SECOND-DEVICE READER
                </h1>
              </div>
              <p className="text-[11px] text-parchment-400 font-mono">
                Almanac เล่ม 1–20 เปิดอ่านอิสระ • กรอก Access Code จากเกมหลักเพื่อเปิด Dossier รายคดีและเอกสารผนึก
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-800/50 border border-emerald-500/35 text-[11px] font-mono text-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" /> SPOILER-SAFE MODE
            </span>

            <a
              href="/dossiers/ASHFORD_ALMANAC.pdf"
              download="ASHFORD_ALMANAC.pdf"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-brass-500/40 text-xs text-brass-300"
            >
              <Download className="w-3.5 h-3.5" />
              โหลด Almanac PDF
            </a>

            <button
              type="button"
              onClick={handleBackToGame}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              กลับสู่เกมหลัก
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4">
        <ArchiveLibraryBrowser mode="standalone" cases={{}} campaignFreePlay={false} />
      </main>
    </div>
  );
};
