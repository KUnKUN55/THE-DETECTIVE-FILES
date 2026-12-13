import React from 'react';
import { ArrowLeft, Calendar, CheckSquare, MapPin, Play, User } from 'lucide-react';
import { PLAYABLE_CASES } from '../../data/cases';
import { ASHFORD_LOCATIONS } from '../../data/locations/ashfordCity';
import { useGameStore } from '../../stores/useGameStore';

export const CaseBriefing: React.FC = () => {
  const { activeCaseId, setScreen, setActiveTab } = useGameStore();
  const caseDef = PLAYABLE_CASES[activeCaseId ?? 'case-01-locked-room'];

  if (!caseDef) return null;

  return (
    <div className="min-h-screen bg-charcoal-950 text-parchment-100 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setScreen('headquarters')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-xs text-parchment-200"
          >
            <ArrowLeft className="w-4 h-4" /> กลับสำนักงานนักสืบ
          </button>
          <span className="font-mono text-xs text-brass-400">
            {caseDef.caseNumber} • {caseDef.arcName}
          </span>
        </div>

        {/* Cover & Header */}
        <div className="noir-panel rounded-2xl overflow-hidden border border-brass-500/35 shadow-dossier">
          <div className="relative h-64">
            <img
              src={caseDef.coverImage}
              alt={caseDef.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/45 to-transparent" />
            <div className="absolute top-4 right-4 vintage-stamp text-xs text-brass-300 border-brass-400 bg-charcoal-950/75">
              OFFICIAL CASE BRIEFING
            </div>
            <div className="absolute bottom-5 left-6 right-6">
              <div className="font-mono text-xs text-brass-300 tracking-widest">
                {caseDef.englishTitle} • {caseDef.category}
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-parchment-50 mt-1">
                {caseDef.title}
              </h1>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-brass-500/20 bg-charcoal-950/60 text-xs">
            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-brass-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-mono text-parchment-400">วันเวลาเกิดเหตุ</div>
                <div className="text-parchment-100 font-medium mt-0.5">{caseDef.incidentDate}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-brass-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-mono text-parchment-400">สถานที่หลัก</div>
                <div className="text-parchment-100 font-medium mt-0.5">
                  {caseDef.primaryLocationLabel ??
                    ASHFORD_LOCATIONS.find((l) => l.id === caseDef.primaryLocationId)?.name ??
                    'Ashford City'}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <User className="w-4 h-4 text-brass-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-mono text-parchment-400">ผู้เสียชีวิต</div>
                <div className="text-parchment-100 font-medium mt-0.5">{caseDef.victimName}</div>
              </div>
            </div>
          </div>

          {/* Archival Briefing Letter */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="archival-paper rounded-xl p-6 space-y-3.5 text-sm sm:text-base leading-8 text-charcoal-950">
              <div className="flex items-center justify-between border-b border-charcoal-900/20 pb-2">
                <span className="font-mono text-xs font-bold tracking-wider text-burgundy-800">
                  บันทึกส่งต่อสำนวนคดีจาก สารวัตรอาเธอร์ เกรย์ (ASHFORD PD)
                </span>
                <span className="font-mono text-[11px] text-charcoal-700">{caseDef.openedDate}</span>
              </div>
              {caseDef.briefingReport.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* Investigation Objectives */}
            <div className="rounded-xl bg-charcoal-900/80 border border-brass-500/25 p-5 space-y-3">
              <h2 className="font-serif text-xl text-brass-300 flex items-center gap-2">
                <CheckSquare className="w-5 h-5" />
                ภารกิจการสืบสวนของคู่หูนักสืบทั้ง 2 คน
              </h2>
              <ul className="space-y-2 text-sm text-parchment-200">
                {caseDef.investigationObjectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-brass-500/20 text-brass-300 mt-0.5">
                      0{idx + 1}
                    </span>
                    <span className="leading-relaxed">{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-xs text-parchment-400">
                หมายเหตุ: คุณมีอิสระเต็มที่ในการเลือกสำรวจแผนที่ อ่านเอกสาร หรือสอบปากคำตามลำดับที่ต้องการ
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('board');
                  setScreen('workspace');
                }}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-brass-500 hover:bg-brass-400 text-charcoal-950 font-bold text-sm shadow-dossier transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                เปิดห้องสืบสวนและกระดานหลักฐาน
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
