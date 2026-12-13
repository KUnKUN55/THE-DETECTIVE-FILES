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
import { PLAYABLE_CASES } from '../../data/cases/case01';
import { useGameStore } from '../../stores/useGameStore';

export const Headquarters: React.FC = () => {
  const { cases, setScreen, startOrContinueCase } = useGameStore();
  const [selectedArc, setSelectedArc] = useState<string>('ALL');
  const [previewSealed, setPreviewSealed] = useState<CampaignCaseOverview | null>(null);

  const case01Progress = cases['case-01-locked-room'];
  const case01Def = PLAYABLE_CASES['case-01-locked-room'];

  const filteredCases =
    selectedArc === 'ALL'
      ? CAMPAIGN_CASE_LIST
      : CAMPAIGN_CASE_LIST.filter((c) => c.arc === selectedArc);

  return (
    <div className="min-h-screen bg-charcoal-950 text-parchment-100">
      {/* Header */}
      <header className="border-b border-brass-500/25 bg-charcoal-950/95 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setScreen('main-menu')}
              className="p-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700"
              title="กลับเมนูหลัก"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="text-[11px] font-mono text-brass-400 tracking-widest">
                DETECTIVE HEADQUARTERS • ASHFORD PRIVATE INVESTIGATIONS
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-parchment-50">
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
              src="/images/crime-scene-study.jpg"
              alt="Case 01"
              className="w-full sm:w-56 h-40 rounded-xl object-cover border border-brass-500/40 shrink-0"
            />
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-burgundy-800 text-parchment-50">
                  CASE 01 • PLAYABLE NOW
                </span>
                {case01Progress?.closed && (
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-sage-800 text-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" /> ปิดคดีแล้ว (
                    {case01Progress.submittedResolution?.score}/
                    {case01Progress.submittedResolution?.maxScore})
                  </span>
                )}
              </div>
              <h2 className="font-serif text-2xl font-bold text-parchment-50">
                {case01Def.title} ({case01Def.englishTitle})
              </h2>
              <p className="text-xs text-parchment-300 leading-relaxed">
                {case01Def.briefingSummary}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    startOrContinueCase('case-01-locked-room', !Boolean(case01Progress))
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brass-500 hover:bg-brass-400 text-charcoal-950 font-bold text-xs transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {case01Progress ? 'เข้าสู่ห้องสืบสวน (Workspace)' : 'เปิดแฟ้มเริ่มสืบสวนคดีที่ 01'}
                </button>
                <button
                  type="button"
                  onClick={() => startOrContinueCase('case-01-locked-room', true)}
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
                <Shield className="w-4 h-4" /> สถิติสำนักงานนักสืบ
              </div>
              <h3 className="font-serif text-xl text-parchment-50">ความคืบหน้าคดีที่ 01</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 font-mono text-center">
              <div className="p-3 rounded-lg bg-charcoal-950/75 border border-charcoal-800">
                <div className="text-xl font-bold text-brass-300">
                  {case01Progress?.discoveredEvidenceIds.length ?? 0}/{case01Def.evidence.length}
                </div>
                <div className="text-[11px] text-parchment-400">หลักฐานที่พบ</div>
              </div>
              <div className="p-3 rounded-lg bg-charcoal-950/75 border border-charcoal-800">
                <div className="text-xl font-bold text-rose-300">
                  {case01Progress?.exposedContradictions.length ?? 0}
                </div>
                <div className="text-[11px] text-parchment-400">พิรุธที่จับได้</div>
              </div>
              <div className="p-3 rounded-lg bg-charcoal-950/75 border border-charcoal-800">
                <div className="text-xl font-bold text-emerald-300">
                  {case01Progress?.solvedPuzzleIds.length ?? 0}/{case01Def.puzzles.length}
                </div>
                <div className="text-[11px] text-parchment-400">ปริศนาที่ไขแล้ว</div>
              </div>
              <div className="p-3 rounded-lg bg-charcoal-950/75 border border-charcoal-800">
                <div className="text-xl font-bold text-sky-300">
                  {case01Progress?.boardConnections.length ?? 0}
                </div>
                <div className="text-[11px] text-parchment-400">เส้นด้ายบนกระดาน</div>
              </div>
            </div>
          </div>
        </section>

        {/* Campaign Archive (All 12 Main Cases across 3 Story Arcs) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl text-parchment-50">
                โครงสร้างแคมเปญ THE ASHFORD FILES (12 คดีหลัก • 3 องก์)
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
              const isPlayable = c.status === 'playable';
              return (
                <div
                  key={c.id}
                  className={`noir-panel rounded-xl overflow-hidden flex flex-col border transition-all ${
                    isPlayable
                      ? 'border-brass-500/60 shadow-dossier'
                      : 'border-charcoal-800 opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="relative h-32">
                    <img
                      src={c.coverImage}
                      alt={c.title}
                      className={`w-full h-full object-cover ${isPlayable ? '' : 'grayscale opacity-55'}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/40 to-transparent" />
                    <div className="absolute top-2.5 left-3 flex items-center gap-1.5">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-charcoal-950/90 text-brass-300 border border-brass-500/40">
                        {c.caseNumber}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-charcoal-950/85 text-parchment-300">
                        {c.difficulty}
                      </span>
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
                        {c.estimatedMinutes}
                      </span>
                      {isPlayable ? (
                        <button
                          type="button"
                          onClick={() => startOrContinueCase(c.id, true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-semibold"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          เปิดแฟ้มคดี
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPreviewSealed(c)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 text-parchment-300 border border-charcoal-700 text-xs"
                        >
                          <Lock className="w-3.5 h-3.5 text-brass-400" />
                          ดูข้อมูลแฟ้มปิดผนึก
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

      {/* Sealed Campaign Preview Modal */}
      {previewSealed && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="noir-panel rounded-xl p-6 max-w-lg w-full space-y-4 border border-brass-500/40">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-brass-400">
                {previewSealed.caseNumber} • {previewSealed.arc}
              </span>
              <span className="vintage-stamp text-[10px] text-amber-300 border-amber-400">
                EXPANSION DOSSIER
              </span>
            </div>
            <h3 className="font-serif text-2xl text-parchment-50">
              {previewSealed.title} ({previewSealed.englishTitle})
            </h3>
            <p className="text-sm text-parchment-200 leading-relaxed">{previewSealed.summary}</p>
            <div className="rounded-lg bg-charcoal-950/80 border border-charcoal-800 p-3 text-xs text-parchment-300 leading-relaxed">
              แฟ้มคดีนี้อยู่ในแผนขยายเนื้อหาเฟส 5 ของแคมเปญ <strong>THE ASHFORD FILES</strong>{' '}
              โดยพัฒนาต่อยอดจากสถาปัตยกรรม Data-driven และมาตรฐานคุณภาพเดียวกับ{' '}
              <strong>CASE 01 — THE LOCKED ROOM</strong>
            </div>
            <div className="flex justify-end">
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
