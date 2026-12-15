import React, { useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Clock,
  Compass,
  EyeOff,
  FileSearch,
  Hourglass,
  KeyRound,
  LayoutDashboard,
  Library,
  Lock,
  MessageSquare,
  Printer,
  Scale,
  Settings,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PLAYABLE_CASES } from '../../data/cases';
import { useGameStore } from '../../stores/useGameStore';
import { WorkspaceTab } from '../../types/game';
import { getResolutionUnlockStatus } from '../../services/caseEngine';
import { EvidenceBoard } from './EvidenceBoard';
import { EvidencePanel } from '../evidence/EvidencePanel';
import { InvestigationMap } from './InvestigationMap';
import { InterrogationPanel } from '../interrogation/InterrogationPanel';
import { PuzzlesAndHintsPanel } from './PuzzlesAndHintsPanel';
import { TimelinePanel } from '../timeline/TimelinePanel';
import { NotebookPanel } from '../notebook/NotebookPanel';
import { CaseResolutionPanel } from '../case-resolution/CaseResolutionPanel';
import { ArchivePanel } from '../archive/ArchivePanel';
import { FieldBriefingBoard } from '../archive/FieldBriefingBoard';
import { ForensicManualModal } from '../../components/ForensicManualModal';
import { PrintableDossierModal } from '../../components/PrintableDossierModal';

