import React, { useState } from 'react';
import { BookMarked, Calculator, Thermometer, X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

/**
 * Inspector Arthur Gray's 1994 Field Forensic Reference Manual.
 * Gives raw formulas (Algor Mortis cooling rate, gastric emptying, rigor mortis)
 * plus a manual scratchpad calculator so the player calculates Time of Death themselves!
 */
export const ForensicManualModal: React.FC<Props> = ({ open, onClose }) => {
  const [measuredTemp, setMeasuredTemp] = useState('34.1');
  const [coolingRate, setCoolingRate] = useState('1.0');
  const [plateauHours, setPlateauHours] = useState('0.5');

  if (!open) return null;

  const tVal = parseFloat(measuredTemp);
  const rVal = parseFloat(coolingRate);
  const pVal = parseFloat(plateauHours);
  const validCalc = !Number.isNaN(tVal) && !Number.isNaN(rVal) && rVal > 0 && !Number.isNaN(pVal);
  const drop = validCalc ? Math.max(0, 37.0 - tVal) : 0;
  const elapsedHours = validCalc ? drop / rVal + pVal : 0;
  const hrs = Math.floor(elapsedHours);
  const mins = Math.round((elapsedHours - hrs) * 60);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="archival-paper rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5 relative border-2 border-brass-600/70">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-charcoal-900/10 hover:bg-charcoal-900/20 text-charcoal-950"
          title="ปิดคู่มือ"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="border-b-2 border-charcoal-900/20 pb-3 pr-10">
          <div className="text-[11px] font-mono uppercase tracking-widest text-burgundy-800 flex items-center gap-1.5">
            <BookMarked className="w-3.5 h-3.5" />
            ASHFORD CID • STANDARD FIELD REFERENCE (1994 EDITION)
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-950 mt-0.5">
            คู่มือนิติเวชของสารวัตรเกรย์ (Inspector Gray&apos;s Forensic Manual)
          </h2>
          <p className="text-xs text-charcoal-800/80 mt-1">
            สูตรมาตรฐานสำหรับประเมินช่วงเวลาเสียชีวิตด้วยตนเองจากข้อมูลดิบในรายงานชันสูตร
          </p>
        </div>

        {/* 1. Algor Mortis */}
        <section className="space-y-2">
          <h3 className="font-serif text-lg font-bold text-charcoal-950 flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-burgundy-700" />
            1. การเย็นลงของศพ (Algor Mortis — สูตรประเมินในห้อง 18–21°C)
          </h3>
          <div className="p-3.5 rounded-lg bg-charcoal-950/5 border border-charcoal-900/15 text-xs sm:text-sm space-y-1.5 leading-relaxed">
            <p>
              • <strong>อุณหภูมิแกนกลางปกติของมนุษย์:</strong> 37.0°C
            </p>
            <p>
              • <strong>ระยะคงที่เริ่มต้น (Temperature Plateau):</strong> ~0.5 ชั่วโมงแรกหลังเสียชีวิต
              อุณหภูมิยังไม่ลดลงชัดเจน
            </p>
            <p>
              • <strong>อัตราการเย็นตัว (Cooling Rate):</strong> ในห้องอุณหภูมิ ~19°C ร่างกายจะเย็นลงเฉลี่ย{' '}
              <span className="font-mono font-bold text-burgundy-800">0.8°C – 1.1°C ต่อชั่วโมง</span>{' '}
              (ค่ากลางมาตรฐานสำหรับการคำนวณภาคสนามคือ 1.0°C/ชม.)
            </p>
            <p className="font-mono text-xs bg-charcoal-900 text-parchment-100 p-2.5 rounded mt-2">
              ชั่วโมงที่เสียชีวิตมาแล้ว ≈ ((37.0 − อุณหภูมิที่วัดได้) ÷ อัตราเย็นตัว) + 0.5 ชม.
            </p>
          </div>
        </section>

        {/* 2. Gastric Emptying & Rigor */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-charcoal-950/5 border border-charcoal-900/15 space-y-1">
            <div className="font-bold text-charcoal-950">2. การย่อยอาหารในกระเพาะ (Gastric Emptying)</div>
            <p className="text-charcoal-800 leading-relaxed">
              • มื้ออาหารหนัก (เนื้อสัตว์/มันฝรั่ง) ใช้เวลาย่อยจนว่าง 4–6 ชั่วโมง
              <br />
              • เหลือ 60–70% ในกระเพาะ → ผ่านการย่อยมาราว <strong>1.5–2.5 ชั่วโมง</strong>หลังเริ่มมื้อ
              <br />• กระบวนการย่อยจะหยุดลงทันทีเมื่อเสียชีวิต
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-charcoal-950/5 border border-charcoal-900/15 space-y-1">
            <div className="font-bold text-charcoal-950">3. อาการแข็งตัวของศพ (Rigor Mortis)</div>
            <p className="text-charcoal-800 leading-relaxed">
              • 0–2 ชม.: ร่างกายยังอ่อนตัวปกติ
              <br />
              • 2–4 ชม.: เริ่มตึงบริเวณขากรรไกรและต้นคอ
              <br />• 6–12 ชม.: แข็งตัวเต็มที่ทั่วร่าง
            </p>
          </div>
        </section>

        {/* Interactive Scratchpad Calculator */}
        <section className="rounded-xl bg-charcoal-950 text-parchment-100 p-4 space-y-3 border border-brass-500/40">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs uppercase tracking-wider text-brass-300 flex items-center gap-1.5">
              <Calculator className="w-4 h-4" /> กระดาษทดคำนวณ Algor Mortis (ทดลองกรอกค่าเอง)
            </h3>
            <span className="text-[11px] text-parchment-400">นำเวลาที่วัดศพมาลบออกเอง</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className="block text-parchment-300 mb-1">อุณหภูมิที่วัดได้ (°C)</label>
              <input
                type="number"
                step="0.1"
                value={measuredTemp}
                onChange={(e) => setMeasuredTemp(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-charcoal-900 border border-charcoal-700 font-mono text-parchment-50"
              />
            </div>
            <div>
              <label className="block text-parchment-300 mb-1">อัตราเย็นตัว (°C/ชม.)</label>
              <input
                type="number"
                step="0.1"
                value={coolingRate}
                onChange={(e) => setCoolingRate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-charcoal-900 border border-charcoal-700 font-mono text-parchment-50"
              />
            </div>
            <div>
              <label className="block text-parchment-300 mb-1">ระยะคงที่แรก (ชม.)</label>
              <input
                type="number"
                step="0.1"
                value={plateauHours}
                onChange={(e) => setPlateauHours(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-charcoal-900 border border-charcoal-700 font-mono text-parchment-50"
              />
            </div>
          </div>
          {validCalc && (
            <div className="rounded-lg bg-charcoal-900/90 border border-brass-500/30 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-parchment-300">
                อุณหภูมิลดลง: <strong className="text-brass-300">{drop.toFixed(1)}°C</strong>
              </span>
              <span className="text-emerald-300 font-bold">
                ประมาณเวลาที่ล่วงเลย ≈ {hrs} ชม. {mins} นาที (ก่อนเวลาวัดศพ)
              </span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
