import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  Columns2,
  EyeOff,
  FileText,
  Fingerprint,
  Lock,
  Microscope,
  Pin,
  Printer,
  Radio,
  Search,
  Sparkles,
  UserCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CaseDefinition, CaseProgressState, EvidenceCategory, EvidenceItem } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';
import { ArchivalDocumentRenderer } from '../../components/ArchivalDocumentRenderer';
import { ForensicManualModal } from '../../components/ForensicManualModal';
import { PrintableDossierModal } from '../../components/PrintableDossierModal';

interface Props {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

const CATEGORY_META: Record<
  EvidenceCategory | 'all',
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  all: { label: 'ทั้งหมด', badgeClass: 'bg-charcoal-800 text-parchment-200', icon: <Search className="w-3.5 h-3.5" /> },
  physical: {
    label: 'วัตถุพยาน',
    badgeClass: 'bg-brass-700/30 text-brass-300 border-brass-500/40',
    icon: <Fingerprint className="w-3.5 h-3.5" />,
  },
  documentary: {
    label: 'เอกสาร',
    badgeClass: 'bg-parchment-300/20 text-parchment-200 border-parchment-400/40',
    icon: <FileText className="w-3.5 h-3.5" />,
  },
  digital: {
    label: 'ดิจิทัล / เสียง',
    badgeClass: 'bg-navy-700/50 text-sky-200 border-sky-400/30',
    icon: <Radio className="w-3.5 h-3.5" />,
  },
  forensic: {
    label: 'นิติเวช',
    badgeClass: 'bg-sage-800/60 text-emerald-200 border-sage-500/40',
    icon: <Microscope className="w-3.5 h-3.5" />,
  },
  testimonial: {
    label: 'รายงาน / คำให้การ',
    badgeClass: 'bg-burgundy-900/50 text-rose-200 border-burgundy-600/50',
    icon: <UserCheck className="w-3.5 h-3.5" />,
  },
};

