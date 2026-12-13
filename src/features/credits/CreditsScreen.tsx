import React from 'react';
import { ArrowLeft, Award, ShieldCheck } from 'lucide-react';
import { useGameStore } from '../../stores/useGameStore';

export const CreditsScreen: React.FC = () => {
  const { setScreen } = useGameStore();

  return (
    <div className="min-h-screen bg-charcoal-950 text-parchment-100 py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => setScreen('main-menu')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-xs text-parchment-200"
        >
          <ArrowLeft className="w-4 h-4" /> กลับเมนูหลัก
        </button>

        <div className="noir-panel rounded-2xl p-8 space-y-6 border border-brass-500/35">
          <div className="text-center space-y-2 border-b border-brass-500/20 pb-6">
            <div className="font-mono text-xs text-brass-400 tracking-widest">
              ORIGINAL COOPERATIVE MYSTERY EXPERIENCE
            </div>
            <h1 className="font-serif text-4xl font-bold text-parchment-50">THE DETECTIVE FILES</h1>
            <p className="font-serif italic text-lg text-brass-300">
              “Two Minds. Countless Clues. One Truth.”
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-charcoal-900/70 border border-charcoal-800 space-y-1">
              <div className="font-mono text-xs text-brass-400">UNIVERSE & NARRATIVE</div>
              <div className="font-semibold text-parchment-50">Ashford City & The Ashford Files</div>
              <p className="text-xs text-parchment-300 leading-relaxed">
                ผลงานต้นฉบับทั้งหมด 100% ประกอบด้วยแผนที่เมือง 25 แห่ง โครงสร้างแคมเปญ 12 คดีหลัก
                และคดีนำร่อง Case 01 พร้อมหลักฐาน 28 ชิ้นที่ตรวจสอบย้อนกลับได้ทุกข้อเท็จจริง
              </p>
            </div>
            <div className="p-4 rounded-xl bg-charcoal-900/70 border border-charcoal-800 space-y-1">
              <div className="font-mono text-xs text-brass-400">ARCHITECTURE & PRIVACY</div>
              <div className="font-semibold text-parchment-50">Local-First Static Web (GitHub + Vercel)</div>
              <p className="text-xs text-parchment-300 leading-relaxed">
                ไม่มีเซิร์ฟเวอร์เก็บข้อมูลส่วนตัว ไม่ต้องล็อกอิน ข้อมูลการสืบสวนบันทึกไว้ในเครื่องของคุณผ่าน
                IndexedDB พร้อม Service Worker สำหรับเล่นแบบออฟไลน์
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-sage-800/20 border border-sage-600/40 p-4 flex items-start gap-3 text-xs text-parchment-200 leading-relaxed">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong>ลิขสิทธิ์และสื่อประกอบ (Assets & Audio):</strong> ภาพประกอบทั้งหมดสร้างขึ้นใหม่เฉพาะโปรเจกต์
              เอกสารหลักฐานทั้งหมดเรนเดอร์ด้วย Archival Typography คมชัด และดนตรี/เสียงประกอบทั้งหมดสังเคราะห์แบบเรียลไทม์ผ่าน
              Web Audio API ดูรายละเอียดครบถ้วนใน <code>ASSET_LICENSES.md</code>
            </div>
          </div>

          <div className="text-center pt-2 text-xs text-parchment-400 flex items-center justify-center gap-2">
            <Award className="w-4 h-4 text-brass-400" />
            <span>สร้างสรรค์สำหรับคู่หูนักสืบที่รักการถกเถียงและค้นหาความจริง</span>
          </div>
        </div>
      </div>
    </div>
  );
};
