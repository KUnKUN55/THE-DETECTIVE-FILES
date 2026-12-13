import React from 'react';
import { Printer, X } from 'lucide-react';
import { CaseDefinition, CaseProgressState } from '../types/game';

interface Props {
  open: boolean;
  onClose: () => void;
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

/**
 * Tabletop Board-Game Print Mode (Hunt A Killer / Detective Board Game style).
 * Formats discovered case documents cleanly for browser Print / Save as PDF.
 */
export const PrintableDossierModal: React.FC<Props> = ({ open, onClose, caseDef, progress }) => {
  if (!open) return null;

  const discovered = caseDef.evidence.filter((e) =>
    progress.discoveredEvidenceIds.includes(e.id)
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/85 overflow-y-auto p-4 print:static print:bg-white print:p-0">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Non-printable toolbar */}
        <div className="flex items-center justify-between gap-3 noir-panel rounded-xl p-4 print:hidden sticky top-2 z-20">
          <div>
            <h2 className="font-serif text-xl text-parchment-50">
              ชุดเอกสารสำหรับพิมพ์ลงโต๊ะ (Tabletop Dossier Print Mode)
            </h2>
            <p className="text-xs text-parchment-300">
              รวมแฟ้มมอบหมายคดี คู่มือนิติเวช และหลักฐานที่ค้นพบแล้ว ({discovered.length} ชิ้น) — กดพิมพ์หรือเลือก &quot;Save as PDF&quot;
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
            >
              <Printer className="w-4 h-4" />
              พิมพ์ / บันทึกเป็น PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-charcoal-800 hover:bg-charcoal-700 text-parchment-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div className="printable-dossier bg-[#faf6ee] text-[#181512] rounded-xl p-8 space-y-8 shadow-2xl print:shadow-none print:rounded-none print:p-0">
          {/* Cover Header */}
          <div className="border-b-2 border-[#181512] pb-4 flex items-start justify-between gap-4">
            <div>
              <div className="font-mono text-xs tracking-widest uppercase text-[#6e1c24]">
                THE DETECTIVE FILES — ASHFORD CITY ARCHIVE (1994)
              </div>
              <h1 className="font-serif text-3xl font-bold mt-1">
                {caseDef.caseNumber}: {caseDef.title}
              </h1>
              <div className="font-mono text-xs text-[#4a423a] mt-0.5">
                {caseDef.englishTitle} • {caseDef.incidentDate} • ผู้เสียหาย: {caseDef.victimName}
              </div>
            </div>
            <div className="border-2 border-[#6e1c24] text-[#6e1c24] font-mono text-xs px-3 py-1 font-bold uppercase">
              CASE DOSSIER
            </div>
          </div>

          {/* Briefing */}
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold border-b border-[#181512]/20 pb-1">
              รายงานเปิดแฟ้มคดี (Case Briefing)
            </h2>
            {caseDef.briefingReport.map((p, i) => (
              <p key={i} className="text-sm leading-7">
                {p}
              </p>
            ))}
          </section>

          {/* Inspector Gray's Quick Forensic Formula Box */}
          <section className="p-4 border border-[#181512]/30 rounded-lg bg-[#f3ebd9] space-y-1 text-xs">
            <div className="font-mono font-bold uppercase text-[#6e1c24]">
              คู่มือนิติเวชของสารวัตรเกรย์ (Quick Reference)
            </div>
            <p>
              • <strong>Algor Mortis (ห้อง ~19°C):</strong> อุณหภูมิปกติ 37.0°C → คงที่ ~30 นาทีแรก → ลดลง ~0.8–1.1°C ต่อชั่วโมง (สูตร: ((37.0 − T) ÷ 1.0) + 0.5 ชม.)
            </p>
            <p>
              • <strong>การย่อยอาหาร:</strong> มื้อหนักใช้เวลา 4–6 ชม. เหลือ ~65% = ย่อยไปแล้ว ~2 ชม. และหยุดทันทีเมื่อเสียชีวิต
            </p>
          </section>

          {/* Discovered Evidence Prints */}
          <section className="space-y-5">
            <h2 className="font-serif text-xl font-bold border-b border-[#181512]/20 pb-1">
              หลักฐานและเอกสารที่ค้นพบ ({discovered.length} ชิ้น)
            </h2>
            {discovered.map((ev) => (
              <article
                key={ev.id}
                className="border border-[#181512]/25 rounded-lg p-4 space-y-2 break-inside-avoid"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#181512]/15 pb-1.5">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#6e1c24] mr-2">
                      {ev.code}
                    </span>
                    <span className="font-serif text-base font-bold">{ev.title}</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#555]">{ev.discoveredDate}</span>
                </div>
                <p className="text-xs text-[#333] leading-relaxed">{ev.description}</p>
                {ev.document?.fields && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs pt-1">
                    {ev.document.fields.map((f, idx) => (
                      <div key={idx} className="bg-[#f3ebd9]/70 px-2 py-1 rounded">
                        <span className="font-semibold">{f.label}: </span>
                        <span>{f.value}</span>
                      </div>
                    ))}
                  </div>
                )}
                {ev.document?.paragraphs && (
                  <div className="space-y-1 text-xs leading-relaxed pt-1">
                    {ev.document.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                )}
                {ev.document?.tableHeaders && ev.document?.tableRows && (
                  <table className="w-full text-[11px] border-collapse mt-1">
                    <thead>
                      <tr className="border-b border-[#181512]/40">
                        {ev.document.tableHeaders.map((h, i) => (
                          <th key={i} className="text-left py-1 pr-2 font-mono">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ev.document.tableRows.map((row, ri) => (
                        <tr key={ri} className="border-b border-[#181512]/10">
                          {row.map((cell, ci) => (
                            <td key={ci} className="py-1 pr-2 align-top">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </article>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
};
