import React from 'react';
import { motion } from 'framer-motion';
import {
  Archive,
  FolderOpen,
  Info,
  Play,
  Settings,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGameStore } from '../../stores/useGameStore';
import { audioEngine } from '../../services/audioEngine';
import { ALL_CASES_LIST, PLAYABLE_CASES } from '../../data/cases';

export const MainMenu: React.FC = () => {
  const { activeCaseId, cases, settings, setScreen, startOrContinueCase, updateSettings } =
    useGameStore();
  const resumeId =
    activeCaseId && cases[activeCaseId]
      ? activeCaseId
      : Object.keys(cases).find((id) => Boolean(PLAYABLE_CASES[id])) ?? null;
  const resumeDef = resumeId ? PLAYABLE_CASES[resumeId] : null;
  const closedCasesCount = ALL_CASES_LIST.filter((c) => cases[c.id]?.closed).length;
  const totalEvidenceAll = ALL_CASES_LIST.reduce((s, c) => s + c.evidence.length, 0);

  const handleInteraction = () => {
    audioEngine.unlock();
    audioEngine.setScene('main-menu');
  };

  return (
    <div
      onClick={handleInteraction}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center bg-charcoal-950"
    >
      {/* Background Detective Office Artwork */}
      <img
        src="/images/detective-office-bg.jpg"
        alt="สำนักงานนักสืบแอชฟอร์ด"
        className="absolute inset-0 w-full h-full object-cover opacity-55 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal-950 via-charcoal-950/80 to-charcoal-950/45" />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-transparent to-charcoal-950/60" />

      {/* Subtle Atmospheric Dust Motes */}
      {!settings.reducedMotion && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[12, 26, 44, 62, 78, 89].map((left, idx) => (
            <span
              key={idx}
              style={{
                left: `${left}%`,
                top: `${22 + (idx % 3) * 24}%`,
                animationDelay: `${idx * 1.6}s`,
              }}
              className="dust-mote absolute w-1.5 h-1.5 rounded-full bg-brass-300/40 blur-[0.5px]"
            />
          ))}
        </div>
      )}

      {/* Top Audio Quick Toggle */}
      <div className="absolute top-6 right-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            audioEngine.unlock();
            updateSettings({ muted: !settings.muted });
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-charcoal-950/80 border border-brass-500/35 text-xs text-brass-300 hover:bg-charcoal-900"
        >
          {settings.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          <span>{settings.muted ? 'ปิดเสียงอยู่' : 'เสียงบรรยากาศนัวร์'}</span>
        </button>
      </div>

      {/* Center-Left Editorial Title & Navigation */}
      <div className="relative z-10 max-w-6xl w-full px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="lg:col-span-7 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-burgundy-900/50 border border-brass-500/40 text-xs font-mono text-brass-300 tracking-widest">
            <Users className="w-3.5 h-3.5" />
            2-PLAYER LOCAL COOPERATIVE MYSTERY • ASHFORD CITY 1994
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-5xl sm:text-7xl font-bold tracking-wider text-parchment-50 drop-shadow-lg leading-none">
              THE DETECTIVE
              <span className="block text-brass-400 mt-1">FILES</span>
            </h1>
            <p className="font-serif italic text-xl sm:text-2xl text-parchment-300">
              “Two Minds. Countless Clues. One Truth.”
            </p>
          </div>

          <p className="text-sm sm:text-base text-parchment-200/90 max-w-xl leading-relaxed">
            เกมสืบสวนสอบสวนเชิงลึกสำหรับคู่หูนักสืบ 2 คนบนหน้าจอเดียว — อ่านเอกสารนิติเวช,
            สำรวจแผนที่เมืองแอชฟอร์ด, สอบปากคำจับพิรุธพยาน, โยงเส้นด้ายสีแดงบนกระดานหลักฐาน
            และคลี่คลายปริศนาห้องปิดตายโดยไม่มีการใบ้คำตอบล่วงหน้า
          </p>

          {/* Menu Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2 max-w-lg">
            {resumeDef && (
              <button
                type="button"
                onClick={() => startOrContinueCase(resumeDef.id, false)}
                className="flex-1 min-w-[210px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-brass-500 hover:bg-brass-400 text-charcoal-950 font-bold text-sm shadow-dossier transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                สืบสวนต่อ ({resumeDef.caseNumber})
              </button>
            )}

            <button
              type="button"
              onClick={() => setScreen('headquarters')}
              className={`flex-1 min-w-[210px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl font-semibold text-sm transition-all border ${
                resumeDef
                  ? 'bg-charcoal-900/90 hover:bg-charcoal-800 text-parchment-50 border-brass-500/45'
                  : 'bg-brass-500 hover:bg-brass-400 text-charcoal-950 border-brass-300 font-bold shadow-dossier'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              เลือกแฟ้มคดี (ครบทั้ง {ALL_CASES_LIST.length} คดี)
            </button>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => setScreen('headquarters')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-charcoal-900/85 hover:bg-charcoal-800 border border-charcoal-700 text-xs text-parchment-200"
            >
              <Archive className="w-4 h-4 text-brass-400" />
              สำนักงานนักสืบ & คลังแคมเปญ (HQ)
            </button>
            <button
              type="button"
              onClick={() => setScreen('settings')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-charcoal-900/85 hover:bg-charcoal-800 border border-charcoal-700 text-xs text-parchment-200"
            >
              <Settings className="w-4 h-4 text-brass-400" />
              ตั้งค่า & จัดการไฟล์บันทึก
            </button>
            <button
              type="button"
              onClick={() => setScreen('credits')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-charcoal-900/85 hover:bg-charcoal-800 border border-charcoal-700 text-xs text-parchment-200"
            >
              <Info className="w-4 h-4 text-brass-400" />
              เครดิต & ข้อมูลโปรเจกต์
            </button>
          </div>
        </motion.div>

        {/* Right Featured Case Dossier Card */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75, delay: 0.1 }}
          className="lg:col-span-5"
        >
          <div className="noir-panel rounded-2xl overflow-hidden border border-brass-500/35 shadow-dossier">
            <div className="relative h-48">
              <img
                src="/images/crime-scene-study.jpg"
                alt="Case 01 — The Locked Room"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/30 to-transparent" />
              <div className="absolute top-3 left-3 vintage-stamp text-[10px] text-brass-300 border-brass-400 bg-charcoal-950/75">
                COMPLETE CAMPAIGN • {ALL_CASES_LIST.length} CASES
              </div>
              <div className="absolute bottom-3 left-4 right-4">
                <div className="text-xs font-mono text-brass-400">THE ASHFORD FILES (ARC I–III)</div>
                <div className="font-serif text-2xl font-bold text-parchment-50">
                  แฟ้มคดีลับแห่งเมืองแอชฟอร์ด
                </div>
              </div>
            </div>

            <div className="p-5 space-y-3 text-xs text-parchment-200">
              <p className="leading-relaxed">
                สืบสวนต่อเนื่องครบทุกคดีตั้งแต่คืนห้องปิดตายที่คฤหาสน์แบล็กวูด จนถึงบทสรุปสุดท้ายของ
                The Ashford Syndicate ณ พิพิธภัณฑ์แอชฟอร์ด — ปิดคดีแล้ว {closedCasesCount}/{ALL_CASES_LIST.length} คดี
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-brass-500/20 text-center font-mono">
                <div className="p-2 rounded bg-charcoal-950/70">
                  <div className="text-base font-bold text-brass-300">{ALL_CASES_LIST.length}</div>
                  <div className="text-[10px] text-parchment-400">คดีเล่นได้จริง</div>
                </div>
                <div className="p-2 rounded bg-charcoal-950/70">
                  <div className="text-base font-bold text-brass-300">{totalEvidenceAll}+</div>
                  <div className="text-[10px] text-parchment-400">หลักฐานเอกสาร</div>
                </div>
                <div className="p-2 rounded bg-charcoal-950/70">
                  <div className="text-base font-bold text-brass-300">25</div>
                  <div className="text-[10px] text-parchment-400">เขตเมืองแอชฟอร์ด</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
