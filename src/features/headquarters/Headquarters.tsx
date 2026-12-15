import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FolderOpen,
  Lock,
  Play,
  Settings,
  Shield,
} from 'lucide-react';
import { ASHFORD_CAMPAIGN, CAMPAIGN_CASE_LIST, CampaignCaseOverview } from '../../data/campaigns/ashfordFiles';
import { ALL_CASES_LIST, CAMPAIGN_ORDER, PLAYABLE_CASES } from '../../data/cases';
import { getCaseLockStatus } from '../../services/caseEngine';
import { useGameStore } from '../../stores/useGameStore';
import { GameLogo } from '../../components/GameLogo';

export const Headquarters: React.FC = () => {
  const { activeCaseId, cases, settings, setScreen, startOrContinueCase, updateSettings } =
    useGameStore();
  const [selectedArc, setSelectedArc] = useState<string>('ALL');
  const [previewSealed, setPreviewSealed] = useState<CampaignCaseOverview | null>(null);
  const lockOf = (caseId: string) =>
    getCaseLockStatus(caseId, CAMPAIGN_ORDER, cases, settings.campaignFreePlay);
  const previewLock = previewSealed ? lockOf(previewSealed.id) : null;
  const previewRequired = previewLock?.requiredCaseId ? PLAYABLE_CASES[previewLock.requiredCaseId] : undefined;

  const unlockedCarryoverRewards = ALL_CASES_LIST.filter(
    (c) => cases[c.id]?.closed && c.carryoverReward
  ).map((c) => ({ caseNumber: c.caseNumber, reward: c.carryoverReward! }));

  const featuredId = activeCaseId && PLAYABLE_CASES[activeCaseId] ? activeCaseId : 'case-01-locked-room';
  const featuredDef = PLAYABLE_CASES[featuredId] ?? ALL_CASES_LIST[0];
  const featuredProgress = cases[featuredId];

  const totalPlayable = ALL_CASES_LIST.length;
  const closedCount = ALL_CASES_LIST.filter((c) => cases[c.id]?.closed).length;
  const totalDiscoveredAll = ALL_CASES_LIST.reduce(
    (sum, c) => sum + (cases[c.id]?.discoveredEvidenceIds.length ?? 0),
    0
  );
  const totalEvidenceAll = ALL_CASES_LIST.reduce((sum, c) => sum + c.evidence.length, 0);
  const totalPuzzlesSolvedAll = ALL_CASES_LIST.reduce(
    (sum, c) => sum + (cases[c.id]?.solvedPuzzleIds.length ?? 0),
    0
  );
  const totalPuzzlesAll = ALL_CASES_LIST.reduce((sum, c) => sum + c.puzzles.length, 0);

  const filteredCases =
    selectedArc === 'ALL'
      ? CAMPAIGN_CASE_LIST
      : CAMPAIGN_CASE_LIST.filter((c) => c.arc === selectedArc);

  return (
    <div className="min-h-screen bg-charcoal-950 text-parchment-100">
      <header className="border-b border-brass-500/25 bg-charcoal-950/95 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => setScreen('main-menu')}
              className="p-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700"
              title="กลับเมนูหลัก"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <GameLogo variant="header" className="hidden sm:inline-flex pr-3 border-r border-brass-500/20" />
            <div>
              <div className="text-[11px] font-mono text-brass-400 tracking-widest">
                DETECTIVE HEADQUARTERS • ASHFORD PRIVATE INVESTIGATIONS
              </div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-parchment-50">
                {ASHFORD_CAMPAIGN.title} — {ASHFORD_CAMPAIGN.thaiTitle}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setScreen('settings')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-xs text-parchment-200"
          >
            <Settings className="w-4 h-4 text-brass-400" />
            ตั้งค่า & เซฟเกม
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Active Agency Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 noir-panel rounded-2xl p-6 flex flex-col sm:flex-row gap-5 items-center">
            <img
              src={featuredDef.coverImage}
              alt={featuredDef.title}
              className="w-full sm:w-56 h-40 rounded-xl object-cover border border-brass-500/40 shrink-0"
            />
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-burgundy-800 text-parchment-50">
                  {featuredDef.caseNumber} • ACTIVE FILE
                </span>
                {featuredProgress?.closed && (
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-sage-800 text-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" /> ปิดคดีแล้ว (
                    {featuredProgress.submittedResolution?.score}/
                    {featuredProgress.submittedResolution?.maxScore})
                  </span>
                )}
              </div>
              <h2 className="font-serif text-2xl font-bold text-parchment-50">
                {featuredDef.title} ({featuredDef.englishTitle})
              </h2>
              <p className="text-xs text-parchment-300 leading-relaxed">
                {featuredDef.briefingSummary}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => startOrContinueCase(featuredDef.id, !Boolean(featuredProgress))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brass-500 hover:bg-brass-400 text-charcoal-950 font-bold text-xs transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {featuredProgress ? 'เข้าสู่ห้องสืบสวนต่อ' : `เริ่มสืบสวน ${featuredDef.caseNumber}`}
                </button>
                <button
                  type="button"
                  onClick={() => startOrContinueCase(featuredDef.id, true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-charcoal-850 hover:bg-charcoal-800 text-parchment-200 border border-charcoal-700 text-xs"
                >
                  <FolderOpen className="w-4 h-4 text-brass-400" />
                  อ่าน Case Briefing
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 noir-panel rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-mono text-brass-400 flex items-center gap-1.5 mb-1">
                <Shield className="w-4 h-4" /> สถิติแคมเปญ THE ASHFORD FILES
              </div>
              <h3 className="font-serif text-xl text-parchment-50">
                เปิดเล่นได้แล้ว {totalPlayable} / 12 คดีหลัก
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3 font-mono text-center">
              <div className="p-3 rounded-lg bg-charcoal-950/75 border border-charcoal-800">
                <div className="text-xl font-bold text-emerald-300">
                  {closedCount}/{totalPlayable}
                </div>
                <div className="text-[11px] text-parchment-400">คดีที่ปิดแล้ว</div>
              </div>
              <div className="p-3 rounded-lg bg-charcoal-950/75 border border-charcoal-800">
                <div className="text-xl font-bold text-brass-300">
                  {totalDiscoveredAll}/{totalEvidenceAll}
                </div>
                <div className="text-[11px] text-parchment-400">หลักฐานรวม</div>
              </div>
              <div className="p-3 rounded-lg bg-charcoal-950/75 border border-charcoal-800">
                <div className="text-xl font-bold text-sky-300">
                  {totalPuzzlesSolvedAll}/{totalPuzzlesAll}
                </div>
                <div className="text-[11px] text-parchment-400">ปริศนาที่ไขแล้ว</div>
              </div>
              <div className="p-3 rounded-lg bg-charcoal-950/75 border border-charcoal-800">
                <div className="text-xl font-bold text-rose-300">25</div>
                <div className="text-[11px] text-parchment-400">เขตเมืองแอชฟอร์ด</div>
              </div>
            </div>
          </div>
        </section>

        {/* Difficulty Quick Selector + Cross-Case Carryover Rewards */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 noir-panel rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-brass-400">โหมดความยากปัจจุบัน</div>
              <div className="text-xs text-parchment-300 mt-0.5">
                {settings.difficultyMode === 'rookie'
                  ? 'Rookie: มีบทสรุปและ Open Leads ช่วยนำทาง'
                  : settings.difficultyMode === 'detective'
                    ? 'Detective: ข้อมูลดิบล้วน + พยานเรียกทนายเมื่อผิด 3 ครั้ง'
                    : 'Inspector: ข้อมูลดิบ + นาฬิกาสืบสวน 24 ชม. & เหตุการณ์กดดัน'}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['rookie', 'detective', 'inspector'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateSettings({ difficultyMode: m })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase border transition-colors ${
                    settings.difficultyMode === m
                      ? 'bg-brass-500 text-charcoal-950 border-brass-300 font-bold'
                      : 'bg-charcoal-900 text-parchment-300 border-charcoal-700 hover:border-brass-500/45'
                  }`}
                >
                  {m}
                </button>
              ))}
              {(
                [
                  { id: 'full-coop', label: 'Full Co-op' },
                  { id: 'asymmetric', label: 'Asymmetric 2P' },
                  { id: 'physical', label: 'Physical / 2nd Device' },
                ] as const
              ).map((inv) => (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => updateSettings({ investigationMode: inv.id })}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                    settings.investigationMode === inv.id
                      ? 'bg-burgundy-700 text-parchment-50 border-brass-400 font-semibold'
                      : 'bg-charcoal-900 text-parchment-300 border-charcoal-700 hover:border-brass-500/45'
                  }`}
                >
                  {inv.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 noir-panel rounded-xl p-4">
            <div className="text-xs font-mono text-emerald-300 mb-1">
              เบาะแสและสายข่าวส่งต่อข้ามคดี (Campaign Carryover Intel)
            </div>
            {unlockedCarryoverRewards.length > 0 ? (
              <div className="space-y-1.5">
                {unlockedCarryoverRewards.map((item) => (
                  <div
                    key={item.reward.id}
                    className="text-xs bg-sage-900/35 border border-emerald-500/40 rounded-lg p-2 text-parchment-100"
                  >
                    <span className="font-mono text-emerald-300 mr-1.5">[{item.caseNumber}]</span>
                    <strong>{item.reward.title}:</strong> {item.reward.detail}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-parchment-400">
                ปิดสำนวน CASE 01 เพื่อปลดล็อกสายข่าวและแฟ้มบัญชีลับที่ส่งต่อช่วยสืบคดีถัดไปในแคมเปญ!
              </p>
            )}
          </div>
        </section>

        {/* All 12 Main Cases across 3 Story Arcs */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl text-parchment-50">
                แฟ้มแคมเปญ THE ASHFORD FILES (12 คดีหลัก • 3 องก์)
              </h2>
              <p className="text-xs text-parchment-400">{ASHFORD_CAMPAIGN.tagline}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedArc('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs border ${
                  selectedArc === 'ALL'
                    ? 'bg-brass-500 text-charcoal-950 border-brass-400 font-semibold'
                    : 'bg-charcoal-900 text-parchment-300 border-charcoal-700'
                }`}
              >
                ทั้งหมด (12)
              </button>
              {ASHFORD_CAMPAIGN.arcs.map((arc) => (
                <button
                  key={arc}
                  type="button"
                  onClick={() => setSelectedArc(arc)}
                  className={`px-3 py-1.5 rounded-lg text-xs border ${
                    selectedArc === arc
                      ? 'bg-brass-500 text-charcoal-950 border-brass-400 font-semibold'
                      : 'bg-charcoal-900 text-parchment-300 border-charcoal-700'
                  }`}
                >
                  {arc}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCases.map((c) => {
              const liveDef = PLAYABLE_CASES[c.id];
              const prog = cases[c.id];
              const isPlayable = Boolean(liveDef) && lockOf(c.id).unlocked;

              return (
                <div
                  key={c.id}
                  className={`noir-panel rounded-xl overflow-hidden flex flex-col border transition-all ${
                    prog?.closed
                      ? 'border-emerald-500/50 shadow-dossier'
                      : isPlayable
                        ? 'border-brass-500/55 shadow-dossier'
                        : 'border-charcoal-800 opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="relative h-36">
                    <img
                      src={liveDef?.coverImage ?? c.coverImage}
                      alt={c.title}
                      className={`w-full h-full object-cover ${isPlayable ? '' : 'grayscale opacity-55'}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/40 to-transparent" />
                    <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-charcoal-950/90 text-brass-300 border border-brass-500/40">
                          {c.caseNumber}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-charcoal-950/85 text-parchment-300">
                          {c.difficulty}
                        </span>
                      </div>
                      {prog?.closed ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-sage-800/95 text-emerald-200 border border-emerald-400/50">
                          <CheckCircle2 className="w-3 h-3" />
                          {prog.submittedResolution?.score}/{prog.submittedResolution?.maxScore}
                        </span>
                      ) : prog ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-burgundy-800/90 text-parchment-100">
                          กำลังสืบสวน ({prog.discoveredEvidenceIds.length}/{liveDef?.evidence.length})
                        </span>
                      ) : null}
                    </div>
                    <div className="absolute bottom-2 left-3 right-3">
                      <div className="text-[10px] font-mono text-brass-400">{c.arc}</div>
                      <h3 className="font-serif text-lg font-bold text-parchment-50 truncate">
                        {c.title}
                      </h3>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <p className="text-xs text-parchment-300/90 leading-relaxed line-clamp-3">
                      {c.summary}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-charcoal-800">
                      <span className="text-[11px] font-mono text-parchment-400">
                        {liveDef ? `${liveDef.evidence.length} หลักฐาน • ${c.estimatedMinutes}` : c.estimatedMinutes}
                      </span>
                      {isPlayable ? (
                        <button
                          type="button"
                          onClick={() => startOrContinueCase(c.id, !Boolean(prog))}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-semibold"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          {prog?.closed ? 'ดูรายงาน/เล่นซ้ำ' : prog ? 'สืบสวนต่อ' : 'เปิดแฟ้มคดี'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPreviewSealed(c)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 text-parchment-300 border border-charcoal-700 text-xs"
                        >
                          <Lock className="w-3.5 h-3.5 text-brass-400" />
                          ปิดผนึก • ดูข้อมูลแฟ้ม
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {previewSealed && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="noir-panel rounded-xl p-6 max-w-lg w-full space-y-4 border border-brass-500/40">
            <span className="font-mono text-xs text-brass-400">
              {previewSealed.caseNumber} • {previewSealed.arc}
            </span>
            <h3 className="font-serif text-2xl text-parchment-50">
              {previewSealed.title} ({previewSealed.englishTitle})
            </h3>
            <p className="text-sm text-parchment-200 leading-relaxed">{previewSealed.summary}</p>
            {previewRequired && (
              <div className="flex items-start gap-2 rounded-lg border border-brass-500/30 bg-charcoal-900/80 p-3 text-xs text-parchment-200">
                <Lock className="w-4 h-4 text-brass-400 shrink-0 mt-0.5" />
                <span>
                  แฟ้มนี้จะเปิดเมื่อปิดคดี {previewRequired.caseNumber} "{previewRequired.title}" สำเร็จ
                  หรือเปิด "โหมดเล่นอิสระ" ในหน้าตั้งค่า
                </span>
              </div>
            )}
            <div className="flex justify-end gap-2">
              {previewRequired && (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewSealed(null);
                    setScreen('settings');
                  }}
                  className="px-4 py-2 rounded-lg bg-charcoal-900 border border-charcoal-700 text-parchment-200 text-xs"
                >
                  ไปหน้าตั้งค่า
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewSealed(null)}
                className="px-4 py-2 rounded-lg bg-brass-500 text-charcoal-950 text-xs font-semibold"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
