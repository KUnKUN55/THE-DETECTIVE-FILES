import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  FileCheck2,
  RotateCcw,
  Scale,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { CaseDefinition, CaseProgressState, ResolutionQuestion } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';
import { getNextCaseId } from '../../data/cases';

interface Props {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

export const CaseResolutionPanel: React.FC<Props> = ({ caseDef, progress }) => {
  const {
    setResolutionDraftAnswer,
    setDetectiveStatementDraft,
    submitCaseResolution,
    resetCaseProgress,
    openEvidenceViewer,
    setActiveTab,
    startOrContinueCase,
  } = useGameStore();
  const nextCaseId = getNextCaseId(caseDef.id);

  const [confirmOpen, setConfirmOpen] = useState(false);

  // Initialize shuffled order for ordered-events questions if not drafted yet
  useEffect(() => {
    for (const q of caseDef.resolutionQuestions) {
      if (q.kind === 'ordered-events' && !progress.resolutionDraft[q.id] && q.options) {
        const shuffled = [q.options[2].id, q.options[0].id, q.options[3].id, q.options[1].id].filter(
          Boolean
        );
        setResolutionDraftAnswer(q.id, shuffled);
      }
    }
  }, [caseDef.resolutionQuestions, progress.resolutionDraft, setResolutionDraftAnswer]);

  const suspects = caseDef.characters.filter((c) => !c.isVictim);
  const discoveredEvidence = caseDef.evidence.filter((e) =>
    progress.discoveredEvidenceIds.includes(e.id)
  );

  // ======================== CASE CLOSED DEBRIEFING VIEW ========================
  if (progress.submittedResolution) {
    const res = progress.submittedResolution;
    const pct = Math.round((res.score / Math.max(1, res.maxScore)) * 100);

    return (
      <div className="space-y-6 pb-10">
        {/* Verdict Banner */}
        <div className="noir-panel rounded-2xl p-6 sm:p-8 border border-brass-500/45 relative overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brass-500/20 text-brass-300 border border-brass-500/40 text-xs font-mono">
                <Award className="w-4 h-4" /> CASE CLOSED — OFFICIAL DEBRIEFING REPORT
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-parchment-50">
                {caseDef.caseDebrief.headline}
              </h2>
              <p className="text-sm text-brass-300 font-medium">
                ผู้กระทำผิดที่แท้จริง: {caseDef.caseDebrief.culpritName}
              </p>
            </div>

            <div className="rounded-xl bg-charcoal-950/90 border border-brass-500/45 p-5 text-center min-w-[220px]">
              <div className="text-xs font-mono text-parchment-400">คะแนนความแม่นยำการสืบสวน</div>
              <div className="font-serif text-4xl font-bold text-brass-300 mt-1">
                {res.score} / {res.maxScore}
                <span className="text-lg text-parchment-300 ml-1">({pct}%)</span>
              </div>
              <div className="text-xs text-emerald-300 font-semibold mt-1">{res.rank}</div>
              <div className="text-[11px] text-parchment-400 mt-1">
                หลักฐานที่ค้นพบ: {res.evidenceCoverage.found}/{res.evidenceCoverage.total} ชิ้น
              </div>
            </div>
          </div>
        </div>

        {/* Narrative Epilogue */}
        <div className="archival-paper rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-charcoal-900/20 pb-3">
            <h3 className="font-serif text-2xl font-bold text-charcoal-950">
              บทสรุปความจริงแห่งคืนวันที่ 10 พฤศจิกายน 1994
            </h3>
            <span className="vintage-stamp text-xs text-burgundy-700 border-burgundy-700">
              CASE SOLVED
            </span>
          </div>
          {caseDef.caseDebrief.trueSummary.map((p, i) => (
            <p key={i} className="text-sm sm:text-base leading-8 text-charcoal-900">
              {p}
            </p>
          ))}
          <div className="p-4 rounded-lg bg-burgundy-900/10 border-l-4 border-burgundy-700 text-sm text-charcoal-900 font-medium">
            <span className="font-mono text-xs uppercase text-burgundy-800 block mb-1">
              CAMPAIGN CONTINUATION — THE ASHFORD FILES
            </span>
            {caseDef.caseDebrief.campaignConnection}
          </div>
        </div>

        {/* Key Truth Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {caseDef.caseDebrief.keyBreakdown.map((item, i) => (
            <div key={i} className="noir-panel rounded-xl p-4 space-y-1.5">
              <h4 className="font-serif text-lg text-brass-300 font-semibold">{item.title}</h4>
              <p className="text-sm text-parchment-200 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>

        {/* Question-by-Question Evaluation */}
        <div className="noir-panel rounded-xl p-5 space-y-3">
          <h3 className="font-serif text-2xl text-parchment-50 mb-3">
            ผลประเมินรายข้อและคำอธิบายเหตุผล
          </h3>
          {res.breakdown.map((b) => (
            <div
              key={b.questionId}
              className={`rounded-lg p-4 border ${
                b.correct
                  ? 'bg-sage-800/20 border-emerald-500/40'
                  : 'bg-burgundy-900/20 border-burgundy-600/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-semibold text-sm text-parchment-50 flex items-center gap-2">
                  {b.correct ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                  {b.title}
                </span>
                <span className="font-mono text-xs text-brass-300">
                  +{b.earnedPoints} / {b.maxPoints} คะแนน
                </span>
              </div>
              <p className="text-xs text-parchment-200 leading-relaxed">{b.explanation}</p>
            </div>
          ))}
        </div>

        {/* Missed Evidence Review */}
        {res.evidenceCoverage.missedIds.length > 0 && (
          <div className="noir-panel rounded-xl p-5 space-y-3">
            <h4 className="font-serif text-xl text-amber-300">
              หลักฐานที่ทีมของคุณมองข้าม ({res.evidenceCoverage.missedIds.length} ชิ้น)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {res.evidenceCoverage.missedIds.map((eid) => {
                const ev = caseDef.evidence.find((e) => e.id === eid);
                if (!ev) return null;
                return (
                  <div
                    key={eid}
                    className="p-3 rounded-lg bg-charcoal-950/75 border border-charcoal-800 text-xs"
                  >
                    <div className="font-mono text-brass-400">{ev.code}</div>
                    <div className="font-semibold text-parchment-100">{ev.title}</div>
                    <div className="text-parchment-400 mt-0.5">สถานที่: {ev.locationLabel}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              openEvidenceViewer(caseDef.evidence[0].id);
              setActiveTab('evidence');
            }}
            className="px-4 py-2.5 rounded-lg bg-charcoal-800 hover:bg-charcoal-700 text-xs text-parchment-100 border border-brass-500/30"
          >
            กลับไปตรวจแฟ้มหลักฐานย้อนหลัง
          </button>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => resetCaseProgress(caseDef.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-charcoal-850 hover:bg-burgundy-800 text-xs text-parchment-100 border border-charcoal-700 font-semibold"
            >
              <RotateCcw className="w-4 h-4" />
              เล่น{caseDef.caseNumber} ใหม่อีกครั้ง
            </button>
            {nextCaseId && (
              <button
                type="button"
                onClick={() => startOrContinueCase(nextCaseId, true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-brass-500 hover:bg-brass-400 text-xs text-charcoal-950 font-bold shadow-dossier"
              >
                เปิดแฟ้มคดีถัดไป
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ======================== CASE RESOLUTION FORM ========================
  const moveSequenceItem = (q: ResolutionQuestion, index: number, direction: -1 | 1) => {
    const list = Array.isArray(progress.resolutionDraft[q.id])
      ? [...(progress.resolutionDraft[q.id] as string[])]
      : (q.options ?? []).map((o) => o.id);
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    setResolutionDraftAnswer(q.id, list);
  };

  const toggleEvidenceSelection = (qId: string, evId: string) => {
    const cur = Array.isArray(progress.resolutionDraft[qId])
      ? (progress.resolutionDraft[qId] as string[])
      : [];
    const next = cur.includes(evId) ? cur.filter((x) => x !== evId) : [...cur, evId];
    setResolutionDraftAnswer(qId, next);
  };

  const answeredCount = caseDef.resolutionQuestions.filter((q) => {
    const v = progress.resolutionDraft[q.id];
    if (Array.isArray(v)) return v.length > 0;
    return typeof v === 'string' && v.trim().length > 0;
  }).length;

  return (
    <div className="space-y-6 pb-10">
      <div className="noir-panel rounded-xl p-5 border-l-4 border-l-burgundy-600 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-parchment-50 flex items-center gap-2">
            <Scale className="w-5 h-5 text-brass-400" />
            ส่งรายงานปิดคดีอย่างเป็นทางการ (Case Resolution Report)
          </h2>
          <p className="text-xs text-parchment-300/80 mt-1">
            ถกเถียงข้อสรุปร่วมกันทั้ง 2 คนให้มั่นใจก่อนยื่นรายงาน — คะแนนประเมินจากความถูกต้องและครบถ้วนของหลักฐาน (ไม่จับเวลา)
          </p>
        </div>
        <div className="text-right font-mono text-xs">
          <div className="text-brass-300">
            ตอบแล้ว {answeredCount} / {caseDef.resolutionQuestions.length} หัวข้อ
          </div>
          <div className="text-parchment-400">
            ค้นพบหลักฐาน {progress.discoveredEvidenceIds.length}/{caseDef.evidence.length} ชิ้น
          </div>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-5">
        {caseDef.resolutionQuestions.map((q) => {
          const val = progress.resolutionDraft[q.id];

          return (
            <div key={q.id} className="noir-panel rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-brass-300">{q.title}</h3>
                  <p className="text-sm text-parchment-200 mt-0.5">{q.prompt}</p>
                </div>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-charcoal-950 text-parchment-400 shrink-0">
                  {q.points} คะแนน
                </span>
              </div>

              {/* Single Character Portrait Grid */}
              {q.kind === 'single-character' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                  {suspects.map((ch) => {
                    const selected = val === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setResolutionDraftAnswer(q.id, ch.id)}
                        className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                          selected
                            ? 'bg-burgundy-900/45 border-brass-400 ring-2 ring-brass-400/50'
                            : 'bg-charcoal-950/75 border-charcoal-800 hover:border-brass-500/50'
                        }`}
                      >
                        <img
                          src={ch.portrait}
                          alt={ch.name}
                          className="w-12 h-12 rounded-lg object-cover border border-brass-500/40 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-parchment-50 truncate">
                            {ch.name}
                          </div>
                          <div className="text-[11px] text-parchment-400 truncate">
                            {ch.occupation}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Single Analytical Choice */}
              {q.kind === 'single-choice' && q.options && (
                <div className="space-y-2 pt-1">
                  {q.options.map((opt) => {
                    const selected = val === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setResolutionDraftAnswer(q.id, opt.id)}
                        className={`w-full text-left p-3.5 rounded-lg border transition-all ${
                          selected
                            ? 'bg-brass-500/20 border-brass-400 text-parchment-50'
                            : 'bg-charcoal-950/70 border-charcoal-800 text-parchment-200 hover:border-brass-500/40'
                        }`}
                      >
                        <div className="text-sm font-medium">{opt.label}</div>
                        {opt.sublabel && (
                          <div className="text-xs text-parchment-400 mt-0.5">{opt.sublabel}</div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Multi-Evidence Selector */}
              {q.kind === 'multi-evidence' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1 pt-1">
                  {discoveredEvidence.map((ev) => {
                    const selected = Array.isArray(val) && val.includes(ev.id);
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => toggleEvidenceSelection(q.id, ev.id)}
                        className={`text-left p-2.5 rounded-lg border text-xs transition-colors ${
                          selected
                            ? 'bg-sage-800/45 border-emerald-400 text-parchment-50'
                            : 'bg-charcoal-950/70 border-charcoal-800 text-parchment-300 hover:border-brass-500/40'
                        }`}
                      >
                        <div className="font-mono text-[10px] text-brass-400">{ev.code}</div>
                        <div className="font-medium line-clamp-1 mt-0.5">{ev.title}</div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Ordered Chronological Events */}
              {q.kind === 'ordered-events' && q.options && (
                <div className="space-y-2 pt-1">
                  {(Array.isArray(val) ? val : q.options.map((o) => o.id)).map((optId, idx) => {
                    const opt = q.options!.find((o) => o.id === optId);
                    if (!opt) return null;
                    return (
                      <div
                        key={opt.id}
                        className="flex items-center gap-3 p-3 rounded-lg bg-charcoal-950/80 border border-charcoal-700"
                      >
                        <span className="w-7 h-7 rounded-full bg-brass-500/20 text-brass-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="flex-1 text-sm text-parchment-100">{opt.label}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSequenceItem(q, idx, -1)}
                            className="p-1.5 rounded bg-charcoal-800 hover:bg-brass-500 hover:text-charcoal-950 disabled:opacity-30"
                            title="เลื่อนขึ้น"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === q.options!.length - 1}
                            onClick={() => moveSequenceItem(q, idx, 1)}
                            className="p-1.5 rounded bg-charcoal-800 hover:bg-brass-500 hover:text-charcoal-950 disabled:opacity-30"
                            title="เลื่อนลง"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Written Deduction Text */}
              {q.kind === 'short-text' && (
                <textarea
                  rows={4}
                  value={typeof val === 'string' ? val : ''}
                  onChange={(e) => setResolutionDraftAnswer(q.id, e.target.value)}
                  placeholder="สรุปเหตุผลของทีมนักสืบทั้งสองคน..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100 focus:outline-none focus:border-brass-500"
                />
              )}
            </div>
          );
        })}

        {/* Optional Freeform Statement for Case Archive */}
        <div className="noir-panel rounded-xl p-5 space-y-2">
          <label className="block font-serif text-lg text-parchment-100">
            บันทึกท้ายแฟ้มของคู่หูนักสืบ (เก็บไว้ใน Case Archive)
          </label>
          <textarea
            rows={3}
            value={progress.detectiveStatementDraft}
            onChange={(e) => setDetectiveStatementDraft(e.target.value)}
            placeholder="จดความเห็นหรือข้อสงสัยเพิ่มเติมที่อยากส่งต่อให้สารวัตรอาเธอร์ เกรย์..."
            className="w-full px-3.5 py-2.5 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100"
          />
        </div>
      </div>

      {/* Submit Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 noir-panel rounded-xl p-5">
        <div className="flex items-center gap-2 text-xs text-amber-300">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>เมื่อส่งรายงานปิดคดีแล้ว เกมจะเปิดเผยความจริงทั้งหมดและประเมินคะแนนการสืบสวน</span>
        </div>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-burgundy-700 hover:bg-burgundy-600 text-parchment-50 font-semibold text-sm shadow-lg transition-colors"
        >
          <FileCheck2 className="w-4 h-4" />
          ยื่นรายงานปิดคดีต่อสารวัตรเกรย์
        </button>
      </div>

      {/* Final Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="noir-panel rounded-xl p-6 max-w-md w-full space-y-4 border border-brass-500/45">
            <h3 className="font-serif text-2xl text-parchment-50 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brass-400" />
              ยืนยันการปิดสำนวน {caseDef.caseNumber}?
            </h3>
            <p className="text-sm text-parchment-200 leading-relaxed">
              คุณและคู่หูตรวจสอบหลักฐาน ({progress.discoveredEvidenceIds.length}/{caseDef.evidence.length} ชิ้น)
              และตอบครบ ({answeredCount}/{caseDef.resolutionQuestions.length} ข้อ) แล้วใช่หรือไม่?
              เมื่อยืนยันระบบจะเปิดเผยบทสรุปที่แท้จริงของคดีทันที
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg bg-charcoal-800 text-xs text-parchment-200"
              >
                กลับไปตรวจหลักฐานเพิ่ม
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  submitCaseResolution();
                }}
                className="px-5 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
              >
                ยืนยัน — เปิดเผยความจริง!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
