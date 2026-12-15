import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  HardDrive,
  Monitor,
  Save,
  Trash2,
  Upload,
  Users,
  Volume2,
} from 'lucide-react';
import { useGameStore } from '../../stores/useGameStore';
import { audioEngine } from '../../services/audioEngine';

export const SettingsScreen: React.FC = () => {
  const {
    settings,
    manualSlots,
    activeCaseId,
    lastSavedAt,
    setScreen,
    updateSettings,
    saveToManualSlot,
    loadFromManualSlot,
    exportSaveJson,
    importSaveJson,
    wipeAllLocalSaves,
  } = useGameStore();

  const [slotLabel, setSlotLabel] = useState('จุดเซฟก่อนสรุปคดี');
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);

  const handleDownloadJson = () => {
    const json = exportSaveJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `the-detective-files-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importSaveJson(String(reader.result ?? ''));
      if (!result.ok) {
        setImportError(result.error ?? 'ไฟล์ไม่ถูกต้อง');
      } else {
        setImportError(null);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-charcoal-950 text-parchment-100 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setScreen(activeCaseId ? 'workspace' : 'main-menu')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-charcoal-900 hover:bg-charcoal-800 border border-charcoal-700 text-xs text-parchment-200"
          >
            <ArrowLeft className="w-4 h-4" />
            {activeCaseId ? 'กลับสู่ห้องสืบสวน' : 'กลับเมนูหลัก'}
          </button>
          <span className="font-mono text-xs text-brass-400">SETTINGS & LOCAL PERSISTENCE</span>
        </div>

        <h1 className="font-serif text-3xl font-bold text-parchment-50">
          การตั้งค่าระบบและไฟล์บันทึกในเครื่อง
        </h1>

        {/* Audio Settings */}
        <section className="noir-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-brass-300 flex items-center gap-2">
              <Volume2 className="w-5 h-5" /> ระบบเสียงและบรรยากาศ (Web Audio Noir Engine)
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playSfx('discovery');
                }}
                className="px-3 py-1.5 rounded-lg bg-charcoal-850 hover:bg-charcoal-800 border border-brass-500/35 text-xs text-brass-300"
              >
                ทดสอบเสียงเอฟเฟกต์
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ muted: !settings.muted })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  settings.muted
                    ? 'bg-burgundy-700 text-parchment-50'
                    : 'bg-sage-800 text-emerald-100'
                }`}
              >
                {settings.muted ? 'ปิดเสียงทั้งหมดอยู่' : 'เปิดเสียงปกติ'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {(
              [
                { key: 'masterVolume', label: 'ระดับเสียงหลัก (Master Volume)' },
                { key: 'musicVolume', label: 'ดนตรีประกอบ (Noir Piano & Strings)' },
                { key: 'sfxVolume', label: 'เสียงเอฟเฟกต์ (เอกสาร, หมุด, ตู้เซฟ)' },
                { key: 'ambienceVolume', label: 'บรรยากาศฝนตกและนาฬิกา' },
              ] as const
            ).map((item) => (
              <div key={item.key} className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-parchment-200">{item.label}</span>
                  <span className="font-mono text-brass-300">
                    {Math.round(settings[item.key] * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings[item.key]}
                  onChange={(e) => {
                    audioEngine.unlock();
                    updateSettings({ [item.key]: Number(e.target.value) });
                  }}
                  className="w-full accent-brass-500"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Gameplay Difficulty & Asymmetric 2-Player Co-op Rules */}
        <section className="noir-panel rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-serif text-xl text-brass-300">
              ระดับความยากและกติกาการสืบสวน (Difficulty &amp; Co-op Rules)
            </h2>
            <p className="text-xs text-parchment-400 mt-0.5">
              เลือกระดับความเข้มข้นของข้อมูลดิบ เวลาสืบสวน และระบบแบ่งบทบาท 2 นักสืบ
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(
              [
                {
                  id: 'rookie',
                  title: 'Rookie (นักสืบฝึกหัด)',
                  desc: 'แสดงคำถาม Open Leads, บทสรุปหลักฐาน, บันทึกตั้งต้น และไม่ลงโทษเมื่อยื่นหลักฐานผิด',
                },
                {
                  id: 'detective',
                  title: 'Detective (นักสืบภาคสนาม • แนะนำ)',
                  desc: 'ข้อมูลดิบล้วน! ซ่อน Open Leads, สมุดบันทึกเริ่มว่าง และพยานจะเรียกทนายหากยื่นหลักฐานผิดครบ 3 ครั้ง',
                },
                {
                  id: 'inspector',
                  title: 'Inspector (สารวัตรสืบสวน • สมจริง)',
                  desc: 'เหมือน Detective + เพิ่มชั่วโมงสืบสวน 24 ชม. (3 วัน × 8 ชม.) และเหตุการณ์กดดันในวันที่ 2–3',
                },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => updateSettings({ difficultyMode: mode.id })}
                className={`text-left p-4 rounded-xl border transition-all space-y-1.5 ${
                  settings.difficultyMode === mode.id
                    ? 'bg-brass-500/15 border-brass-400 ring-1 ring-brass-400/50'
                    : 'bg-charcoal-950/75 border-charcoal-800 hover:border-brass-500/45'
                }`}
              >
                <div className="font-semibold text-sm text-parchment-50">{mode.title}</div>
                <p className="text-xs text-parchment-300/85 leading-relaxed">{mode.desc}</p>
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-charcoal-950/85 border border-brass-500/30 space-y-3">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-brass-300">
                โหมดความร่วมมือและหอจดหมายเหตุ (Investigation & Archive Mode)
              </div>
              <p className="text-xs text-parchment-300/85 leading-relaxed">
                เลือกรูปแบบการสืบสวน 2 คนร่วมกับคลังเอกสารอ้างอิง <strong>Ashford Almanac &amp; Dossiers</strong>
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(
                [
                  {
                    id: 'full-coop',
                    title: 'Full Co-op (หน้าจอเดียวร่วมกัน)',
                    desc: 'ทั้งคู่เข้าถึงได้ครบทุกแท็บ ทั้งภาคสนาม หอจดหมายเหตุ และห้องไขปริศนาโดยไม่ล็อกบทบาท',
                  },
                  {
                    id: 'asymmetric',
                    title: 'Asymmetric (แบ่งบทบาท Hot-Seat)',
                    desc: `${settings.detectiveOneName} = สายภาคสนาม (แผนที่, สอบปากคำ, หลักฐาน) • ${settings.detectiveTwoName} = นักวิเคราะห์หอจดหมายเหตุ (Archive, ห้องปริศนา) สลับตาผ่านม่านความเป็นส่วนตัว`,
                  },
                  {
                    id: 'physical',
                    title: 'Physical / 2nd Device (กระดาษหรือแท็บเล็ต)',
                    desc: 'เปิดหอจดหมายเหตุบนอุปกรณ์ที่สอง (#/archive) หรือพิมพ์ PDF วางบนโต๊ะ ส่วนแท็บ Archive ในเกมจะเป็นศูนย์พิมพ์และรหัสผ่าน',
                  },
                ] as const
              ).map((inv) => (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => updateSettings({ investigationMode: inv.id })}
                  className={`text-left p-3.5 rounded-xl border transition-all space-y-1 ${
                    settings.investigationMode === inv.id
                      ? 'bg-burgundy-800/45 border-brass-400 ring-1 ring-brass-400/50'
                      : 'bg-charcoal-900/75 border-charcoal-800 hover:border-brass-500/45'
                  }`}
                >
                  <div className="font-semibold text-xs text-parchment-50">{inv.title}</div>
                  <p className="text-[11px] text-parchment-300/85 leading-relaxed">{inv.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-start justify-between gap-4 p-4 rounded-xl bg-charcoal-950/85 border border-charcoal-800 cursor-pointer">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-parchment-100">
                โหมดเล่นอิสระ (เปิดแฟ้มคดีทั้ง 12 คดีโดยไม่ต้องเล่นตามลำดับ)
              </div>
              <p className="text-xs text-parchment-300/85 leading-relaxed">
                ปกติแฟ้มคดีจะเปิดทีละคดีเมื่อปิดคดีก่อนหน้าสำเร็จ เพราะแต่ละคดีต่อเนื่องจากคดีก่อน
                เปิดตัวเลือกนี้หากต้องการเลือกเล่นคดีใดก็ได้ (อาจเจอเนื้อหาที่เปิดเผยเรื่องราวของคดีก่อนหน้า)
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.campaignFreePlay}
              onChange={(e) => updateSettings({ campaignFreePlay: e.target.checked })}
              className="accent-brass-500 w-5 h-5 mt-1 shrink-0"
            />
          </label>
        </section>

        {/* 2-Player Co-op Identities & Accessibility */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="noir-panel rounded-xl p-5 space-y-3.5">
            <h2 className="font-serif text-xl text-brass-300 flex items-center gap-2">
              <Users className="w-5 h-5" /> ชื่อคู่หูนักสืบ (Local 2-Player)
            </h2>
            <div>
              <label className="block text-xs text-parchment-300 mb-1">นักสืบคนที่ 1 (ป้าย D1)</label>
              <input
                type="text"
                value={settings.detectiveOneName}
                onChange={(e) => updateSettings({ detectiveOneName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100"
              />
            </div>
            <div>
              <label className="block text-xs text-parchment-300 mb-1">นักสืบคนที่ 2 (ป้าย D2)</label>
              <input
                type="text"
                value={settings.detectiveTwoName}
                onChange={(e) => updateSettings({ detectiveTwoName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100"
              />
            </div>
          </div>

          <div className="noir-panel rounded-xl p-5 space-y-3.5">
            <h2 className="font-serif text-xl text-brass-300 flex items-center gap-2">
              <Monitor className="w-5 h-5" /> การแสดงผลและการเข้าถึง
            </h2>
            <div>
              <label className="block text-xs text-parchment-300 mb-1.5">ขนาดตัวอักษรเอกสาร</label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'normal', label: 'ปกติ' },
                    { id: 'large', label: 'ใหญ่' },
                    { id: 'xlarge', label: 'ใหญ่มาก' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => updateSettings({ textScale: s.id })}
                    className={`py-2 rounded-lg text-xs border ${
                      settings.textScale === s.id
                        ? 'bg-brass-500 text-charcoal-950 border-brass-400 font-semibold'
                        : 'bg-charcoal-950 text-parchment-300 border-charcoal-700'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between p-3 rounded-lg bg-charcoal-950 border border-charcoal-800 cursor-pointer">
              <span className="text-xs text-parchment-200">ลดแอนิเมชัน (Reduced Motion)</span>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
                className="accent-brass-500 w-4 h-4"
              />
            </label>
          </div>
        </section>

        {/* Local Save Slots + JSON Export/Import */}
        <section className="noir-panel rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl text-brass-300 flex items-center gap-2">
                <HardDrive className="w-5 h-5" /> ระบบบันทึกในเครื่อง (IndexedDB + JSON Backup)
              </h2>
              <p className="text-xs text-parchment-400 mt-0.5">
                Auto-Save ทำงานอัตโนมัติทุกการกระทำ{' '}
                {lastSavedAt ? `• บันทึกล่าสุด: ${new Date(lastSavedAt).toLocaleString('th-TH')}` : ''}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-semibold"
              >
                <Download className="w-4 h-4" />
                ส่งออกไฟล์บันทึก (.json)
              </button>

              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-charcoal-850 hover:bg-charcoal-800 text-parchment-100 border border-brass-500/35 text-xs font-medium cursor-pointer">
                <Upload className="w-4 h-4 text-brass-400" />
                นำเข้าไฟล์บันทึก (.json)
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileImport}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {importError && (
            <div className="p-3 rounded-lg bg-burgundy-900/40 border border-burgundy-500 text-xs text-rose-200">
              นำเข้าไม่สำเร็จ: {importError}
            </div>
          )}

          {/* Manual Save Slot Creator */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-charcoal-800">
            <input
              type="text"
              value={slotLabel}
              onChange={(e) => setSlotLabel(e.target.value)}
              placeholder="ตั้งชื่อจุดบันทึกด้วยตนเอง..."
              className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-xs text-parchment-100"
            />
            <button
              type="button"
              onClick={() =>
                saveToManualSlot(`slot-${Date.now()}`, slotLabel.trim() || 'จุดบันทึกด้วยตนเอง')
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sage-800 hover:bg-sage-700 text-emerald-100 border border-emerald-500/40 text-xs font-semibold"
            >
              <Save className="w-4 h-4" />
              สร้างจุดบันทึก Manual Save
            </button>
          </div>

          {manualSlots.length > 0 && (
            <div className="space-y-2">
              {manualSlots.map((slot) => (
                <div
                  key={slot.slotId}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-charcoal-950/75 border border-charcoal-800 text-xs"
                >
                  <div>
                    <div className="font-semibold text-parchment-100">{slot.label}</div>
                    <div className="font-mono text-[11px] text-parchment-400">
                      บันทึกเมื่อ {new Date(slot.savedAt).toLocaleString('th-TH')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadFromManualSlot(slot.slotId)}
                    className="px-3 py-1.5 rounded-lg bg-brass-500/20 hover:bg-brass-500 text-brass-300 hover:text-charcoal-950 border border-brass-500/40 font-semibold"
                  >
                    โหลดจุดบันทึกนี้
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Danger Zone */}
          <div className="pt-4 border-t border-charcoal-800 flex items-center justify-between">
            <span className="text-xs text-parchment-400">
              ล้างข้อมูลความคืบหน้าและรีเซ็ตการตั้งค่าทั้งหมดในเครื่องนี้
            </span>
            {!confirmWipe ? (
              <button
                type="button"
                onClick={() => setConfirmWipe(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-burgundy-900/50 hover:bg-burgundy-800 text-rose-200 border border-burgundy-700 text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" /> ล้างข้อมูลทั้งหมด
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmWipe(false)}
                  className="px-3 py-1.5 rounded bg-charcoal-800 text-xs"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmWipe(false);
                    wipeAllLocalSaves();
                  }}
                  className="px-3 py-1.5 rounded bg-red-700 text-white text-xs font-semibold"
                >
                  ยืนยันลบถาวร
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
