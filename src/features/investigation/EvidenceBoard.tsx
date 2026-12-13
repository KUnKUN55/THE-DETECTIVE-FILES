import React, { useRef, useState } from 'react';
import {
  BrainCircuit,
  CheckCircle2,
  Eye,
  GitBranch,
  LayoutGrid,
  Link2,
  Plus,
  StickyNote,
  Trash2,
  Unlink,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BoardCardItem,
  BoardConnectionType,
  CaseDefinition,
  CaseProgressState,
} from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';

interface Props {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

const CONNECTION_STYLES: Record<
  BoardConnectionType,
  { stroke: string; label: string; badge: string }
> = {
  contradicts: {
    stroke: '#dc2626',
    label: 'ขัดแย้งกัน',
    badge: 'bg-red-950/90 text-red-200 border-red-500/60',
  },
  supports: {
    stroke: '#10b981',
    label: 'สนับสนุน / ยืนยัน',
    badge: 'bg-emerald-950/90 text-emerald-200 border-emerald-500/60',
  },
  timeline: {
    stroke: '#eab308',
    label: 'เชื่อมเวลา',
    badge: 'bg-amber-950/90 text-amber-200 border-amber-500/60',
  },
  motive: {
    stroke: '#c084fc',
    label: 'แรงจูงใจ',
    badge: 'bg-purple-950/90 text-purple-200 border-purple-500/60',
  },
  alibi: {
    stroke: '#38bdf8',
    label: 'พยานที่อยู่ (Alibi)',
    badge: 'bg-sky-950/90 text-sky-200 border-sky-500/60',
  },
};

const CARD_COLORS: Record<BoardCardItem['color'], string> = {
  paper: 'bg-[#f3ebd9] text-charcoal-950 border-parchment-400',
  amber: 'bg-[#f5e1a4] text-charcoal-950 border-brass-600',
  burgundy: 'bg-[#2e1418] text-parchment-100 border-burgundy-500',
  navy: 'bg-[#162334] text-parchment-100 border-sky-500/45',
  sage: 'bg-[#1a2b24] text-parchment-100 border-emerald-500/45',
};

const CARD_WIDTH = 250;
const CARD_HEIGHT = 136;

export const EvidenceBoard: React.FC<Props> = ({ caseDef, progress }) => {
  const {
    activeDetectiveTurn,
    settings,
    moveBoardCard,
    addBoardCard,
    removeBoardCard,
    addBoardConnection,
    removeBoardConnection,
    combineEvidenceDeduction,
    pinEvidenceToBoard,
    pinCharacterToBoard,
    autoLayoutBoard,
    openEvidenceViewer,
    setActiveTab,
  } = useGameStore();

  const [zoom, setZoom] = useState(0.95);
  const [connectMode, setConnectMode] = useState(false);
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);
  const [connType, setConnType] = useState<BoardConnectionType>('contradicts');
  const [connLabel, setConnLabel] = useState('');
  const [showPinDrawer, setShowPinDrawer] = useState(false);
  const [showDeductionDrawer, setShowDeductionDrawer] = useState(false);
  const [deductA, setDeductA] = useState('');
  const [deductB, setDeductB] = useState('');
  const [deductFeedback, setDeductFeedback] = useState<string | null>(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteColor, setNoteColor] = useState<BoardCardItem['color']>('amber');
  const [filterGroup, setFilterGroup] = useState<string>('ALL');

  const boardRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    cardId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const visibleCards =
    filterGroup === 'ALL'
      ? progress.boardCards
      : progress.boardCards.filter((c) => c.ownerTag === filterGroup || c.kind === filterGroup);

  const visibleCardMap = new Map(visibleCards.map((c) => [c.id, c]));

  const handleCardPointerDown = (e: React.PointerEvent, card: BoardCardItem) => {
    if ((e.target as HTMLElement).closest('button')) return;

    if (connectMode) {
      e.stopPropagation();
      if (!connectSourceId) {
        setConnectSourceId(card.id);
      } else if (connectSourceId === card.id) {
        setConnectSourceId(null);
      } else {
        const label = connLabel.trim() || CONNECTION_STYLES[connType].label;
        addBoardConnection(connectSourceId, card.id, connType, label);
        setConnectSourceId(null);
        setConnLabel('');
      }
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      cardId: card.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: card.x,
      origY: card.y,
    };
  };