export const InvestigationWorkspace: React.FC = () => {
  const {
    activeCaseId,
    activeTab,
    activeDetectiveTurn,
    pendingHandoffTo,
    settings,
    cases,
    lastSavedAt,
    setScreen,
    setActiveTab,
    setActiveDetectiveTurn,
    confirmDetectiveHandoff,
    cancelDetectiveHandoff,
    updateSettings,
  } = useGameStore();

  const [showManual, setShowManual] = useState(false);
  const [showPrint, setShowPrint] = useState(false);

  const caseId = activeCaseId ?? 'case-01-locked-room';
  const caseDef = PLAYABLE_CASES[caseId];
  const progress = cases[caseId];

  if (!caseDef || !progress) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <button
          type="button"
          onClick={() => setScreen('headquarters')}
          className="px-5 py-3 rounded-lg bg-brass-500 text-charcoal-950 font-semibold"
        >
          กลับสู่สำนักงานนักสืบ
        </button>
      </div>
    );
  }

  // Notification dots for newly available actions!
  const unexaminedCount = progress.discoveredEvidenceIds.filter(
    (id) => !progress.examinedEvidenceIds.includes(id)
  ).length;

  const readyPuzzlesCount = caseDef.puzzles.filter(
    (p) =>
      !progress.solvedPuzzleIds.includes(p.id) &&
      p.requiredEvidenceIds.every((eid) => progress.discoveredEvidenceIds.includes(eid))
  ).length;

  const newInterrogationTopicsCount = caseDef.characters
    .filter((c) => !c.isVictim)
    .reduce(
      (sum, ch) =>
        sum +
        ch.topics.filter(
          (t) =>
            t.requiresEvidenceId &&
            progress.discoveredEvidenceIds.includes(t.requiresEvidenceId) &&
            !progress.askedTopicIds.includes(t.id)
        ).length,
      0
    );

  const resolutionStatus = getResolutionUnlockStatus(caseDef, progress);

  // Inspector mode investigation hours (3 days × 8h = 24h)
  const hoursUsed = progress.hoursUsed ?? 0;
  const hoursRemaining = Math.max(0, 24 - hoursUsed);
  const currentDay = Math.min(3, Math.floor(hoursUsed / 8) + 1);

  const tabs: {
    id: WorkspaceTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    hasAlert?: boolean;
  }[] = [
    {
      id: 'board',
      label: 'กระดานหลักฐาน',
      icon: <LayoutDashboard className="w-4 h-4" />,
      badge: String(progress.boardCards.length),
    },
    {
      id: 'evidence',
      label: 'แฟ้มหลักฐาน',
      icon: <FileSearch className="w-4 h-4" />,
      badge: `${progress.discoveredEvidenceIds.length}/${caseDef.evidence.length}`,
      hasAlert: unexaminedCount > 0,
    },
    {
      id: 'map',
      label: 'แผนที่เมือง',
      icon: <Compass className="w-4 h-4" />,
    },
    {
      id: 'interrogation',
      label: 'สอบปากคำ',
      icon: <MessageSquare className="w-4 h-4" />,
      badge:
        newInterrogationTopicsCount > 0
          ? `+${newInterrogationTopicsCount}`
          : progress.exposedContradictions.length > 0
            ? `${progress.exposedContradictions.length}!`
            : undefined,
      hasAlert: newInterrogationTopicsCount > 0,
    },
    {
      id: 'puzzles',
      label: 'ไขปริศนา & คำใบ้',
      icon: <KeyRound className="w-4 h-4" />,
      badge: `${progress.solvedPuzzleIds.length}/${caseDef.puzzles.length}`,
      hasAlert: readyPuzzlesCount > 0,
    },
    {
      id: 'archive',
      label: settings.investigationMode === 'physical' ? 'หอจดหมายเหตุ (พิมพ์/2P)' : 'หอจดหมายเหตุ',
      icon: <Library className="w-4 h-4" />,
      badge: settings.investigationMode === 'physical' ? 'PDF' : '38',
    },
    {
      id: 'timeline',
      label: 'ไทม์ไลน์',
      icon: <Clock className="w-4 h-4" />,
      badge: String(progress.timelineEntries.length),
    },
    {
      id: 'notebook',
      label: 'สมุดบันทึก',
      icon: <BookOpen className="w-4 h-4" />,
      badge: String(progress.notebookEntries.length),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-charcoal-950 text-parchment-100">
      {/* Top Investigation Command Header */}
      <header className="sticky top-0 z-40 bg-charcoal-950/95 backdrop-blur border-b border-brass-500/25 px-3 sm:px-4 py-2.5 print:hidden">
        <div className="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Back, Emblem & Case Identity */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setScreen('headquarters')}
              className="p-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-parchment-300 shrink-0"
              title="กลับสำนักงานนักสืบ (HQ)"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <img
              src="/images/logo-emblem.svg"
              alt="THE DETECTIVE FILES"
              className="w-8 h-8 rounded-full border border-brass-500/40 shadow-md hidden sm:block shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-burgundy-800/80 text-parchment-100">
                  {caseDef.caseNumber}
                </span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-charcoal-850 border border-brass-500/30 text-brass-300 uppercase">
                  {settings.difficultyMode}
                </span>
                <h1 className="font-serif text-base sm:text-lg font-semibold text-parchment-50 leading-none truncate">
                  {caseDef.title}
                </h1>
              </div>
              <div className="text-[11px] text-parchment-400 font-mono mt-0.5 flex items-center gap-2">
                <span className="truncate">{caseDef.englishTitle}</span>
                {lastSavedAt && (
                  <span className="text-emerald-400/90 hidden md:inline">
                    • บันทึกอัตโนมัติแล้ว
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Investigation Clock (Inspector), Forensic Manual, Print, 2P Turn, Pinned Resolution CTA */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {settings.difficultyMode === 'inspector' && (
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${
                  hoursRemaining <= 8
                    ? 'bg-rose-950/75 border-rose-500/60 text-rose-200 animate-pulse'
                    : 'bg-charcoal-900 border-brass-500/35 text-brass-300'
                }`}
                title="เวลาสืบสวนโหมด Inspector: 3 วัน วันละ 8 ชม. (ลงพื้นที่ 2 ชม., สอบปากคำ 1 ชม.)"
              >
                <Hourglass className="w-3.5 h-3.5" />
                <span>
                  วันที่ {currentDay}/3 • เหลือ {hoursRemaining} ชม.
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowManual(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-brass-500/35 text-xs text-brass-300"
              title="คู่มือนิติเวชของสารวัตรเกรย์"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">คู่มือนิติเวช</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPrint(true)}
              className="p-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-parchment-300"
              title="พิมพ์ชุดเอกสารคดี (Tabletop PDF)"
            >
              <Printer className="w-4 h-4" />
            </button>

            {/* 2-Player Co-op Role Switcher */}
            <div
              className="flex items-center rounded-lg bg-charcoal-900 border border-brass-500/30 p-0.5 text-xs"
              title={
                settings.investigationMode === 'asymmetric'
                  ? 'โหมดแบ่งบทบาท: D1 สายภาคสนาม/สอบปากคำ • D2 หอจดหมายเหตุ/ห้องถอดรหัส'
                  : settings.investigationMode === 'physical'
                    ? 'โหมดเอกสารพิมพ์/อุปกรณ์ที่ 2: เปิดหอจดหมายเหตุบนกระดาษหรือ #/archive'
                    : 'สลับนักสืบที่กำลังบันทึกหรือปักหมุด'
              }
            >
              <Users className="w-3.5 h-3.5 text-brass-400 mx-1.5 hidden sm:block" />
              <button
                type="button"
                onClick={() => setActiveDetectiveTurn('D1')}
                className={`px-2 py-1 rounded-md transition-colors ${
                  activeDetectiveTurn === 'D1'
                    ? 'bg-brass-500 text-charcoal-950 font-semibold'
                    : 'text-parchment-300 hover:text-parchment-100'
                }`}
              >
                {settings.detectiveOneName}
                {settings.investigationMode === 'asymmetric' ? ' (ภาคสนาม)' : ''}
              </button>
              <button
                type="button"
                onClick={() => setActiveDetectiveTurn('D2')}
                className={`px-2 py-1 rounded-md transition-colors ${
                  activeDetectiveTurn === 'D2'
                    ? 'bg-burgundy-600 text-parchment-50 font-semibold'
                    : 'text-parchment-300 hover:text-parchment-100'
                }`}
              >
                {settings.detectiveTwoName}
                {settings.investigationMode === 'asymmetric' ? ' (หอจดหมายเหตุ)' : ''}
              </button>
            </div>

            {/* Pinned Case Resolution Button (NEVER overflows off-screen at 800px!) */}
            <button
              type="button"
              onClick={() => setActiveTab('resolution')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all relative ${
                activeTab === 'resolution'
                  ? 'bg-burgundy-600 text-parchment-50 border-brass-300 shadow-md'
                  : resolutionStatus.unlocked
                    ? 'bg-burgundy-800/90 hover:bg-burgundy-700 text-parchment-50 border-brass-400/70'
                    : 'bg-charcoal-900 hover:bg-charcoal-800 text-parchment-300 border-charcoal-700'
              }`}
              title={
                resolutionStatus.unlocked
                  ? 'เปิดหน้าสรุปปิดคดี'
                  : `ยังล็อกอยู่ — เก็บหลักฐาน ${resolutionStatus.evidenceFound}/${resolutionStatus.requiredEvidence} ชิ้น หรือไขปริศนาครบ ${resolutionStatus.puzzlesSolved}/${resolutionStatus.totalPuzzles}`
              }
            >
              {resolutionStatus.unlocked ? (
                <Scale className="w-3.5 h-3.5 text-brass-300" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-parchment-400" />
              )}
              <span>{progress.closed ? 'รายงานปิดคดี' : 'สรุปปิดคดี'}</span>
              {resolutionStatus.unlocked && !progress.closed && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping absolute -top-0.5 -right-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ muted: !settings.muted })}
              className="p-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-brass-300"
              title={settings.muted ? 'เปิดเสียง' : 'ปิดเสียงชั่วคราว'}
            >
              {settings.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setScreen('settings')}
              className="p-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-parchment-300"
              title="ตั้งค่าและจัดการไฟล์บันทึก"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Workspace Navigation Tabs — wraps cleanly at 800px so NO tab is ever hidden! */}
        <nav className="max-w-[1680px] mx-auto mt-2 flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all border ${
                  active
                    ? 'bg-brass-500 text-charcoal-950 border-brass-300 font-semibold shadow-sm'
                    : 'bg-charcoal-900/80 text-parchment-300 border-charcoal-800 hover:border-brass-500/45 hover:text-parchment-50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.2 rounded ${
                      active ? 'bg-black/25' : 'bg-charcoal-800 text-brass-300'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
                {tab.hasAlert && !active && (
                  <span
                    className="w-2 h-2 rounded-full bg-rose-500 ring-2 ring-charcoal-950 absolute -top-0.5 -right-0.5"
                    title="มีเบาะแสหรือปริศนาใหม่พร้อมตรวจสอบ"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Active Panel */}
      <main className="flex-1 max-w-[1680px] w-full mx-auto p-4">
        {activeTab === 'board' && (
          <div className="space-y-4">
            <EvidenceBoard caseDef={caseDef} progress={progress} />
            {(settings.investigationMode !== 'asymmetric' || activeDetectiveTurn === 'D1') && (
              <FieldBriefingBoard caseDef={caseDef} progress={progress} compact />
            )}
          </div>
        )}
        {activeTab === 'evidence' && <EvidencePanel caseDef={caseDef} progress={progress} />}
        {activeTab === 'map' && <InvestigationMap caseDef={caseDef} progress={progress} />}
        {activeTab === 'interrogation' && (
          <InterrogationPanel caseDef={caseDef} progress={progress} />
        )}
        {activeTab === 'puzzles' && <PuzzlesAndHintsPanel caseDef={caseDef} progress={progress} />}
        {activeTab === 'archive' && <ArchivePanel caseDef={caseDef} progress={progress} />}
        {activeTab === 'timeline' && <TimelinePanel progress={progress} />}
        {activeTab === 'notebook' && <NotebookPanel caseDef={caseDef} progress={progress} />}
        {activeTab === 'resolution' && (
          <CaseResolutionPanel caseDef={caseDef} progress={progress} />
        )}
      </main>

      {/* Asymmetric 2-Player Hot-Seat Handoff Privacy Curtain */}
      {pendingHandoffTo && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="noir-panel rounded-2xl p-8 max-w-md w-full text-center space-y-5 border-2 border-brass-500/55">
            <div className="w-14 h-14 rounded-full bg-brass-500/15 border border-brass-500/50 flex items-center justify-center mx-auto">
              <EyeOff className="w-7 h-7 text-brass-300" />
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase tracking-widest text-brass-400">
                HOT-SEAT DETECTIVE HANDOFF
              </span>
              <h2 className="font-serif text-2xl text-parchment-50">
                กรุณาส่งเครื่องให้{' '}
                {pendingHandoffTo === 'D1' ? settings.detectiveOneName : settings.detectiveTwoName}
              </h2>
              <p className="text-xs text-parchment-300 leading-relaxed">
                {pendingHandoffTo === 'D1'
                  ? 'บทบาท: สายภาคสนามและสอบปากคำ — ลงพื้นที่ตรวจค้น ซักค้านพยาน ตรวจสอบหลักฐาน และแจ้งข้อมูลภาคสนามให้คู่หูฟัง'
                  : 'บทบาท: นักวิเคราะห์หอจดหมายเหตุ — ค้นคว้า Almanac 20 เล่ม, Dossier รายคดี และไขรหัสในห้องปริศนา'}
              </p>
            </div>
            <div className="flex justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={cancelDetectiveHandoff}
                className="px-4 py-2 rounded-lg bg-charcoal-800 text-xs text-parchment-300"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={confirmDetectiveHandoff}
                className="px-5 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
              >
                พร้อมแล้ว — เปิดหน้าจอของฉัน
              </button>
            </div>
          </div>
        </div>
      )}

      <ForensicManualModal open={showManual} onClose={() => setShowManual(false)} />
      <PrintableDossierModal
        open={showPrint}
        onClose={() => setShowPrint(false)}
        caseDef={caseDef}
        progress={progress}
      />
    </div>
  );
};