export const EvidencePanel: React.FC<Props> = ({ caseDef, progress }) => {
  const {
    activeDetectiveTurn,
    settings,
    setActiveDetectiveTurn,
    selectedEvidenceId,
    compareEvidenceId,
    openEvidenceViewer,
    setCompareEvidenceId,
    pinEvidenceToBoard,
    setActiveTab,
  } = useGameStore();

  const [category, setCategory] = useState<EvidenceCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [zoom, setZoom] = useState(1);
  const [showManual, setShowManual] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [showD1SecretLab, setShowD1SecretLab] = useState(false);

  const discoveredList = useMemo(() => {
    const set = new Set(progress.discoveredEvidenceIds);
    return caseDef.evidence.filter((e) => set.has(e.id));
  }, [caseDef.evidence, progress.discoveredEvidenceIds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return discoveredList.filter((ev) => {
      if (category !== 'all' && ev.category !== category) return false;
      if (!q) return true;
      return (
        ev.code.toLowerCase().includes(q) ||
        ev.title.toLowerCase().includes(q) ||
        ev.englishTitle.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q)
      );
    });
  }, [discoveredList, category, query]);

  const selectedEvidence: EvidenceItem | undefined =
    discoveredList.find((e) => e.id === selectedEvidenceId) ?? filtered[0] ?? discoveredList[0];

  const compareEvidence: EvidenceItem | undefined = compareEvidenceId
    ? discoveredList.find((e) => e.id === compareEvidenceId)
    : undefined;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
      {/* Left Sidebar: Evidence Dossier Catalog */}
      <div className="lg:col-span-4 xl:col-span-4 noir-panel rounded-xl p-4 flex flex-col max-h-[calc(100vh-11rem)]">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-parchment-50">แฟ้มหลักฐานคดี</h2>
            <p className="text-xs text-parchment-300/70">
              ค้นพบแล้ว {discoveredList.length} / {caseDef.evidence.length} ชิ้น
            </p>
          </div>
          <span className="text-xs font-mono px-2 py-1 rounded bg-brass-500/15 text-brass-300 border border-brass-500/30">
            {Math.round((discoveredList.length / caseDef.evidence.length) * 100)}%
          </span>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="w-4 h-4 text-parchment-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหารหัสหรือชื่อหลักฐาน..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100 placeholder:text-parchment-400/50 focus:outline-none focus:border-brass-500"
          />
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {(Object.keys(CATEGORY_META) as (EvidenceCategory | 'all')[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs border transition-colors ${
                category === cat
                  ? 'bg-brass-500 text-charcoal-950 border-brass-400 font-semibold'
                  : 'bg-charcoal-900/80 text-parchment-300 border-charcoal-700 hover:border-brass-500/50'
              }`}
            >
              {CATEGORY_META[cat].icon}
              {CATEGORY_META[cat].label}
            </button>
          ))}
        </div>

        {/* Evidence List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {filtered.map((ev) => {
            const isSelected = selectedEvidence?.id === ev.id;
            const isNew = !progress.examinedEvidenceIds.includes(ev.id);
            const onBoard = progress.boardCards.some((c) => c.refId === ev.id);
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => openEvidenceViewer(ev.id)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  isSelected
                    ? 'bg-brass-500/15 border-brass-400 shadow-sm'
                    : 'bg-charcoal-900/65 border-charcoal-800 hover:border-brass-500/40 hover:bg-charcoal-850'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-mono text-brass-400 font-semibold">
                    {ev.code}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {onBoard && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-cork-700 text-brass-300">
                        อยู่บนกระดาน
                      </span>
                    )}
                    {isNew && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-burgundy-700 text-parchment-50 font-semibold">
                        ใหม่
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-sm font-medium text-parchment-50 line-clamp-1">{ev.title}</div>
                <div className="text-xs text-parchment-300/75 line-clamp-2 mt-1">{ev.summary}</div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-8 text-xs text-parchment-400">
              ไม่พบหลักฐานที่ตรงกับเงื่อนไข — ลองสำรวจแผนที่หรือสอบปากคำเพิ่มเติม
            </div>
          )}
        </div>
      </div>

      {/* Right Pane: Detailed Evidence Viewer + Side-by-Side Comparison */}
      <div className="lg:col-span-8 xl:col-span-8 noir-panel rounded-xl p-5 flex flex-col max-h-[calc(100vh-11rem)] overflow-y-auto">
        {selectedEvidence ? (
          <>
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-brass-500/20">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-brass-500/20 text-brass-300 border border-brass-500/40">
                    {selectedEvidence.code}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded border ${CATEGORY_META[selectedEvidence.category].badgeClass}`}
                  >
                    {CATEGORY_META[selectedEvidence.category].label}
                  </span>
                  <span className="text-xs text-parchment-400">{selectedEvidence.discoveredDate}</span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-parchment-50 mt-1">
                  {selectedEvidence.title}
                </h3>
                <p className="text-xs text-parchment-400 font-mono">
                  {selectedEvidence.englishTitle} • สถานที่พบ: {selectedEvidence.locationLabel}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Zoom controls */}
                <div className="flex items-center rounded-lg border border-charcoal-700 bg-charcoal-950 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                    className="p-2 hover:bg-charcoal-800 text-parchment-300"
                    title="ซูมออก"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="px-2 text-xs font-mono text-brass-300">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
                    className="p-2 hover:bg-charcoal-800 text-parchment-300"
                    title="ซูมเข้า"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>

                {/* Compare Picker */}
                <div className="flex items-center gap-1">
                  <Columns2 className="w-4 h-4 text-brass-400" />
                  <select
                    value={compareEvidenceId ?? ''}
                    onChange={(e) => setCompareEvidenceId(e.target.value || null)}
                    className="bg-charcoal-950 border border-charcoal-700 rounded-lg px-2.5 py-1.5 text-xs text-parchment-100 focus:outline-none focus:border-brass-500"
                  >
                    <option value="">เปรียบเทียบเคียงข้าง...</option>
                    {discoveredList
                      .filter((e) => e.id !== selectedEvidence.id)
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.code} — {e.title}
                        </option>
                      ))}
                  </select>
                  {compareEvidenceId && (
                    <button
                      type="button"
                      onClick={() => setCompareEvidenceId(null)}
                      className="p-1.5 rounded bg-charcoal-800 hover:bg-burgundy-800 text-parchment-200"
                      title="ปิดโหมดเปรียบเทียบ"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowManual(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-850 hover:bg-charcoal-800 text-brass-300 text-xs font-semibold border border-brass-500/40 transition-colors"
                  title="เปิดคู่มือนิติเวชของสารวัตรเกรย์ (สูตร Algor Mortis)"
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  คู่มือนิติเวช
                </button>

                <button
                  type="button"
                  onClick={() => setShowPrint(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-850 hover:bg-charcoal-800 text-parchment-200 text-xs font-semibold border border-charcoal-700 transition-colors"
                  title="พิมพ์ชุดเอกสารคดีเป็นกระดาษหรือ PDF"
                >
                  <Printer className="w-3.5 h-3.5" />
                  พิมพ์แฟ้ม (PDF)
                </button>

                <button
                  type="button"
                  onClick={() => pinEvidenceToBoard(selectedEvidence.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-semibold transition-colors"
                >
                  <Pin className="w-3.5 h-3.5" />
                  ปักหมุดลงกระดาน
                </button>

                {selectedEvidence.unlocksPuzzleId && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('puzzles')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-burgundy-700 hover:bg-burgundy-600 text-parchment-50 text-xs font-semibold transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    ไปไขรหัสปริศนา
                  </button>
                )}
              </div>
            </div>

            {/* Asymmetric Co-op Gate: Field Investigator (D1) owns Evidence Inspection */}
            {settings.investigationMode === 'asymmetric' && activeDetectiveTurn !== 'D1' ? (
              <div className="rounded-xl bg-charcoal-950/90 border border-brass-500/40 p-6 text-center space-y-3 mb-5">
                <Lock className="w-7 h-7 text-brass-400 mx-auto" />
                <div className="font-serif text-xl text-parchment-50">
                  แฟ้มหลักฐานภาคสนามเฉพาะบทบาท {settings.detectiveOneName} (Field Investigator)
                </div>
                <p className="text-xs text-parchment-300 max-w-md mx-auto">
                  ในโหมดแบ่งบทบาท <strong>{settings.detectiveOneName}</strong> เป็นผู้ตรวจหลักฐานภาคสนามและเล่าข้อมูลให้{' '}
                  <strong>{settings.detectiveTwoName}</strong> ไปค้นเทียบในหอจดหมายเหตุ!
                </p>
                <button
                  type="button"
                  onClick={() => setActiveDetectiveTurn('D1')}
                  className="px-4 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
                >
                  ส่งเครื่องให้ {settings.detectiveOneName} ตรวจหลักฐาน
                </button>
              </div>
            ) : (
              <div className={compareEvidence ? 'grid grid-cols-1 xl:grid-cols-2 gap-4 mb-5' : 'mb-5'}>
                <div>
                  {compareEvidence && (
                    <div className="text-xs font-mono text-brass-300 mb-2">
                      เอกสารซ้าย: {selectedEvidence.code} — {selectedEvidence.title}
                    </div>
                  )}
                  <ArchivalDocumentRenderer evidence={selectedEvidence} zoom={compareEvidence ? 1 : zoom} />
                </div>
                {compareEvidence && (
                  <div>
                    <div className="text-xs font-mono text-emerald-300 mb-2">
                      เอกสารขวา (เทียบเคียง): {compareEvidence.code} — {compareEvidence.title}
                    </div>
                    <ArchivalDocumentRenderer evidence={compareEvidence} zoom={1} />
                  </div>
                )}
              </div>
            )}

            {/* D1 Eyes-Only Field Summary in Asymmetric Co-op Mode */}
            {settings.investigationMode === 'asymmetric' &&
              activeDetectiveTurn === 'D1' &&
              selectedEvidence.confirmedFacts.length > 0 && (
                <div className="rounded-xl bg-brass-500/10 border border-brass-500/40 p-3.5 mb-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-brass-300 font-semibold flex items-center gap-1.5">
                      <EyeOff className="w-3.5 h-3.5" />
                      บันทึกภาคสนามเฉพาะ {settings.detectiveOneName} (อ่านแล้วแจ้งรายละเอียดให้ฝ่ายหอจดหมายเหตุ!)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowD1SecretLab((v) => !v)}
                      className="px-2.5 py-1 rounded bg-brass-500 text-charcoal-950 text-[11px] font-bold"
                    >
                      {showD1SecretLab ? 'ซ่อนบันทึก' : 'เปิดอ่านเฉพาะ D1'}
                    </button>
                  </div>
                  {showD1SecretLab && (
                    <ul className="list-disc pl-4 space-y-1 text-xs text-parchment-200 pt-1 border-t border-brass-500/25">
                      {selectedEvidence.confirmedFacts.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

            {/* Analyst Breakdown: Respects Difficulty Mode (Rookie shows guided leads; Detective/Inspector show raw observations only) */}
            {settings.difficultyMode === 'rookie' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-brass-500/20">
                <div className="rounded-lg bg-sage-800/20 border border-sage-600/35 p-4">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-300 mb-2">
                    ข้อเท็จจริงที่ยืนยันได้ (Verified Observations)
                  </h4>
                  <ul className="space-y-1.5 text-sm text-parchment-200 list-disc pl-4">
                    {selectedEvidence.confirmedFacts.map((fact, i) => (
                      <li key={i}>{fact}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg bg-burgundy-900/20 border border-burgundy-700/40 p-4">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-amber-300 mb-2">
                    ประเด็นที่ต้องสืบค้นต่อ (Open Leads — โหมด Rookie)
                  </h4>
                  <ul className="space-y-1.5 text-sm text-parchment-200 list-disc pl-4">
                    {selectedEvidence.uncertainLeads.map((lead, i) => (
                      <li key={i}>{lead}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="pt-3 border-t border-brass-500/20 flex flex-wrap items-center justify-between gap-3 text-xs text-parchment-400">
                <span>
                  โหมด <strong className="text-brass-300 uppercase">{settings.difficultyMode}</strong>:
                  แสดงเฉพาะข้อมูลดิบจากเอกสาร (ไม่เฉลยข้อสรุปและไม่ตั้งคำถาม Open Leads แทนผู้เล่น)
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('puzzles')}
                  className="text-brass-300 hover:underline font-mono"
                >
                  ต้องการคำใบ้? เปิดระบบคำใบ้ 3 ระดับ →
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-parchment-400">
            เลือกหลักฐานจากรายการด้านซ้ายเพื่อตรวจสอบรายละเอียด
          </div>
        )}
      </div>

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
