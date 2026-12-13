import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { CaseProgressState, TimelineEntry } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';

interface Props {
  progress: CaseProgressState;
}

const RELIABILITY_STYLES: Record<
  TimelineEntry['reliability'],
  { label: string; cls: string; icon: React.ReactNode }
> = {
  verified: {
    label: 'ยืนยันแล้ว',
    cls: 'bg-sage-800/40 text-emerald-200 border-emerald-500/50',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  unverified: {
    label: 'รอตรวจสอบ',
    cls: 'bg-brass-700/25 text-amber-200 border-brass-500/50',
    icon: <HelpCircle className="w-3.5 h-3.5" />,
  },
  contradicted: {
    label: 'พบข้อขัดแย้ง!',
    cls: 'bg-burgundy-900/50 text-rose-200 border-burgundy-500/70',
    icon: <AlertTriangle className="w-3.5 h-3.5" />,
  },
};

export const TimelinePanel: React.FC<Props> = ({ progress }) => {
  const {
    activeDetectiveTurn,
    settings,
    addTimelineEntry,
    updateTimelineEntry,
    removeTimelineEntry,
  } = useGameStore();

  const [time, setTime] = useState('21:45');
  const [date, setDate] = useState('10 พ.ย. 1994');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('ห้องทำงานชั้น 2 คฤหาสน์แบล็กวูด');
  const [characters, setCharacters] = useState('');
  const [source, setSource] = useState('');
  const [reliability, setReliability] = useState<TimelineEntry['reliability']>('verified');
  const [notes, setNotes] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !time.trim()) return;
    addTimelineEntry({
      date,
      time: time.trim(),
      title: title.trim(),
      location: location.trim(),
      characters: characters.trim(),
      source: source.trim() || 'บันทึกนักสืบ',
      reliability,
      notes: notes.trim(),
      ownerTag: activeDetectiveTurn,
    });
    setTitle('');
    setCharacters('');
    setSource('');
    setNotes('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
      {/* Left: Add Timeline Event Form */}
      <form
        onSubmit={handleAdd}
        className="lg:col-span-4 noir-panel rounded-xl p-5 space-y-3.5 h-fit"
      >
        <div>
          <h2 className="font-serif text-xl text-parchment-50 flex items-center gap-2">
            <Clock className="w-5 h-5 text-brass-400" />
            บันทึกเหตุการณ์ลง Timeline
          </h2>
          <p className="text-xs text-parchment-300/75 mt-1">
            จัดเรียงลำดับเวลาอัตโนมัติเพื่อเปรียบเทียบ Alibi และจับความขัดแย้ง
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs text-brass-300 mb-1">วันที่</label>
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs text-parchment-100"
            />
          </div>
          <div>
            <label className="block text-xs text-brass-300 mb-1">เวลา (HH:MM)</label>
            <input
              type="text"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="21:45"
              className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs font-mono text-parchment-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-brass-300 mb-1">เหตุการณ์ที่เกิดขึ้น *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="เช่น พายุทำไฟดับย่าน Northside 40 วินาที"
            className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100"
          />
        </div>

        <div>
          <label className="block text-xs text-brass-300 mb-1">สถานที่</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs text-parchment-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs text-brass-300 mb-1">บุคคลที่เกี่ยวข้อง</label>
            <input
              type="text"
              value={characters}
              onChange={(e) => setCharacters(e.target.value)}
              placeholder="เช่น ดร.เครน, เอ็ดเวิร์ด"
              className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs text-parchment-100"
            />
          </div>
          <div>
            <label className="block text-xs text-brass-300 mb-1">แหล่งข้อมูล / รหัสหลักฐาน</label>
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="เช่น EV-01-20"
              className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs font-mono text-parchment-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-brass-300 mb-1">ระดับความน่าเชื่อถือ</label>
          <select
            value={reliability}
            onChange={(e) => setReliability(e.target.value as TimelineEntry['reliability'])}
            className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs text-parchment-100"
          >
            <option value="verified">ยืนยันได้ด้วยหลักฐาน (Verified)</option>
            <option value="unverified">ยังไม่แน่ชัด / รอพิสูจน์ (Unverified)</option>
            <option value="contradicted">ขัดแย้งกับหลักฐานอื่น (Contradicted)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-brass-300 mb-1">หมายเหตุวิเคราะห์</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="รายละเอียดประกอบ..."
            className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs text-parchment-100"
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          เพิ่มลงลำดับเหตุการณ์ ({activeDetectiveTurn === 'D1' ? settings.detectiveOneName : settings.detectiveTwoName})
        </button>
      </form>

      {/* Right: Visual Vertical Timeline */}
      <div className="lg:col-span-8 noir-panel rounded-xl p-5 max-h-[calc(100vh-11rem)] overflow-y-auto">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-brass-500/20">
          <div>
            <h3 className="font-serif text-2xl text-parchment-50">
              ลำดับเหตุการณ์คดี (Case Timeline Reconstruction)
            </h3>
            <p className="text-xs text-parchment-400">
              ทั้งหมด {progress.timelineEntries.length} เหตุการณ์ (เรียงตามเวลาอัตโนมัติ)
            </p>
          </div>
        </div>

        <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-brass-500/35">
          {progress.timelineEntries.map((item) => {
            const rel = RELIABILITY_STYLES[item.reliability];
            return (
              <div
                key={item.id}
                className="relative rounded-xl bg-charcoal-900/80 border border-charcoal-700/80 p-4 hover:border-brass-500/45 transition-colors"
              >
                <span
                  className={`absolute -left-[22px] top-5 w-3.5 h-3.5 rounded-full border-2 border-charcoal-950 ${
                    item.reliability === 'contradicted'
                      ? 'bg-rose-500'
                      : item.reliability === 'verified'
                        ? 'bg-emerald-400'
                        : 'bg-amber-400'
                  }`}
                />

                <div className="flex flex-wrap items-start justify-between gap-2 mb-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-base font-bold text-brass-300">
                      {item.time} น.
                    </span>
                    <span className="text-xs text-parchment-400">{item.date}</span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border ${rel.cls}`}
                    >
                      {rel.icon}
                      {rel.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      value={item.reliability}
                      onChange={(e) =>
                        updateTimelineEntry(item.id, {
                          reliability: e.target.value as TimelineEntry['reliability'],
                        })
                      }
                      className="bg-charcoal-950 border border-charcoal-700 rounded px-2 py-0.5 text-[11px] text-parchment-300"
                    >
                      <option value="verified">ยืนยันแล้ว</option>
                      <option value="unverified">รอตรวจสอบ</option>
                      <option value="contradicted">ขัดแย้ง!</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeTimelineEntry(item.id)}
                      className="p-1 text-parchment-400 hover:text-rose-400"
                      title="ลบเหตุการณ์นี้"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h4 className="font-semibold text-base text-parchment-50">{item.title}</h4>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-parchment-300/80 mt-1">
                  {item.location && <span>สถานที่: {item.location}</span>}
                  {item.characters && <span>บุคคล: {item.characters}</span>}
                  {item.source && <span className="font-mono text-brass-400">ที่มา: {item.source}</span>}
                </div>
                {item.notes && (
                  <p className="text-xs text-parchment-200/90 mt-2 pt-2 border-t border-charcoal-800 leading-relaxed">
                    {item.notes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
