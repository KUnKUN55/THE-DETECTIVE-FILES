import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  KeyRound,
  Lock,
  Printer,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { ALMANAC_VOLUMES, CASE_DOSSIERS, SEALED_DOCUMENTS } from '../../data/archive';
import { getDocumentAccessStatus } from '../../services/archiveEngine';
import { useGameStore } from '../../stores/useGameStore';
import { useArchiveStore } from '../../stores/useArchiveStore';

interface PrintCenterProps {
  activeCaseId?: string;
  onOpenDigitalFallback?: (docId: string) => void;
}

export const PrintCenter: React.FC<PrintCenterProps> = ({
  activeCaseId,
  onOpenDigitalFallback,
}) => {
  const { cases, settings } = useGameStore();
  const { unlockedCodes } = useArchiveStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const readerUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#/archive`
      : '#/archive';

  const copyText = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Banner: Second-Device Reader & Combined Almanac */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="noir-panel rounded-xl p-5 border border-brass-500/40 space-y-3">
          <div className="flex items-center gap-2 text-brass-300">
            <Smartphone className="w-5 h-5" />
            <h3 className="font-serif text-xl text-parchment-50">
              เครื่องอ่านหอจดหมายเหตุสำหรับอุปกรณ์ที่ 2
            </h3>
          </div>
          <p className="text-xs text-parchment-300 leading-relaxed">
            ให้ <strong>{settings.detectiveTwoName}</strong> เปิดลิงก์นี้บนแท็บเล็ต โทรศัพท์ หรือหน้าต่างแยกต่างหาก —
            Almanac เล่ม 1–20 เปิดอ่านได้ทันที ส่วน Dossier รายคดีและเอกสารผนึกให้กรอก Access Code ด้านล่าง
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs font-mono text-brass-300 truncate">
              {readerUrl}
            </code>
            <button
              type="button"
              onClick={() => copyText('reader-url', readerUrl)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-charcoal-800 hover:bg-charcoal-700 text-xs text-parchment-100 border border-charcoal-600"
            >
              {copiedId === 'reader-url' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === 'reader-url' ? 'คัดลอกแล้ว' : 'คัดลอกลิงก์'}
            </button>
            <a
              href="#/archive"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              เปิดหน้าต่างใหม่
            </a>
          </div>
        </div>

        <div className="noir-panel rounded-xl p-5 border border-emerald-500/35 space-y-3">
          <div className="flex items-center gap-2 text-emerald-300">
            <Printer className="w-5 h-5" />
            <h3 className="font-serif text-xl text-parchment-50">
              Ashford City Almanac (ฉบับรวมเล่ม 1–20 PDF)
            </h3>
          </div>
          <p className="text-xs text-parchment-300 leading-relaxed">
            หนังสืออ้างอิงสาธารณะของเมืองแอชฟอร์ด ครบทั้ง {ALMANAC_VOLUMES.length} เล่ม (สมุดโทรศัพท์ ตารางรถไฟ
            แผนที่กริด 10×10 ตาราง Vigenère แค็ตตาล็อกอุปกรณ์ทางการแพทย์ ฯลฯ) — พิมพ์วางบนโต๊ะได้ทันที ไม่มีรหัสผ่าน
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/dossiers/ASHFORD_ALMANAC.pdf"
              download="ASHFORD_ALMANAC.pdf"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              <Download className="w-4 h-4" />
              ดาวน์โหลด ASHFORD_ALMANAC.pdf
            </a>
            {onOpenDigitalFallback && (
              <button
                type="button"
                onClick={() => onOpenDigitalFallback('ALM-01')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-xs text-parchment-200"
              >
                <BookOpen className="w-3.5 h-3.5 text-brass-400" />
                เปิดอ่านในหน้านี้ชั่วคราว
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 12 Case Dossiers (Encrypted PDFs) */}
      <div className="noir-panel rounded-xl p-5 space-y-3.5">
        <div>
          <h3 className="font-serif text-xl text-parchment-50 flex items-center gap-2">
            <FileText className="w-5 h-5 text-brass-400" />
            แฟ้ม Dossier ประจำคดี (12 เล่ม — เข้ารหัส PDF ด้วย Access Code)
          </h3>
          <p className="text-xs text-parchment-300/80 mt-0.5">
            ไฟล์ PDF ของแต่ละคดีถูกล็อกด้วยรหัสผ่าน AES-256 เดียวกับ Access Code ที่แสดงด้านล่าง เพื่อให้คุณพิมพ์หรือโหลดเก็บไว้ล่วงหน้าได้โดยไม่สปอยล์เนื้อหาคดีถัดไป
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {CASE_DOSSIERS.map((doc) => {
            const status = getDocumentAccessStatus(doc, {
              mode: 'in-game',
              cases,
              campaignFreePlay: settings.campaignFreePlay,
              unlockedCodes,
            });
            const isCurrent = doc.caseId === activeCaseId;

            return (
              <div
                key={doc.id}
                className={`rounded-xl p-3.5 border flex flex-col justify-between gap-2.5 ${
                  isCurrent
                    ? 'bg-charcoal-900 border-brass-400/70 ring-1 ring-brass-400/35'
                    : status.unlocked
                      ? 'bg-charcoal-950/75 border-charcoal-700'
                      : 'bg-charcoal-950/45 border-charcoal-800/80 opacity-85'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-brass-400 font-semibold">
                      {doc.id} • {doc.reference}
                    </span>
                    {status.unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-sage-800/70 text-emerald-200 border border-emerald-500/35">
                        <ShieldCheck className="w-3 h-3" /> ปลดล็อกแล้ว
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-charcoal-800 text-parchment-400">
                        <Lock className="w-3 h-3" /> ล็อกอยู่
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-parchment-100 leading-snug">
                    {doc.title}
                  </div>
                  <div className="text-[11px] text-parchment-400 line-clamp-2">{doc.summary}</div>
                </div>

                <div className="space-y-2 pt-2 border-t border-charcoal-800">
                  {status.unlocked && status.codeToShare ? (
                    <div className="flex items-center justify-between gap-2 bg-charcoal-950 rounded-lg px-2.5 py-1.5 border border-brass-500/35">
                      <span className="text-[11px] font-mono text-brass-300 font-bold tracking-wider flex items-center gap-1.5">
                        <KeyRound className="w-3 h-3" />
                        {status.codeToShare}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(doc.id, status.codeToShare!)}
                        className="text-[11px] text-parchment-300 hover:text-brass-300 inline-flex items-center gap-1"
                      >
                        {copiedId === doc.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        {copiedId === doc.id ? 'คัดลอก' : 'คัดลอก'}
                      </button>
                    </div>
                  ) : (
                    <p className="text-[11px] text-parchment-400 italic">
                      เงื่อนไขปลดรหัส: {status.hint}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5">
                    <a
                      href={`/dossiers/${doc.id}.pdf`}
                      download={`${doc.id}.pdf`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-charcoal-800 hover:bg-charcoal-700 border border-charcoal-600 text-xs text-parchment-100"
                    >
                      <Download className="w-3.5 h-3.5 text-brass-400" />
                      โหลด {doc.id}.pdf
                    </a>
                    {status.unlocked && onOpenDigitalFallback && (
                      <button
                        type="button"
                        onClick={() => onOpenDigitalFallback(doc.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-brass-500/15 hover:bg-brass-500 text-brass-300 hover:text-charcoal-950 text-xs font-medium transition-colors"
                      >
                        เปิดอ่าน
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6 Sealed Bonus Documents */}
      <div className="noir-panel rounded-xl p-5 space-y-3.5">
        <div>
          <h3 className="font-serif text-xl text-parchment-50 flex items-center gap-2">
            <Lock className="w-5 h-5 text-burgundy-400" />
            เอกสารผนึกพิเศษ (6 ฉบับ — เนื้อหาเสริมไม่บังคับต่อปริศนา)
          </h3>
          <p className="text-xs text-parchment-300/80 mt-0.5">
            แฟ้มลับที่จะเปิดออกเมื่อปิดคดี พบหลักฐานสำคัญ หรือค้นพบรหัสผ่านระหว่างสืบสวน
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {SEALED_DOCUMENTS.map((doc) => {
            const status = getDocumentAccessStatus(doc, {
              mode: 'in-game',
              cases,
              campaignFreePlay: settings.campaignFreePlay,
              unlockedCodes,
            });

            return (
              <div
                key={doc.id}
                className="rounded-xl p-3.5 bg-charcoal-950/75 border border-burgundy-700/40 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-rose-300 font-semibold">
                      {doc.id} • SEALED
                    </span>
                    {status.unlocked ? (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sage-800/70 text-emerald-200">
                        ปลดผนึกแล้ว
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-burgundy-900/60 text-rose-200">
                        ปิดผนึก
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-parchment-100">{doc.title}</div>
                </div>

                <div className="space-y-2 pt-2 border-t border-charcoal-800">
                  {status.unlocked && status.codeToShare ? (
                    <div className="flex items-center justify-between gap-2 bg-charcoal-900 rounded-lg px-2.5 py-1.5 border border-brass-500/35">
                      <span className="text-[11px] font-mono text-brass-300 font-bold">
                        {status.codeToShare}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(doc.id, status.codeToShare!)}
                        className="text-[11px] text-parchment-300 hover:text-brass-300"
                      >
                        {copiedId === doc.id ? 'คัดลอกแล้ว' : 'คัดลอก'}
                      </button>
                    </div>
                  ) : (
                    <p className="text-[11px] text-parchment-400 italic">{status.hint}</p>
                  )}

                  <div className="flex items-center gap-1.5">
                    <a
                      href={`/dossiers/${doc.id}.pdf`}
                      download={`${doc.id}.pdf`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-charcoal-800 hover:bg-charcoal-700 border border-charcoal-600 text-xs text-parchment-100"
                    >
                      <Download className="w-3.5 h-3.5 text-rose-300" />
                      โหลด {doc.id}.pdf
                    </a>
                    {status.unlocked && onOpenDigitalFallback && (
                      <button
                        type="button"
                        onClick={() => onOpenDigitalFallback(doc.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-brass-500/15 hover:bg-brass-500 text-brass-300 hover:text-charcoal-950 text-xs font-medium"
                      >
                        เปิดอ่าน
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