  const handleCardPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const dx = (e.clientX - dragRef.current.startX) / zoom;
    const dy = (e.clientY - dragRef.current.startY) / zoom;
    moveBoardCard(
      dragRef.current.cardId,
      dragRef.current.origX + dx,
      dragRef.current.origY + dy
    );
  };

  const handleCardPointerUp = () => {
    dragRef.current = null;
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    addBoardCard({
      kind: 'note',
      title: noteTitle.trim(),
      noteBody: noteBody.trim(),
      color: noteColor,
      x: 160 + (progress.boardCards.length % 4) * 260,
      y: 120 + Math.floor(progress.boardCards.length / 4) * 170,
      ownerTag: activeDetectiveTurn,
      groupTag: 'โน้ตคู่หู',
    });
    setNoteTitle('');
    setNoteBody('');
    setShowNoteModal(false);
  };

  const discoveredEvidence = caseDef.evidence.filter((e) =>
    progress.discoveredEvidenceIds.includes(e.id)
  );

  return (
    <div className="flex flex-col h-[calc(100vh-11rem)] noir-panel rounded-xl overflow-hidden">
      {/* Top Corkboard Control Bar */}
      <div className="px-4 py-3 bg-charcoal-950/90 border-b border-brass-500/25 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPinDrawer((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            ปักหมุดหลักฐาน / บุคคล
          </button>

          <button
            type="button"
            onClick={() => setShowNoteModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-800 hover:bg-charcoal-700 text-parchment-100 border border-brass-500/30 text-xs font-medium"
          >
            <StickyNote className="w-3.5 h-3.5 text-amber-400" />
            ติดโพสต์อิท ({activeDetectiveTurn === 'D1' ? settings.detectiveOneName : settings.detectiveTwoName})
          </button>

          <button
            type="button"
            onClick={() => {
              setConnectMode((m) => !m);
              setConnectSourceId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              connectMode
                ? 'bg-burgundy-700 text-parchment-50 border-burgundy-400 shadow-sm'
                : 'bg-charcoal-800 text-parchment-200 border-charcoal-700 hover:border-burgundy-500'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            {connectMode ? 'โหมดโยงเส้นด้าย (กำลังเปิด)' : 'โยงเส้นด้ายเชื่อมโยง'}
          </button>

          {caseDef.deductions && caseDef.deductions.length > 0 && (
            <button
              type="button"
              onClick={() => setShowDeductionDrawer((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                showDeductionDrawer
                  ? 'bg-emerald-700 text-parchment-50 border-emerald-400'
                  : 'bg-charcoal-800 text-emerald-200 border-emerald-600/50 hover:border-emerald-400'
              }`}
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              พื้นที่อนุมาน ({(progress.unlockedDeductionIds ?? []).length}/{caseDef.deductions.length})
            </button>
          )}

          {connectMode && (
            <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-lg bg-charcoal-900 border border-burgundy-600/50">
              <select
                value={connType}
                onChange={(e) => setConnType(e.target.value as BoardConnectionType)}
                className="bg-charcoal-950 border border-charcoal-700 rounded px-2 py-1 text-xs text-parchment-100"
              >
                {(Object.keys(CONNECTION_STYLES) as BoardConnectionType[]).map((t) => (
                  <option key={t} value={t}>
                    {CONNECTION_STYLES[t].label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={connLabel}
                onChange={(e) => setConnLabel(e.target.value)}
                placeholder="ป้ายกำกับเส้นด้าย (ไม่บังคับ)"
                className="bg-charcoal-950 border border-charcoal-700 rounded px-2 py-1 text-xs text-parchment-100 w-44"
              />
              <span className="text-[11px] text-amber-300">
                {connectSourceId ? '→ คลิกการ์ดปลายทาง' : 'คลิกการ์ดต้นทาง'}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
            className="bg-charcoal-900 border border-charcoal-700 rounded-lg px-2.5 py-1.5 text-xs text-parchment-200"
            title="กรองการ์ดบนกระดาน"
          >
            <option value="ALL">แสดงทั้งหมด ({progress.boardCards.length})</option>
            <option value="evidence">เฉพาะหลักฐาน</option>
            <option value="character">เฉพาะบุคคล</option>
            <option value="note">เฉพาะโน้ต</option>
            <option value="D1">ปักหมุดโดย {settings.detectiveOneName}</option>
            <option value="D2">ปักหมุดโดย {settings.detectiveTwoName}</option>
          </select>

          <button
            type="button"
            onClick={autoLayoutBoard}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-charcoal-800 hover:bg-charcoal-700 text-xs text-parchment-200 border border-charcoal-700"
            title="จัดเรียงการ์ดอัตโนมัติ"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            จัดเรียง
          </button>

          <div className="flex items-center rounded-lg border border-charcoal-700 bg-charcoal-900 overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 hover:bg-charcoal-800 text-parchment-300"
              title="ย่อกระดาน"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono text-brass-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 hover:bg-charcoal-800 text-parchment-300"
              title="ขยายกระดาน"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Deduction Space Synthesizer Drawer (Sherlock Holmes Mind Palace style) */}
      {showDeductionDrawer && caseDef.deductions && caseDef.deductions.length > 0 && (
        <div className="px-4 py-3.5 bg-charcoal-950/95 border-b border-emerald-500/35 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4" />
                ระบบอนุมานข้อเท็จจริง (Deduction Space — รวมหลักฐาน 2 ชิ้น หรือโยงเส้นด้ายบนกระดาน!)
              </h3>
              <p className="text-[11px] text-parchment-300/80">
                ข้อสรุปที่อนุมานสำเร็จจะถูกนำไปใช้เป็นตัวเลือกเติมคำในหน้า &quot;สรุปปิดคดี (Obra Dinn)&quot; ได้
              </p>
            </div>
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
              อนุมานแล้ว {(progress.unlockedDeductionIds ?? []).length} / {caseDef.deductions.length}
            </span>
          </div>

          <div className="flex flex-col md:flex-row gap-2">
            <select
              value={deductA}
              onChange={(e) => setDeductA(e.target.value)}
              className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-lg px-3 py-1.5 text-xs text-parchment-100"
            >
              <option value="">-- เลือกหลักฐานชิ้นที่ 1 --</option>
              {discoveredEvidence.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.code} — {ev.title}
                </option>
              ))}
            </select>
            <span className="self-center text-brass-400 font-mono text-xs font-bold">+</span>
            <select
              value={deductB}
              onChange={(e) => setDeductB(e.target.value)}
              className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-lg px-3 py-1.5 text-xs text-parchment-100"
            >
              <option value="">-- เลือกหลักฐานชิ้นที่ 2 --</option>
              {discoveredEvidence
                .filter((e) => e.id !== deductA)
                .map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.code} — {ev.title}
                  </option>
                ))}
            </select>
            <button
              type="button"
              disabled={!deductA || !deductB}
              onClick={() => {
                const res = combineEvidenceDeduction(deductA, deductB);
                if (res.matched) {
                  setDeductFeedback(`✓ อนุมานสำเร็จ: ${res.deductionTitle}`);
                  setDeductA('');
                  setDeductB('');
                } else {
                  setDeductFeedback(
                    'หลักฐานสองชิ้นนี้ยังไม่เกิดข้อสรุปใหม่โดยตรง ลองเทียบคู่ที่มีกลไก เวลา หรือ Alibi เชื่อมกัน'
                  );
                }
              }}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-charcoal-950 font-bold text-xs shrink-0"
            >
              สังเคราะห์ข้อสรุป
            </button>
          </div>

          {deductFeedback && (
            <div className="text-xs text-amber-300 font-mono">{deductFeedback}</div>
          )}

          {(progress.unlockedDeductionIds ?? []).length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-36 overflow-y-auto pr-1">
              {caseDef.deductions
                .filter((d) => (progress.unlockedDeductionIds ?? []).includes(d.id))
                .map((d) => (
                  <div
                    key={d.id}
                    className="p-2.5 rounded-lg bg-sage-900/35 border border-emerald-500/40 text-xs space-y-1"
                  >
                    <div className="font-semibold text-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      {d.title}
                    </div>
                    <p className="text-[11px] text-parchment-200/90 leading-snug">{d.conclusion}</p>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Main Board Area + Optional Pin Drawer */}
      <div className="flex-1 flex overflow-hidden relative">
        {showPinDrawer && (
          <div className="w-72 shrink-0 bg-charcoal-950/95 border-r border-brass-500/25 p-3 overflow-y-auto z-30 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-wider text-brass-300">
                หยิบปักหมุดลงกระดาน
              </h3>
              <button
                type="button"
                onClick={() => setShowPinDrawer(false)}
                className="text-xs text-parchment-400 hover:text-parchment-100"
              >
                ปิด
              </button>
            </div>

            <div>
              <div className="text-xs font-semibold text-parchment-200 mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-brass-400" /> บุคคลในคดี ({caseDef.characters.length})
              </div>
              <div className="space-y-1.5">
                {caseDef.characters.map((ch) => {
                  const pinned = progress.boardCards.some((c) => c.refId === ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      disabled={pinned}
                      onClick={() => pinCharacterToBoard(ch.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs border flex items-center gap-2 ${
                        pinned
                          ? 'bg-charcoal-900/40 border-charcoal-800 text-parchment-400/60 cursor-default'
                          : 'bg-charcoal-900 border-charcoal-700 hover:border-brass-500 text-parchment-100'
                      }`}
                    >
                      <img
                        src={ch.portrait}
                        alt={ch.name}
                        className="w-7 h-7 rounded-full object-cover border border-brass-500/40"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="truncate font-medium">{ch.name}</div>
                        <div className="text-[10px] text-parchment-400 truncate">{ch.occupation}</div>
                      </div>
                      {pinned && <span className="text-[10px] text-emerald-400">ปักแล้ว</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-parchment-200 mb-2 flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-brass-400" /> หลักฐานที่ค้นพบ ({discoveredEvidence.length})
              </div>
              <div className="space-y-1.5">
                {discoveredEvidence.map((ev) => {
                  const pinned = progress.boardCards.some((c) => c.refId === ev.id);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      disabled={pinned}
                      onClick={() => pinEvidenceToBoard(ev.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs border ${
                        pinned
                          ? 'bg-charcoal-900/40 border-charcoal-800 text-parchment-400/60 cursor-default'
                          : 'bg-charcoal-900 border-charcoal-700 hover:border-brass-500 text-parchment-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-brass-400">{ev.code}</span>
                        {pinned && <span className="text-[10px] text-emerald-400">ปักแล้ว</span>}
                      </div>
                      <div className="truncate font-medium mt-0.5">{ev.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Interactive Corkboard Canvas */}
        <div ref={boardRef} className="flex-1 overflow-auto corkboard-surface relative">
          <div
            className="relative min-w-[1400px] min-h-[960px]"
            style={{
              width: '1500px',
              height: '1050px',
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
            }}
          >
            {/* SVG Yarn Strings Layer (Stretched over cards from pin to pin) */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none z-30"
              width="1500"
              height="1050"
            >
              {progress.boardConnections.map((conn) => {
                const a = visibleCardMap.get(conn.fromId);
                const b = visibleCardMap.get(conn.toId);
                if (!a || !b) return null;

                const x1 = a.x + CARD_WIDTH / 2;
                const y1 = a.y + 12;
                const x2 = b.x + CARD_WIDTH / 2;
                const y2 = b.y + 12;
                const midX = (x1 + x2) / 2;
                const dist = Math.hypot(x2 - x1, y2 - y1);
                const sag = Math.min(85, Math.max(18, dist * 0.14));
                const midY = (y1 + y2) / 2 + sag;
                const style = CONNECTION_STYLES[conn.type];

                return (
                  <g key={conn.id}>
                    <path
                      d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
                      fill="none"
                      stroke="rgba(0,0,0,0.45)"
                      strokeWidth="4.5"
                      transform="translate(0, 3)"
                    />
                    <path
                      d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
                      fill="none"
                      stroke={style.stroke}
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Connection Labels (Interactive to Remove) */}
            {progress.boardConnections.map((conn) => {
              const a = visibleCardMap.get(conn.fromId);
              const b = visibleCardMap.get(conn.toId);
              if (!a || !b) return null;

              const x1 = a.x + CARD_WIDTH / 2;
              const y1 = a.y + 12;
              const x2 = b.x + CARD_WIDTH / 2;
              const y2 = b.y + 12;
              const midX = (x1 + x2) / 2;
              const dist = Math.hypot(x2 - x1, y2 - y1);
              const sag = Math.min(85, Math.max(18, dist * 0.14));
              const labelY = 0.25 * y1 + 0.5 * ((y1 + y2) / 2 + sag) + 0.25 * y2;
              const style = CONNECTION_STYLES[conn.type];

              return (
                <div
                  key={`lbl-${conn.id}`}
                  style={{ left: `${midX}px`, top: `${labelY}px` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-40 px-2 py-0.5 rounded-full text-[11px] border shadow-md flex items-center gap-1.5 ${style.badge}`}
                >
                  <span className="max-w-[180px] truncate">{conn.label}</span>
                  <button
                    type="button"
                    onClick={() => removeBoardConnection(conn.id)}
                    className="opacity-70 hover:opacity-100"
                    title="ตัดเส้นด้ายนี้"
                  >
                    <Unlink className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            {/* Draggable Evidence / Character / Sticky Note Cards */}
            {visibleCards.map((card) => {
              const isSource = connectSourceId === card.id;
              const charProfile =
                card.kind === 'character' && card.refId
                  ? caseDef.characters.find((c) => c.id === card.refId)
                  : undefined;

              return (
                <div
                  key={card.id}
                  onPointerDown={(e) => handleCardPointerDown(e, card)}
                  onPointerMove={handleCardPointerMove}
                  onPointerUp={handleCardPointerUp}
                  style={{
                    left: `${card.x}px`,
                    top: `${card.y}px`,
                    width: `${CARD_WIDTH}px`,
                    minHeight: `${CARD_HEIGHT}px`,
                  }}
                  className={`absolute z-20 rounded-lg border-2 p-3 pt-4 shadow-dossier select-none transition-shadow ${
                    CARD_COLORS[card.color]
                  } ${
                    connectMode ? 'cursor-crosshair hover:ring-2 hover:ring-brass-400' : 'cursor-grab active:cursor-grabbing'
                  } ${isSource ? 'ring-4 ring-brass-400 scale-[1.02]' : ''}`}
                >
                  {/* Realistic Pushpin */}
                  <div
                    className={`w-4 h-4 rounded-full absolute -top-2 left-1/2 -translate-x-1/2 shadow-pin border border-black/40 ${
                      card.kind === 'character'
                        ? 'bg-red-600'
                        : card.kind === 'note'
                          ? 'bg-amber-400'
                          : 'bg-brass-400'
                    }`}
                  />

                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider opacity-70">
                      {card.kind === 'evidence'
                        ? 'EVIDENCE'
                        : card.kind === 'character'
                          ? 'SUSPECT / WITNESS'
                          : 'DETECTIVE NOTE'}
                    </span>
                    <div className="flex items-center gap-1">
                      {card.ownerTag && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/20">
                          {card.ownerTag}
                        </span>
                      )}
                      {card.kind === 'evidence' && card.refId && (
                        <button
                          type="button"
                          onClick={() => {
                            openEvidenceViewer(card.refId!);
                            setActiveTab('evidence');
                          }}
                          className="p-1 rounded hover:bg-black/15"
                          title="เปิดอ่านหลักฐานฉบับเต็ม"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeBoardCard(card.id)}
                        className="p-1 rounded hover:bg-red-600/30"
                        title="ถอดการ์ดออกจากกระดาน"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    {charProfile && (
                      <img
                        src={charProfile.portrait}
                        alt={charProfile.name}
                        className="w-12 h-12 rounded object-cover border border-brass-500/40 shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm leading-snug">{card.title}</div>
                      {card.subtitle && (
                        <p className="text-xs opacity-80 mt-1 leading-relaxed">{card.subtitle}</p>
                      )}
                    </div>
                  </div>

                  {card.noteBody && (
                    <p className="text-xs mt-2 whitespace-pre-line leading-relaxed opacity-90 border-t border-black/15 pt-1.5">
                      {card.noteBody}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Deduction Space Synthesizer Drawer (Sherlock Holmes Mind Palace style) */}
      {showDeductionDrawer && caseDef.deductions && caseDef.deductions.length > 0 && (
        <div className="px-4 py-3.5 bg-charcoal-950/95 border-b border-emerald-500/35 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4" />
                ระบบอนุมานข้อเท็จจริง (Deduction Space — รวมหลักฐาน 2 ชิ้น หรือโยงเส้นด้ายบนกระดาน!)
              </h3>
              <p className="text-[11px] text-parchment-300/80">
                ข้อสรุปที่อนุมานสำเร็จจะถูกนำไปใช้เป็นตัวเลือกเติมคำในหน้า &quot;สรุปปิดคดี (Obra Dinn)&quot; ได้
              </p>
            </div>
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
              อนุมานแล้ว {(progress.unlockedDeductionIds ?? []).length} / {caseDef.deductions.length}
            </span>
          </div>

          <div className="flex flex-col md:flex-row gap-2">
            <select
              value={deductA}
              onChange={(e) => setDeductA(e.target.value)}
              className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-lg px-3 py-1.5 text-xs text-parchment-100"
            >
              <option value="">-- เลือกหลักฐานชิ้นที่ 1 --</option>
              {discoveredEvidence.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.code} — {ev.title}
                </option>
              ))}
            </select>
            <span className="self-center text-brass-400 font-mono text-xs font-bold">+</span>
            <select
              value={deductB}
              onChange={(e) => setDeductB(e.target.value)}
              className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-lg px-3 py-1.5 text-xs text-parchment-100"
            >
              <option value="">-- เลือกหลักฐานชิ้นที่ 2 --</option>
              {discoveredEvidence
                .filter((e) => e.id !== deductA)
                .map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.code} — {ev.title}
                  </option>
                ))}
            </select>
            <button
              type="button"
              disabled={!deductA || !deductB}
              onClick={() => {
                const res = combineEvidenceDeduction(deductA, deductB);
                if (res.matched) {
                  setDeductFeedback(`✓ อนุมานสำเร็จ: ${res.deductionTitle}`);
                  setDeductA('');
                  setDeductB('');
                } else {
                  setDeductFeedback(
                    'หลักฐานสองชิ้นนี้ยังไม่เกิดข้อสรุปใหม่โดยตรง ลองเทียบคู่ที่มีกลไก เวลา หรือ Alibi เชื่อมกัน'
                  );
                }
              }}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-charcoal-950 font-bold text-xs shrink-0"
            >
              สังเคราะห์ข้อสรุป
            </button>
          </div>

          {deductFeedback && (
            <div className="text-xs text-amber-300 font-mono">{deductFeedback}</div>
          )}

          {(progress.unlockedDeductionIds ?? []).length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-36 overflow-y-auto pr-1">
              {caseDef.deductions
                .filter((d) => (progress.unlockedDeductionIds ?? []).includes(d.id))
                .map((d) => (
                  <div
                    key={d.id}
                    className="p-2.5 rounded-lg bg-sage-900/35 border border-emerald-500/40 text-xs space-y-1"
                  >
                    <div className="font-semibold text-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      {d.title}
                    </div>
                    <p className="text-[11px] text-parchment-200/90 leading-snug">{d.conclusion}</p>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Add Sticky Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateNote}
            className="noir-panel rounded-xl p-5 w-full max-w-md space-y-4"
          >
            <h3 className="font-serif text-xl text-parchment-50">ติดโน้ตสมมติฐานบนกระดาน</h3>
            <div>
              <label className="block text-xs text-brass-300 mb-1">หัวข้อโน้ต</label>
              <input
                type="text"
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="เช่น พิรุธเสื้อโค้ตแห้งของ ดร.เครน"
                className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100"
              />
            </div>
            <div>
              <label className="block text-xs text-brass-300 mb-1">รายละเอียด / ข้อสังเกต</label>
              <textarea
                rows={4}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="จดข้อสันนิษฐานเพื่อถกเถียงกับคู่หู..."
                className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100"
              />
            </div>
            <div>
              <label className="block text-xs text-brass-300 mb-1">สีกระดาษโน้ต</label>
              <div className="flex gap-2">
                {(['amber', 'paper', 'burgundy', 'navy', 'sage'] as BoardCardItem['color'][]).map(
                  (c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNoteColor(c)}
                      className={`px-3 py-1 rounded text-xs border ${CARD_COLORS[c]} ${
                        noteColor === c ? 'ring-2 ring-brass-400' : 'opacity-70'
                      }`}
                    >
                      {c}
                    </button>
                  )
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNoteModal(false)}
                className="px-4 py-2 rounded-lg bg-charcoal-800 text-xs text-parchment-200"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-brass-500 text-charcoal-950 text-xs font-semibold"
              >
                ปักหมุดลงกระดาน
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
