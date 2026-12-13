import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Compass,
  EyeOff,
  FileCheck2,
  KeyRound,
  Lock,
  MapPin,
  MessageSquare,
  RotateCcw,
  Scale,
  ShieldAlert,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import { CaseDefinition, CaseProgressState, ResolutionQuestion } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';
import { getNextCaseId } from '../../data/cases';
import { getResolutionUnlockStatus } from '../../services/caseEngine';

interface Props {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

export const CaseResolutionPanel: React.FC<Props> = ({ caseDef, progress }) => {
  const {
    settings,
    setResolutionDraftAnswer,
    setDetectiveStatementDraft,
    setObraDinnDraft,
    checkObraDinnBatch,
    setReconstructionAssignment,
    setDualSubmissionStage,
    setDualDraftAnswer,
    mergeDualDraftsToJoint,
    submitCaseResolution,
    resetCaseProgress,
    openEvidenceViewer,
    setActiveTab,
    startOrContinueCase,
  } = useGameStore();

  const nextCaseId = getNextCaseId(caseDef.id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [obraMsg, setObraMsg] = useState<string | null>(null);

  const unlockStatus = getResolutionUnlockStatus(caseDef, progress);
  const dualStage = progress.dualSubmissionStage ?? 'joint';

  // Initialize shuffled order for ordered-events questions if not drafted yet
  useEffect(() => {
    if (!unlockStatus.unlocked) return;
    for (const q of caseDef.resolutionQuestions) {
      if (q.kind === 'ordered-events' && !progress.resolutionDraft[q.id] && q.options) {
        const shuffled = [q.options[2]?.id, q.options[0]?.id, q.options[3]?.id, q.options[1]?.id].filter(
          Boolean
        ) as string[];
        setResolutionDraftAnswer(q.id, shuffled);
      }
    }
  }, [unlockStatus.unlocked, caseDef.resolutionQuestions, progress.resolutionDraft, setResolutionDraftAnswer]);

  const suspects = caseDef.characters.filter((c) => !c.isVictim);
  const discoveredEvidence = caseDef.evidence.filter((e) =>
    progress.discoveredEvidenceIds.includes(e.id)
  );
  const unlockedDeductions = (caseDef.deductions ?? []).filter((d) =>
    (progress.unlockedDeductionIds ?? []).includes(d.id)
  );

  // ======================== CASE CLOSED DEBRIEFING VIEW ========================
  if (progress.submittedResolution) {
    const res = progress.submittedResolution;
    const pct = Math.round((res.score / Math.max(1, res.maxScore)) * 100);
    const hoursLeft = Math.max(0, 24 - (progress.hoursUsed ?? 0));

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
              {caseDef.carryoverReward && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sage-800/45 border border-emerald-400/50 text-xs text-emerald-100 mt-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                  ปลดล็อกสายข่าวส่งต่อข้ามคดี: <strong>{caseDef.carryoverReward.title}</strong>
                </div>
              )}
            </div>

            <div className="rounded-xl bg-charcoal-950/90 border border-brass-500/45 p-5 text-center min-w-[230px]">
              <div className="text-xs font-mono text-parchment-400">คะแนนความแม่นยำการสืบสวน</div>
              <div className="font-serif text-4xl font-bold text-brass-300 mt-1">
                {res.score} / {res.maxScore}
                <span className="text-lg text-parchment-300 ml-1">({pct}%)</span>
              </div>
              <div className="text-xs text-emerald-300 font-semibold mt-1">{res.rank}</div>
              <div className="text-[11px] text-parchment-400 mt-1">
                หลักฐานที่ค้นพบ: {res.evidenceCoverage.found}/{res.evidenceCoverage.total} ชิ้น
              </div>
              {settings.difficultyMode === 'inspector' && (
                <div className="text-[11px] text-brass-300 font-mono mt-1">
                  เวลาสืบสวนคงเหลือ: {hoursLeft}/24 ชม.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Narrative Epilogue */}
        <div className="archival-paper rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-charcoal-900/20 pb-3">
            <h3 className="font-serif text-2xl font-bold text-charcoal-950">
              บทสรุปความจริง — {caseDef.title}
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

  // ======================== SEALED GATE (PREVENTS EARLY SPOILERS!) ========================
  if (!unlockStatus.unlocked) {
    const evProgressPct = Math.min(
      100,
      Math.round((unlockStatus.evidenceFound / Math.max(1, unlockStatus.requiredEvidence)) * 100)
    );
    const pzProgressPct = Math.min(
      100,
      Math.round((unlockStatus.puzzlesSolved / Math.max(1, unlockStatus.totalPuzzles)) * 100)
    );

    return (
      <div className="max-w-3xl mx-auto py-6 space-y-6">
        <div className="noir-panel rounded-2xl p-7 sm:p-9 border border-burgundy-500/50 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-burgundy-900/55 border-2 border-brass-500/50 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8 text-brass-300" />
          </div>
          <div className="space-y-2">
            <span className="font-mono text-xs tracking-widest uppercase text-rose-300">
              SEALED CASE RESOLUTION DOSSIER
            </span>
            <h2 className="font-serif text-3xl font-bold text-parchment-50">
              แฟ้มสรุปปิดคดียังปิดผนึกอยู่
            </h2>
            <p className="text-sm text-parchment-300 max-w-xl mx-auto leading-relaxed">
              เพื่อป้องกันการเฉลยประเด็นสำคัญก่อนเวลาอันควรและให้การสืบสวนมีความหมายจริง
              สารวัตรเกรย์กำหนดให้ปลดผนึกหน้าสรุปคดีเมื่อผ่านเงื่อนไข <strong>อย่างใดอย่างหนึ่ง</strong> ต่อไปนี้:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left pt-2">
            <div className="rounded-xl bg-charcoal-950/90 border border-brass-500/35 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-brass-300 font-semibold">เงื่อนไข ก: เก็บหลักฐานอย่างน้อย 70%</span>
                <span className="text-parchment-100">
                  {unlockStatus.evidenceFound} / {unlockStatus.requiredEvidence} ชิ้น
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-charcoal-800 overflow-hidden">
                <div
                  className="h-full bg-brass-500 transition-all"
                  style={{ width: `${evProgressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-parchment-400">
                ตอนนี้ค้นพบ {unlockStatus.evidencePct}% ของหลักฐานทั้งหมด ({unlockStatus.evidenceFound}/{unlockStatus.totalEvidence} ชิ้น)
              </p>
            </div>

            <div className="rounded-xl bg-charcoal-950/90 border border-emerald-500/35 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-300 font-semibold">เงื่อนไข ข: ไขปริศนาครบทุกข้อ</span>
                <span className="text-parchment-100">
                  {unlockStatus.puzzlesSolved} / {unlockStatus.totalPuzzles} ข้อ
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-charcoal-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${pzProgressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-parchment-400">
                ไขรหัสและตู้เซฟในห้องวิเคราะห์ให้ครบเพื่อปลดล็อกหลักฐานมัดตัว
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
            >
              <Compass className="w-4 h-4" />
              ลงพื้นที่สำรวจแผนที่
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('interrogation')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-charcoal-800 hover:bg-charcoal-700 text-parchment-100 border border-brass-500/35 text-xs font-semibold"
            >
              <MessageSquare className="w-4 h-4 text-brass-400" />
              เข้าห้องสอบปากคำ
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('puzzles')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-charcoal-800 hover:bg-charcoal-700 text-parchment-100 border border-brass-500/35 text-xs font-semibold"
            >
              <KeyRound className="w-4 h-4 text-brass-400" />
              ไปห้องไขปริศนา
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ======================== 2-PLAYER BLIND HANDOFF CURTAIN ========================
  if (dualStage === 'handoff-to-d2') {
    return (
      <div className="max-w-xl mx-auto py-12">
        <div className="noir-panel rounded-2xl p-8 text-center space-y-5 border-2 border-brass-500/60">
          <EyeOff className="w-12 h-12 text-brass-400 mx-auto" />
          <h2 className="font-serif text-3xl text-parchment-50">
            ซ่อนคำตอบของ {settings.detectiveOneName} แล้ว!
          </h2>
          <p className="text-sm text-parchment-200 leading-relaxed">
            กรุณาส่งหน้าจอให้ <strong>{settings.detectiveTwoName}</strong> เพื่อตอบคำถามปิดคดีแยกต่างหากโดยไม่เห็นคำตอบของคู่หู
            เมื่อตอบครบทั้งสองคน ระบบจะเปิดเทียบข้อที่เห็นตรงกันและข้อที่เห็นต่างให้ถกเถียงกัน!
          </p>
          <button
            type="button"
            onClick={() => setDualSubmissionStage('d2-drafting')}
            className="px-6 py-3 rounded-xl bg-burgundy-700 hover:bg-burgundy-600 text-parchment-50 font-bold text-sm"
          >
            ฉันคือ {settings.detectiveTwoName} — เริ่มตอบในส่วนของฉัน
          </button>
        </div>
      </div>
    );
  }

  // ======================== 2-PLAYER COMPARISON VIEW ========================
  if (dualStage === 'comparing') {
    const d1 = progress.dualDraftD1 ?? {};
    const d2 = progress.dualDraftD2 ?? {};
    const formatVal = (q: ResolutionQuestion, v: string | string[] | undefined) => {
      if (!v || (Array.isArray(v) && v.length === 0)) return '(ยังไม่ตอบ)';
      if (q.kind === 'single-character' && typeof v === 'string') {
        return suspects.find((s) => s.id === v)?.name ?? v;
      }
      if (q.kind === 'single-choice' && typeof v === 'string') {
        return q.options?.find((o) => o.id === v)?.label ?? v;
      }
      if (Array.isArray(v)) return v.join(', ');
      return v;
    };

    const agreedCount = caseDef.resolutionQuestions.filter(
      (q) => d1[q.id] !== undefined && JSON.stringify(d1[q.id]) === JSON.stringify(d2[q.id])
    ).length;

    return (
      <div className="space-y-5 pb-10">
        <div className="noir-panel rounded-xl p-5 border border-brass-500/45 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl text-parchment-50 flex items-center gap-2">
              <Users className="w-5 h-5 text-brass-400" />
              เปรียบเทียบคำตอบคู่หูนักสืบ (2-Player Blind Comparison)
            </h2>
            <p className="text-xs text-parchment-300 mt-1">
              ตอบตรงกัน {agreedCount} / {caseDef.resolutionQuestions.length} ข้อ — ถกเถียงข้อที่เห็นต่างกันก่อนส่งรายงานฉบับจริง!
            </p>
          </div>
          <button
            type="button"
            onClick={mergeDualDraftsToJoint}
            className="px-5 py-2.5 rounded-xl bg-brass-500 hover:bg-brass-400 text-charcoal-950 font-bold text-xs"
          >
            รวมคำตอบลงแบบฟอร์มร่วมเพื่อแก้ไข &amp; ยื่นปิดคดี →
          </button>
        </div>

        <div className="space-y-3">
          {caseDef.resolutionQuestions.map((q) => {
            const v1 = d1[q.id];
            const v2 = d2[q.id];
            const same = v1 !== undefined && JSON.stringify(v1) === JSON.stringify(v2);
            return (
              <div
                key={q.id}
                className={`noir-panel rounded-xl p-4 border space-y-2 ${
                  same ? 'border-emerald-500/50' : 'border-amber-500/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-parchment-50">{q.title}</span>
                  <span
                    className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                      same
                        ? 'bg-emerald-900/60 text-emerald-200'
                        : 'bg-amber-900/60 text-amber-200'
                    }`}
                  >
                    {same ? 'เห็นตรงกัน! (โบนัสความร่วมมือ)' : 'เห็นต่างกัน — ควรหารือ!'}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-charcoal-950/80 border border-brass-500/30">
                    <div className="font-mono text-brass-400 mb-1">{settings.detectiveOneName}:</div>
                    <div className="text-parchment-100">{formatVal(q, v1)}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-charcoal-950/80 border border-burgundy-500/35">
                    <div className="font-mono text-rose-300 mb-1">{settings.detectiveTwoName}:</div>
                    <div className="text-parchment-100">{formatVal(q, v2)}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ======================== ACTIVE DRAFT HELPERS (JOINT OR D1/D2 BLIND) ========================
  const activeDraft =
    dualStage === 'd1-drafting'
      ? progress.dualDraftD1 ?? {}
      : dualStage === 'd2-drafting'
        ? progress.dualDraftD2 ?? {}
        : progress.resolutionDraft;

  const setAnswer = (qId: string, val: string | string[]) => {
    if (dualStage === 'd1-drafting') setDualDraftAnswer('D1', qId, val);
    else if (dualStage === 'd2-drafting') setDualDraftAnswer('D2', qId, val);
    else setResolutionDraftAnswer(qId, val);
  };

  const moveSequenceItem = (q: ResolutionQuestion, index: number, direction: -1 | 1) => {
    const list = Array.isArray(activeDraft[q.id])
      ? [...(activeDraft[q.id] as string[])]
      : (q.options ?? []).map((o) => o.id);
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    setAnswer(q.id, list);
  };

  const toggleEvidenceSelection = (qId: string, evId: string) => {
    const cur = Array.isArray(activeDraft[qId]) ? (activeDraft[qId] as string[]) : [];
    const next = cur.includes(evId) ? cur.filter((x) => x !== evId) : [...cur, evId];
    setAnswer(qId, next);
  };

  const answeredCount = caseDef.resolutionQuestions.filter((q) => {
    const v = activeDraft[q.id];
    if (Array.isArray(v)) return v.length > 0;
    return typeof v === 'string' && v.trim().length > 0;
  }).length;

  const confirmedObra = progress.confirmedObraDinnSlotIds ?? [];
  const obraDraft = progress.obraDinnDraft ?? {};

  return (
    <div className="space-y-6 pb-10">
      {/* Header + 2-Player Blind Compare Mode Switcher */}
      <div className="noir-panel rounded-xl p-5 border-l-4 border-l-burgundy-600 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-parchment-50 flex items-center gap-2">
            <Scale className="w-5 h-5 text-brass-400" />
            {dualStage === 'd1-drafting'
              ? `คำตอบลับของ ${settings.detectiveOneName} (ห้ามคู่หูแอบดู)`
              : dualStage === 'd2-drafting'
                ? `คำตอบลับของ ${settings.detectiveTwoName} (ห้ามคู่หูแอบดู)`
                : 'ส่งรายงานปิดคดีอย่างเป็นทางการ (Case Resolution Report)'}
          </h2>
          <p className="text-xs text-parchment-300/80 mt-1">
            ปลดผนึกเรียบร้อยแล้ว — ใช้หลักฐานและข้อสรุปที่ค้นพบประกอบการตัดสินขั้นสุดท้าย
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {dualStage === 'joint' ? (
            <button
              type="button"
              onClick={() => setDualSubmissionStage('d1-drafting')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-charcoal-850 hover:bg-charcoal-800 border border-brass-500/45 text-xs text-brass-300 font-semibold"
            >
              <Users className="w-4 h-4" />
              โหมดแยกกันตอบก่อน (2P Blind Compare)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDualSubmissionStage('joint')}
              className="px-3 py-1.5 rounded-lg bg-charcoal-800 text-xs text-parchment-300 border border-charcoal-700"
            >
              กลับสู่โหมดตอบร่วมกัน
            </button>
          )}

          <div className="text-right font-mono text-xs">
            <div className="text-brass-300">
              ตอบแล้ว {answeredCount} / {caseDef.resolutionQuestions.length} หัวข้อ
            </div>
            <div className="text-parchment-400">
              ค้นพบหลักฐาน {progress.discoveredEvidenceIds.length}/{caseDef.evidence.length} ชิ้น
            </div>
          </div>
        </div>
      </div>

      {/* ======================== OBRA DINN FILL-IN-THE-BLANK (BATCH OF 3 LOCK) ======================== */}
      {dualStage === 'joint' && caseDef.obraDinnSlots && caseDef.obraDinnSlots.length > 0 && (
        <section className="noir-panel rounded-2xl p-5 sm:p-6 border border-brass-500/45 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-brass-400 flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4" />
                OBRA DINN DEDUCTION MATRIX — เติมคำสรุปคดีจากหลักฐานที่พบแล้วเท่านั้น
              </div>
              <h3 className="font-serif text-xl text-parchment-50 mt-0.5">
                สำนวนสรุปแบบเติมคำ (ยืนยันความถูกต้องทีละ 3 ช่องพร้อมกันเท่านั้น)
              </h3>
              <p className="text-xs text-parchment-300/80 mt-0.5">
                ระบบจะไม่เฉลยทีละช่องเพื่อป้องกันการเดาสุ่ม — เมื่อคุณเติมคำถูกพร้อมกัน 3 ช่องขึ้นไป ช่องทั้ง 3 จะถูกล็อกยืนยันทันที!
              </p>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-sage-800/50 text-emerald-200 border border-emerald-500/40">
              ยืนยันแล้ว {confirmedObra.length} / {caseDef.obraDinnSlots.length} ช่อง
            </span>
          </div>

          <div className="archival-paper rounded-xl p-5 space-y-3 text-sm leading-8 text-charcoal-950">
            {caseDef.obraDinnSlots.map((slot) => {
              const isConfirmed = confirmedObra.includes(slot.id);
              const val = obraDraft[slot.id] ?? '';

              return (
                <div key={slot.id} className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{slot.prefix}</span>
                  {slot.kind === 'time' ? (
                    <input
                      type="text"
                      disabled={isConfirmed}
                      value={val}
                      onChange={(e) => setObraDinnDraft(slot.id, e.target.value)}
                      placeholder={slot.placeholder ?? 'HH:MM'}
                      className={`w-28 px-2.5 py-1 rounded border font-mono text-xs font-bold ${
                        isConfirmed
                          ? 'bg-emerald-100 border-emerald-600 text-emerald-900'
                          : 'bg-white border-charcoal-900/40 text-charcoal-950'
                      }`}
                    />
                  ) : (
                    <select
                      disabled={isConfirmed}
                      value={val}
                      onChange={(e) => setObraDinnDraft(slot.id, e.target.value)}
                      className={`max-w-full sm:max-w-md px-2.5 py-1 rounded border text-xs font-semibold ${
                        isConfirmed
                          ? 'bg-emerald-100 border-emerald-600 text-emerald-900'
                          : 'bg-white border-charcoal-900/40 text-charcoal-950'
                      }`}
                    >
                      <option value="">{slot.placeholder ?? '-- เลือกจากข้อมูลที่พบแล้ว --'}</option>
                      {slot.kind === 'character' &&
                        suspects.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.occupation})
                          </option>
                        ))}
                      {slot.kind === 'evidence' &&
                        discoveredEvidence.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.code} — {e.title}
                          </option>
                        ))}
                      {slot.kind === 'deduction' && (
                        <>
                          {unlockedDeductions.length > 0 && (
                            <optgroup label="ข้อสรุปจากการอนุมาน (Deduction Space)">
                              {unlockedDeductions.map((d) => (
                                <option key={d.id} value={d.id}>
                                  [อนุมาน] {d.title}
                                </option>
                              ))}
                            </optgroup>
                          )}
                          <optgroup label="หลักฐานที่ค้นพบแล้ว">
                            {discoveredEvidence.map((e) => (
                              <option key={e.id} value={e.id}>
                                {e.code} — {e.title}
                              </option>
                            ))}
                          </optgroup>
                        </>
                      )}
                    </select>
                  )}
                  {slot.suffix && <span className="font-medium">{slot.suffix}</span>}
                  {isConfirmed && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-800 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> ยืนยันแล้ว
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-amber-300 font-mono">
              {obraMsg ?? 'เติมคำอย่างน้อย 3 ช่องที่ยังไม่ยืนยัน แล้วกดปุ่มตรวจยืนยันทีละ 3 ช่อง'}
            </div>
            <button
              type="button"
              disabled={confirmedObra.length >= caseDef.obraDinnSlots.length}
              onClick={() => {
                const res = checkObraDinnBatch();
                setObraMsg(res.message);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 disabled:opacity-45 text-charcoal-950 text-xs font-bold"
            >
              <CheckCircle2 className="w-4 h-4" />
              ตรวจยืนยันทีละ 3 ช่อง (Obra Dinn Lock)
            </button>
          </div>
        </section>
      )}

      {/* ======================== INTERACTIVE CRIME SCENE RECONSTRUCTION ======================== */}
      {dualStage === 'joint' && caseDef.sceneReconstruction && (
        <section className="noir-panel rounded-2xl p-5 sm:p-6 border border-brass-500/35 space-y-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-brass-400 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> CRIME SCENE TIMELINE RECONSTRUCTION
            </div>
            <h3 className="font-serif text-xl text-parchment-50 mt-0.5">
              {caseDef.sceneReconstruction.title}
            </h3>
            <p className="text-xs text-parchment-300/80 mt-0.5">
              {caseDef.sceneReconstruction.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {caseDef.sceneReconstruction.assignments.map((asg) => {
              const ch = caseDef.characters.find((c) => c.id === asg.characterId);
              const selectedZone = (progress.reconstructionDraft ?? {})[asg.id] ?? '';
              return (
                <div
                  key={asg.id}
                  className="rounded-xl bg-charcoal-950/85 border border-charcoal-700 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    {ch && (
                      <img
                        src={ch.portrait}
                        alt={ch.name}
                        className="w-10 h-10 rounded-lg object-cover border border-brass-500/40 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-burgundy-900/70 text-brass-300">
                        {asg.time}
                      </span>
                      <div className="text-xs font-semibold text-parchment-100 mt-1 leading-snug">
                        {asg.prompt}
                      </div>
                    </div>
                  </div>
                  <select
                    value={selectedZone}
                    onChange={(e) => setReconstructionAssignment(asg.id, e.target.value)}
                    className="w-full bg-charcoal-900 border border-charcoal-700 rounded-lg px-2.5 py-1.5 text-xs text-parchment-100 focus:border-brass-500 focus:outline-none"
                  >
                    <option value="">-- วางตัวละครลงตำแหน่งบนผัง --</option>
                    {caseDef.sceneReconstruction!.zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label} ({z.sublabel})
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ======================== OFFICIAL SCORED QUESTIONS (100 PTS) ======================== */}
      <div className="space-y-5">
        {caseDef.resolutionQuestions.map((q) => {
          const val = activeDraft[q.id];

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

              {/* Exact Time Input (NO Multiple-Choice Spoilers!) */}
              {q.kind === 'time-input' && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div className="relative">
                    <Clock className="w-4 h-4 text-brass-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={typeof val === 'string' ? val : ''}
                      onChange={(e) => setAnswer(q.id, e.target.value)}
                      placeholder="เช่น 21:45"
                      className="w-48 pl-9 pr-3 py-2.5 rounded-lg bg-charcoal-950 border border-brass-500/45 font-mono text-base text-parchment-50 focus:outline-none focus:border-brass-300"
                    />
                  </div>
                  <span className="text-xs text-parchment-400">
                    กรอกเวลา 24 ชั่วโมง (HH:MM) จากการคำนวณอุณหภูมิศพและหลักฐานแวดล้อมด้วยตนเอง
                  </span>
                </div>
              )}

              {/* Single Character Portrait Grid */}
              {q.kind === 'single-character' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                  {suspects.map((ch) => {
                    const selected = val === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setAnswer(q.id, ch.id)}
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
                        onClick={() => setAnswer(q.id, opt.id)}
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
                  onChange={(e) => setAnswer(q.id, e.target.value)}
                  placeholder="เขียนสรุปเหตุผลของทีมนักสืบด้วยคำพูดของคุณเอง..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100 focus:outline-none focus:border-brass-500"
                />
              )}
            </div>
          );
        })}

        {/* Optional Freeform Statement (Joint mode) */}
        {dualStage === 'joint' && (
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
        )}
      </div>

      {/* Submit / Handoff Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 noir-panel rounded-xl p-5">
        {dualStage === 'd1-drafting' ? (
          <>
            <span className="text-xs text-brass-300">
              เมื่อตอบครบแล้ว กดปุ่มเพื่อซ่อนคำตอบและส่งเครื่องให้ {settings.detectiveTwoName}
            </span>
            <button
              type="button"
              onClick={() => setDualSubmissionStage('handoff-to-d2')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brass-500 hover:bg-brass-400 text-charcoal-950 font-bold text-sm"
            >
              ล็อกคำตอบ {settings.detectiveOneName} &amp; ส่งเครื่องให้คู่หู →
            </button>
          </>
        ) : dualStage === 'd2-drafting' ? (
          <>
            <span className="text-xs text-rose-200">
              เมื่อตอบครบแล้ว กดเปิดหน้าจอเปรียบเทียบคำตอบของทั้งสองคน!
            </span>
            <button
              type="button"
              onClick={() => setDualSubmissionStage('comparing')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-burgundy-700 hover:bg-burgundy-600 text-parchment-50 font-bold text-sm"
            >
              เปิดเทียบคำตอบทั้งสองคน →
            </button>
          </>
        ) : (
          <>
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
          </>
        )}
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
