import React from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Eye,
  Lock,
  MessageCircle,
  Radio,
} from 'lucide-react';
import type { CaseDefinition, CaseProgressState } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';

interface FieldBriefingBoardProps {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
  compact?: boolean;
}

/**
 * Player A (Field Investigator) briefing board for the case's Cross-Reference puzzle.
 * Shows ONLY field briefing prompts, field evidence readiness, and verbal communication cues —
 * NEVER exposes archive tables, archive answers, or Player B's private documents.
 */
export const FieldBriefingBoard: React.FC<FieldBriefingBoardProps> = ({
  caseDef,
  progress,
  compact = false,
}) => {
  const { openEvidenceViewer, setActiveTab, settings } = useGameStore();
  const xrefPuzzles = caseDef.puzzles.filter(
    (p) => p.type === 'cross-reference' && p.crossReference
  );

  if (xrefPuzzles.length === 0) return null;

  return (
    <div
      className={`noir-panel rounded-xl border border-brass-500/35 ${
        compact ? 'p-4 space-y-3' : 'p-5 space-y-4'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-brass-400" />
          <h3 className="font-serif text-lg sm:text-xl text-parchment-50">
            กระดานภารกิจภาคสนาม ({settings.detectiveOneName})
          </h3>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-charcoal-900 border border-brass-500/40 text-brass-300">
          FIELD → ARCHIVE BRIEFING
        </span>
      </div>

      {xrefPuzzles.map((puzzle) => {
        const spec = puzzle.crossReference!;
        const isSolved = progress.solvedPuzzleIds.includes(puzzle.id);
        const allFound = puzzle.requiredEvidenceIds.every((id) =>
          progress.discoveredEvidenceIds.includes(id)
        );

        return (
          <div
            key={puzzle.id}
            className={`rounded-xl border p-4 space-y-3 ${
              isSolved
                ? 'bg-sage-800/20 border-emerald-500/40'
                : 'bg-charcoal-950/75 border-charcoal-800'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-brass-400">
                  CROSS-REFERENCE OPERATION • {spec.kind}
                </div>
                <h4 className="font-serif text-lg font-semibold text-parchment-50">
                  {puzzle.title}
                </h4>
              </div>
              {isSolved ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-800/80 text-emerald-200 text-xs font-medium border border-emerald-500/40">
                  <CheckCircle2 className="w-3.5 h-3.5" /> ประสานงานสำเร็จแล้ว
                </span>
              ) : allFound ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brass-500/20 text-brass-300 text-xs font-medium border border-brass-500/40">
                  ข้อมูลภาคสนามครบ — แจ้งคู่หูหอจดหมายเหตุได้เลย
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-charcoal-800 text-parchment-400 text-xs">
                  <Lock className="w-3.5 h-3.5" /> กำลังรวบรวมหลักฐานภาคสนาม
                </span>
              )}
            </div>

            {/* Required Field Evidence */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-parchment-300 flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5 text-brass-400" />
                หลักฐานภาคสนามที่ต้องตรวจสอบ:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {puzzle.requiredEvidenceIds.map((eid) => {
                  const has = progress.discoveredEvidenceIds.includes(eid);
                  const ev = caseDef.evidence.find((e) => e.id === eid);
                  return (
                    <button
                      key={eid}
                      type="button"
                      disabled={!has}
                      onClick={() => {
                        openEvidenceViewer(eid);
                        setActiveTab('evidence');
                      }}
                      className={`text-xs font-mono px-2.5 py-1 rounded-lg border inline-flex items-center gap-1.5 transition-colors ${
                        has
                          ? 'bg-charcoal-900 border-brass-500/45 text-brass-300 hover:bg-brass-500 hover:text-charcoal-950'
                          : 'bg-charcoal-950 border-charcoal-800 text-parchment-400/50 cursor-not-allowed'
                      }`}
                    >
                      {has ? <Eye className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                      <span>
                        {eid}
                        {has && ev ? ` — ${ev.title}` : ' (ยังไม่ค้นพบ)'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field Briefing Bullet Points */}
            {allFound && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg bg-charcoal-900/80 border border-charcoal-800 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono uppercase text-brass-300 font-semibold">
                    สิ่งที่ฝั่งภาคสนามต้องตรวจจากแฟ้มหลักฐาน
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-parchment-200 leading-relaxed">
                    {spec.fieldBriefing.map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg bg-charcoal-900/80 border border-brass-500/25 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono uppercase text-amber-300 font-semibold flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5" />
                    ข้อมูลที่ต้องอ่านบอกนักวิเคราะห์หอจดหมายเหตุ ({settings.detectiveTwoName})
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-parchment-200 leading-relaxed">
                    {spec.communication.map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
