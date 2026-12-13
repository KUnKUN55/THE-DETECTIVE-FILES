import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Compass,
  FileSearch,
  KeyRound,
  LayoutDashboard,
  MessageSquare,
  Scale,
  Settings,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PLAYABLE_CASES } from '../../data/cases';
import { useGameStore } from '../../stores/useGameStore';
import { WorkspaceTab } from '../../types/game';
import { EvidenceBoard } from './EvidenceBoard';
import { EvidencePanel } from '../evidence/EvidencePanel';
import { InvestigationMap } from './InvestigationMap';
import { InterrogationPanel } from '../interrogation/InterrogationPanel';
import { PuzzlesAndHintsPanel } from './PuzzlesAndHintsPanel';
import { TimelinePanel } from '../timeline/TimelinePanel';
import { NotebookPanel } from '../notebook/NotebookPanel';
import { CaseResolutionPanel } from '../case-resolution/CaseResolutionPanel';

export const InvestigationWorkspace: React.FC = () => {
  const {
    activeCaseId,
    activeTab,
    activeDetectiveTurn,
    settings,
    cases,
    lastSavedAt,
    setScreen,
    setActiveTab,
    setActiveDetectiveTurn,
    updateSettings,
  } = useGameStore();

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

  const tabs: { id: WorkspaceTab; label: string; icon: React.ReactNode; badge?: string }[] = [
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
        progress.exposedContradictions.length > 0
          ? `${progress.exposedContradictions.length}!`
          : undefined,
    },
    {
      id: 'puzzles',
      label: 'ไขปริศนา & คำใบ้',
      icon: <KeyRound className="w-4 h-4" />,
      badge: `${progress.solvedPuzzleIds.length}/${caseDef.puzzles.length}`,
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
    {
      id: 'resolution',
      label: progress.closed ? 'รายงานปิดคดี' : 'สรุปปิดคดี',
      icon: <Scale className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-charcoal-950 text-parchment-100">
      {/* Top Investigation Command Header */}
      <header className="sticky top-0 z-40 bg-charcoal-950/95 backdrop-blur border-b border-brass-500/25 px-4 py-2.5">
        <div className="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back, Emblem & Case Identity */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setScreen('headquarters')}
              className="p-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-parchment-300"
              title="กลับสำนักงานนักสืบ (HQ)"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <img
              src="/images/logo-emblem.svg"
              alt="THE DETECTIVE FILES"
              className="w-9 h-9 rounded-full border border-brass-500/40 shadow-md hidden sm:block shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-burgundy-800/80 text-parchment-100">
                  {caseDef.caseNumber}
                </span>
                <h1 className="font-serif text-lg sm:text-xl font-semibold text-parchment-50 leading-none">
                  {caseDef.title}
                </h1>
              </div>
              <div className="text-[11px] text-parchment-400 font-mono mt-0.5 flex items-center gap-2">
                <span>{caseDef.englishTitle}</span>
                {lastSavedAt && (
                  <span className="text-emerald-400/90">
                    • บันทึกอัตโนมัติในเครื่องแล้ว
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: 2-Player Co-op Switcher + Audio + Settings */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex items-center rounded-lg bg-charcoal-900 border border-brass-500/30 p-0.5 text-xs"
              title="สลับป้ายนักสืบที่กำลังจดบันทึกหรือปักหมุด"
            >
              <Users className="w-3.5 h-3.5 text-brass-400 mx-2" />
              <button
                type="button"
                onClick={() => setActiveDetectiveTurn('D1')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  activeDetectiveTurn === 'D1'
                    ? 'bg-brass-500 text-charcoal-950 font-semibold'
                    : 'text-parchment-300 hover:text-parchment-100'
                }`}
              >
                {settings.detectiveOneName}
              </button>
              <button
                type="button"
                onClick={() => setActiveDetectiveTurn('D2')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  activeDetectiveTurn === 'D2'
                    ? 'bg-burgundy-600 text-parchment-50 font-semibold'
                    : 'text-parchment-300 hover:text-parchment-100'
                }`}
              >
                {settings.detectiveTwoName}
              </button>
            </div>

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

        {/* Workspace Navigation Tabs */}
        <nav className="max-w-[1680px] mx-auto mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const isCloseTab = tab.id === 'resolution';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all border ${
                  active
                    ? isCloseTab
                      ? 'bg-burgundy-700 text-parchment-50 border-brass-400 shadow-sm'
                      : 'bg-brass-500 text-charcoal-950 border-brass-300 font-semibold shadow-sm'
                    : isCloseTab
                      ? 'bg-burgundy-900/35 text-rose-200 border-burgundy-700/60 hover:bg-burgundy-800/60'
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
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Active Panel */}
      <main className="flex-1 max-w-[1680px] w-full mx-auto p-4">
        {activeTab === 'board' && <EvidenceBoard caseDef={caseDef} progress={progress} />}
        {activeTab === 'evidence' && <EvidencePanel caseDef={caseDef} progress={progress} />}
        {activeTab === 'map' && <InvestigationMap caseDef={caseDef} progress={progress} />}
        {activeTab === 'interrogation' && (
          <InterrogationPanel caseDef={caseDef} progress={progress} />
        )}
        {activeTab === 'puzzles' && <PuzzlesAndHintsPanel caseDef={caseDef} progress={progress} />}
        {activeTab === 'timeline' && <TimelinePanel progress={progress} />}
        {activeTab === 'notebook' && <NotebookPanel caseDef={caseDef} progress={progress} />}
        {activeTab === 'resolution' && (
          <CaseResolutionPanel caseDef={caseDef} progress={progress} />
        )}
      </main>
    </div>
  );
};
