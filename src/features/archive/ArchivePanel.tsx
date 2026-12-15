import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Library,
  Lock,
  Printer,
  Users,
} from 'lucide-react';
import type { CaseDefinition, CaseProgressState } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';
import { useArchiveStore } from '../../stores/useArchiveStore';
import { getCaseDossier } from '../../data/archive';
import { ArchiveLibraryBrowser } from './ArchiveLibraryBrowser';
import { FieldBriefingBoard } from './FieldBriefingBoard';
import { PrintCenter } from './PrintCenter';

interface ArchivePanelProps {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

export const ArchivePanel: React.FC<ArchivePanelProps> = ({ caseDef, progress }) => {
  const {
    cases,
    settings,
    activeDetectiveTurn,
    setActiveDetectiveTurn,
  } = useGameStore();
  const { openDocument } = useArchiveStore();

  const [showPrintCenter, setShowPrintCenter] = useState(false);
  const [physicalDigitalOverride, setPhysicalDigitalOverride] = useState(false);

  const xrefDocIds = useMemo(
    () =>
      caseDef.puzzles
        .filter((p) => p.type === 'cross-reference' && p.crossReference)
        .flatMap((p) => p.crossReference!.referenceDocumentIds),
    [caseDef]
  );

  // When switching cases, ensure the case's dossier is readily accessible
  const caseDossier = getCaseDossier(caseDef.id);
  useEffect(() => {
    setPhysicalDigitalOverride(false);
  }, [caseDef.id, settings.investigationMode]);

  // ASYMMETRIC MODE — D1 (Field Investigator) cannot open Archive directly
  if (settings.investigationMode === 'asymmetric' && activeDetectiveTurn === 'D1') {
    return (
      <div className="space-y-6 pb-8 max-w-4xl mx-auto">
        <div className="noir-panel rounded-2xl p-7 text-center space-y-4 border border-brass-500/45">
          <div className="w-14 h-14 rounded-full bg-brass-500/15 border border-brass-500/50 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-brass-300" />
          </div>
          <h2 className="font-serif text-2xl text-parchment-50">
            หอจดหมายเหตุเมืองแอชฟอร์ด — พื้นที่เฉพาะบทบาท ({settings.detectiveTwoName})
          </h2>
          <p className="text-sm text-parchment-300 leading-relaxed max-w-2xl mx-auto">
            ในโหมดแบ่งบทบาท 2 คน (Asymmetric) <strong>{settings.detectiveOneName}</strong> รับหน้าที่สายภาคสนาม
            (แผนที่ สอบปากคำ หลักฐาน) ส่วน <strong>{settings.detectiveTwoName}</strong> รับหน้าที่นักวิเคราะห์หอจดหมายเหตุ
            (ค้นคว้า Almanac 20 เล่ม, Dossier รายคดี และห้องไขปริศนา)
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveDetectiveTurn('D2')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
            >
              <Users className="w-4 h-4" />
              ส่งเครื่องให้ {settings.detectiveTwoName} เข้าหอจดหมายเหตุ
            </button>
            <a
              href="#/archive"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-charcoal-900 hover:bg-charcoal-800 border border-brass-500/35 text-xs text-brass-300"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              เปิดบนอุปกรณ์ที่ 2 (#/archive)
            </a>
          </div>
        </div>

        {/* Player A still sees their Field Briefing Board cleanly */}
        <FieldBriefingBoard caseDef={caseDef} progress={progress} />
      </div>
    );
  }

  // PHYSICAL / 2ND-DEVICE MODE — Default to PrintCenter with optional digital peek
  if (settings.investigationMode === 'physical' && !physicalDigitalOverride) {
    return (
      <div className="space-y-5 pb-8">
        <div className="noir-panel rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 border border-emerald-500/35">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-300">
              PHYSICAL / SECOND-DEVICE MODE
            </div>
            <h2 className="font-serif text-2xl text-parchment-50 flex items-center gap-2 mt-0.5">
              <Printer className="w-5 h-5 text-brass-400" />
              ศูนย์เอกสารพิมพ์และอุปกรณ์ที่ 2 (Print & Second-Device Hub)
            </h2>
            <p className="text-xs text-parchment-300/85 mt-1">
              เครื่องนี้แสดงข้อมูลภาคสนามทั้งหมด — ใช้ Access Code ด้านล่างเปิดแฟ้มบนกระดาษ PDF หรือบนอุปกรณ์ที่ 2 (<span className="font-mono text-brass-300">#/archive</span>)
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (caseDossier) openDocument(caseDossier.id, 0);
              setPhysicalDigitalOverride(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-brass-500/40 text-xs text-brass-300"
          >
            <BookOpen className="w-4 h-4" />
            เปิดอ่านหอจดหมายเหตุในหน้านี้ชั่วคราว
          </button>
        </div>

        <FieldBriefingBoard caseDef={caseDef} progress={progress} compact />

        <PrintCenter
          activeCaseId={caseDef.id}
          onOpenDigitalFallback={(docId) => {
            openDocument(docId, 0);
            setPhysicalDigitalOverride(true);
          }}
        />
      </div>
    );
  }

  // FULL CO-OP MODE or ASYMMETRIC D2 (or Physical temporary digital view)
  return (
    <div className="space-y-4 pb-8">
      <div className="noir-panel rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-parchment-50 flex items-center gap-2">
            <Library className="w-5 h-5 text-brass-400" />
            หอจดหมายเหตุเมืองแอชฟอร์ด (Ashford City Archive)
          </h2>
          <p className="text-xs text-parchment-300/80 mt-0.5">
            Ashford Almanac 20 เล่ม (สาธารณะ) • Dossier รายคดี 12 เล่ม • เอกสารผนึกพิเศษ 6 ฉบับ — ใช้เทียบข้อมูลไขว้กับหลักฐานภาคสนาม
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {settings.investigationMode === 'physical' && physicalDigitalOverride && (
            <button
              type="button"
              onClick={() => setPhysicalDigitalOverride(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/50 text-xs text-emerald-200"
            >
              <Printer className="w-3.5 h-3.5" />
              กลับสู่ศูนย์พิมพ์ / อุปกรณ์ที่ 2
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowPrintCenter((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition-colors ${
              showPrintCenter
                ? 'bg-brass-500 text-charcoal-950 border-brass-300 font-semibold'
                : 'bg-charcoal-900 hover:bg-charcoal-800 border-charcoal-700 text-parchment-200'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            {showPrintCenter ? 'กลับหน้าอ่านเอกสาร' : 'ดาวน์โหลด PDF / อุปกรณ์ที่ 2'}
          </button>

          <a
            href="#/archive"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-brass-500/35 text-xs text-brass-300"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            เปิดหน้าต่าง #/archive
          </a>
        </div>
      </div>

      {showPrintCenter ? (
        <PrintCenter
          activeCaseId={caseDef.id}
          onOpenDigitalFallback={(docId) => {
            openDocument(docId, 0);
            setShowPrintCenter(false);
          }}
        />
      ) : (
        <ArchiveLibraryBrowser
          mode="in-game"
          cases={cases}
          campaignFreePlay={settings.campaignFreePlay}
          activeCaseId={caseDef.id}
          highlightedDocIds={xrefDocIds}
        />
      )}
    </div>
  );
};
