import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  HelpCircle,
  KeyRound,
  Lightbulb,
  Lock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { CaseDefinition, CaseProgressState } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';
import { useArchiveStore } from '../../stores/useArchiveStore';
import { getArchiveDocument } from '../../data/archive';
import { vigenereDecode } from '../../data/archive/solvers';
import { audioEngine } from '../../services/audioEngine';

interface Props {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const PuzzlesAndHintsPanel: React.FC<Props> = ({ caseDef, progress }) => {
  const {
    activeDetectiveTurn,
    settings,
    setActiveDetectiveTurn,
    solvePuzzle,
    revealHint,
    openEvidenceViewer,
    setActiveTab,
  } = useGameStore();
  const { openDocument } = useArchiveStore();
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [caesarShifts, setCaesarShifts] = useState<Record<string, number>>({});
  const [vigenereKeys, setVigenereKeys] = useState<Record<string, string>>({});
  const [xrefHintTier, setXrefHintTier] = useState<Record<string, number>>({});
  const [showHintDrawer, setShowHintDrawer] = useState(false);

  const isRoleBlocked = settings.investigationMode === 'asymmetric' && activeDetectiveTurn !== 'D2';

  if (isRoleBlocked) {
    return (
      <div className="noir-panel rounded-2xl p-8 max-w-2xl mx-auto text-center space-y-4 border border-brass-500/45">
        <div className="w-14 h-14 rounded-full bg-brass-500/15 border border-brass-500/50 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7 text-brass-300" />
        </div>
        <h2 className="font-serif text-2xl text-parchment-50">
          พื้นที่เฉพาะบทบาท: นักวิเคราะห์หอจดหมายเหตุ & ห้องถอดรหัส ({settings.detectiveTwoName})
        </h2>
        <p className="text-sm text-parchment-300 leading-relaxed">
          ในโหมดแบ่งบทบาท 2 คน มีเพียง <strong>{settings.detectiveTwoName}</strong> เท่านั้นที่ใช้งานหอจดหมายเหตุ
          ห้องถอดรหัส และตู้เซฟได้ ให้ <strong>{settings.detectiveOneName}</strong> อ่านข้อมูลภาคสนามให้คู่หูฟังเพื่อเทียบค้นคำตอบร่วมกัน!
        </p>
        <button
          type="button"
          onClick={() => setActiveDetectiveTurn('D2')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
        >
          ส่งเครื่องให้ {settings.detectiveTwoName} เข้าห้องถอดรหัส
        </button>
      </div>
    );
  }

  const decodeCaesar = (cipher: string, shift: number) =>
    cipher
      .toUpperCase()
      .split('')
      .map((ch) => {
        const idx = ALPHABET.indexOf(ch);
        if (idx === -1) return ch;
        return ALPHABET[(idx - shift + 26) % 26];
      })
      .join('');

  const handleSubmit = (puzzleId: string) => {
    const val = inputs[puzzleId] ?? '';
    const res = solvePuzzle(puzzleId, val);
    if (!res.correct) {
      setErrors((prev) => ({
        ...prev,
        [puzzleId]: 'คำตอบยังไม่ถูกต้อง ตรวจสอบหลักฐานอ้างอิงแล้วลองใหม่อีกครั้ง',
      }));
    } else {
      setErrors((prev) => ({ ...prev, [puzzleId]: '' }));
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="noir-panel rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-parchment-50 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-brass-400" />
            ห้องไขปริศนาและวิเคราะห์รหัส (Forensic & Cipher Lab)
          </h2>
          <p className="text-xs text-parchment-300/80 mt-1">
            ไขรหัสแล้ว {progress.solvedPuzzleIds.length} / {caseDef.puzzles.length} ปริศนา •
            เปิดตู้เซฟทองเหลืองเพื่อเข้าถึงหลักฐานมัดตัวชิ้นสุดท้าย
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('paper');
            setShowHintDrawer((v) => !v);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-charcoal-850 hover:bg-charcoal-800 border border-brass-500/40 text-xs text-brass-300 font-medium"
        >
          <HelpCircle className="w-4 h-4" />
          ระบบคำใบ้แบบสมัครใจ 3 ระดับ ({progress.revealedHintIds.length}/{caseDef.hints.length})
        </button>
      </div>

      {/* Voluntary 3-Tier Hint System (Collapsed by default, NEVER auto-revealed) */}
      {showHintDrawer && (
        <div className="noir-panel rounded-xl p-5 border border-brass-500/40 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl text-brass-300">
                ระบบคำใบ้ 3 ระดับ (Voluntary Hint System)
              </h3>
              <p className="text-xs text-parchment-300/75">
                คำใบ้จะไม่แสดงโดยอัตโนมัติ — เลือกเปิดเฉพาะหัวข้อที่คู่หูของคุณต้องการคำชี้แนะเท่านั้น
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {([1, 2, 3] as const).map((lvl) => {
              const lvlTitle =
                lvl === 1
                  ? 'ระดับ 1: คำใบ้แผ่วเบา (Subtle)'
                  : lvl === 2
                    ? 'ระดับ 2: ชี้ทิศทาง (Directional)'
                    : 'ระดับ 3: แนวทางเชิงลึก (Strong)';
              const hints = caseDef.hints.filter((h) => h.level === lvl);

              return (
                <div
                  key={lvl}
                  className="rounded-lg bg-charcoal-950/75 border border-charcoal-800 p-3.5 space-y-2.5"
                >
                  <div className="text-xs font-mono text-brass-400 font-semibold">{lvlTitle}</div>
                  {hints.map((h) => {
                    const revealed = progress.revealedHintIds.includes(h.id);
                    return (
                      <div
                        key={h.id}
                        className="rounded-lg bg-charcoal-900 border border-charcoal-800 p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-mono text-brass-300">{h.category}</span>
                          {!revealed && (
                            <button
                              type="button"
                              onClick={() => revealHint(h.id)}
                              className="text-[11px] px-2 py-0.5 rounded bg-brass-500/20 hover:bg-brass-500 text-brass-300 hover:text-charcoal-950 transition-colors"
                            >
                              เปิดคำใบ้
                            </button>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-parchment-100">{h.title}</div>
                        {revealed ? (
                          <p className="text-xs text-parchment-300 whitespace-pre-line leading-relaxed pt-1 border-t border-charcoal-800">
                            {h.content}
                          </p>
                        ) : (
                          <p className="text-[11px] italic text-parchment-400/60">
                            (ปิดผนึกอยู่ — กด "เปิดคำใบ้" เมื่อพร้อม)
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Puzzles Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {caseDef.puzzles.map((puzzle) => {
          const isSolved = progress.solvedPuzzleIds.includes(puzzle.id);
          const missingEv = puzzle.requiredEvidenceIds.filter(
            (id) => !progress.discoveredEvidenceIds.includes(id)
          );
          const isLocked = missingEv.length > 0 && !isSolved;

          return (
            <div
              key={puzzle.id}
              className={`noir-panel rounded-xl p-5 flex flex-col justify-between space-y-4 border ${
                isSolved ? 'border-emerald-500/45' : 'border-brass-500/25'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-brass-400">
                      {puzzle.type}
                    </span>
                    <h3 className="font-serif text-xl font-semibold text-parchment-50 mt-0.5">
                      {puzzle.title}
                    </h3>
                  </div>
                  {isSolved ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-800/80 text-emerald-200 text-xs font-medium border border-emerald-500/40 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> ไขสำเร็จแล้ว
                    </span>
                  ) : isLocked ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-charcoal-800 text-parchment-400 text-xs shrink-0">
                      <Lock className="w-3.5 h-3.5" /> รอหลักฐานครบ
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brass-500/20 text-brass-300 text-xs shrink-0">
                      <Unlock className="w-3.5 h-3.5" /> พร้อมถอดรหัส
                    </span>
                  )}
                </div>

                {isLocked ? (
                  <p className="text-sm text-parchment-400/85 italic leading-relaxed">
                    🔒 รายละเอียดโจทย์และรหัสลับจะปรากฏก็ต่อเมื่อคุณค้นพบหลักฐานที่เกี่ยวข้องครบถ้วนแล้วเท่านั้น
                    (ป้องกันการเฉลยโจทย์ล่วงหน้า)
                  </p>
                ) : (
                  <p className="text-sm text-parchment-200 leading-relaxed">{puzzle.description}</p>
                )}

                {/* Required Evidence Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {puzzle.requiredEvidenceIds.map((eid) => {
                    const has = progress.discoveredEvidenceIds.includes(eid);
                    return (
                      <button
                        key={eid}
                        type="button"
                        disabled={!has}
                        onClick={() => {
                          openEvidenceViewer(eid);
                          setActiveTab('evidence');
                        }}
                        className={`text-[11px] font-mono px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                          has
                            ? 'bg-charcoal-900 border-brass-500/40 text-brass-300 hover:bg-brass-500 hover:text-charcoal-950'
                            : 'bg-charcoal-950 border-charcoal-800 text-parchment-400/50 cursor-not-allowed'
                        }`}
                      >
                        {has ? <Eye className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        {eid}
                      </button>
                    );
                  })}
                </div>

                {/* Cross-Reference Puzzle Guidance, Archive Doc Links & 3-Step Hints */}
                {puzzle.type === 'cross-reference' && puzzle.crossReference && !isLocked && (
                  <div className="rounded-xl bg-charcoal-950/90 border border-brass-500/35 p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase text-brass-300 font-semibold flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        ปริศนาเทียบข้อมูลหอจดหมายเหตุ ({puzzle.crossReference.kind})
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-burgundy-800/70 text-parchment-100">
                        FIELD × ARCHIVE
                      </span>
                    </div>

                    {/* Reference Archive Document Links */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] text-parchment-400">เอกสารอ้างอิงในหอจดหมายเหตุ:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {puzzle.crossReference.referenceDocumentIds.map((docId) => {
                          const doc = getArchiveDocument(docId);
                          return (
                            <button
                              key={docId}
                              type="button"
                              onClick={() => {
                                openDocument(docId, 0);
                                setActiveTab('archive');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-charcoal-900 hover:bg-brass-500 hover:text-charcoal-950 border border-brass-500/45 text-xs font-mono text-brass-300 transition-colors"
                            >
                              <BookOpen className="w-3 h-3" />
                              {docId}
                              {doc ? ` • ${doc.title.slice(0, 22)}${doc.title.length > 22 ? '…' : ''}` : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Analyst & Communication Briefings */}
                    <div className="grid grid-cols-1 gap-2 text-xs">
                      <div className="rounded-lg bg-charcoal-900/80 border border-charcoal-800 p-2.5 space-y-1">
                        <div className="text-[10px] font-mono uppercase text-brass-300 font-semibold">
                          ภารกิจนักวิเคราะห์หอจดหมายเหตุ ({settings.detectiveTwoName})
                        </div>
                        <ul className="list-disc pl-4 space-y-0.5 text-parchment-200 leading-relaxed">
                          {puzzle.crossReference.analystBriefing.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-lg bg-charcoal-900/80 border border-brass-500/20 p-2.5 space-y-1">
                        <div className="text-[10px] font-mono uppercase text-amber-300 font-semibold flex items-center gap-1">
                          <MessageCircle className="w-3 h-3" />
                          การสื่อสารระหว่างนักสืบ 2 คน
                        </div>
                        <ul className="list-disc pl-4 space-y-0.5 text-parchment-200 leading-relaxed">
                          {puzzle.crossReference.communication.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Interactive Vigenère Decoder Helper for Cross-Reference Cipher Puzzles */}
                    {puzzle.crossReference.kind === 'cipher' && (
                      <div className="rounded-lg bg-charcoal-900/95 border border-brass-500/40 p-3 space-y-2">
                        <div className="text-[11px] font-mono text-brass-300 font-semibold">
                          เครื่องมือถอดรหัส Vigenère (เทียบตาราง Tabula Recta เล่ม 11)
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-mono text-parchment-400 mb-1">
                              CIPHERTEXT
                            </label>
                            <div className="px-2.5 py-1.5 rounded bg-charcoal-950 border border-charcoal-700 font-mono text-xs text-amber-300 tracking-widest">
                              {puzzle.cipherText ?? 'XORUHBJE'}
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono text-parchment-400 mb-1">
                              KEYWORD (จาก Dossier)
                            </label>
                            <input
                              type="text"
                              value={vigenereKeys[puzzle.id] ?? ''}
                              onChange={(e) =>
                                setVigenereKeys((prev) => ({
                                  ...prev,
                                  [puzzle.id]: e.target.value.toUpperCase(),
                                }))
                              }
                              placeholder="พิมพ์คำกุญแจ..."
                              className="w-full px-2.5 py-1.5 rounded bg-charcoal-950 border border-charcoal-700 font-mono text-xs uppercase text-parchment-50 focus:outline-none focus:border-brass-500"
                            />
                          </div>
                        </div>
                        {(vigenereKeys[puzzle.id] ?? '').trim().length > 0 && (
                          <div className="flex items-center justify-between font-mono text-xs bg-charcoal-950 px-3 py-2 rounded border border-emerald-500/35">
                            <span className="text-parchment-400">ผลลัพธ์การถอดรหัส:</span>
                            <span className="text-emerald-300 font-bold tracking-[0.2em]">
                              {vigenereDecode(
                                puzzle.cipherText ?? 'XORUHBJE',
                                vigenereKeys[puzzle.id]
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Voluntary 3-Step Progressive Cross-Reference Hints */}
                    {!isSolved && (
                      <div className="pt-1 border-t border-charcoal-800 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] text-parchment-400 flex items-center gap-1">
                            <Lightbulb className="w-3.5 h-3.5 text-brass-400" />
                            คำใบ้เฉพาะปริศนาไขว้ ({xrefHintTier[puzzle.id] ?? 0}/3 ขั้น)
                          </span>
                          {(xrefHintTier[puzzle.id] ?? 0) < 3 && (
                            <button
                              type="button"
                              onClick={() => {
                                audioEngine.playSfx('paper');
                                setXrefHintTier((prev) => ({
                                  ...prev,
                                  [puzzle.id]: Math.min(3, (prev[puzzle.id] ?? 0) + 1),
                                }));
                              }}
                              className="text-[11px] px-2.5 py-1 rounded bg-brass-500/15 hover:bg-brass-500 text-brass-300 hover:text-charcoal-950 transition-colors font-medium"
                            >
                              เปิดคำใบ้ขั้นที่ {(xrefHintTier[puzzle.id] ?? 0) + 1}
                            </button>
                          )}
                        </div>
                        {(xrefHintTier[puzzle.id] ?? 0) > 0 && (
                          <div className="space-y-1.5">
                            {puzzle.crossReference.hints
                              .slice(0, xrefHintTier[puzzle.id] ?? 0)
                              .map((hint, hIdx) => (
                                <div
                                  key={hIdx}
                                  className="rounded-lg bg-charcoal-900 border border-brass-500/25 px-3 py-2 text-xs text-parchment-200 leading-relaxed"
                                >
                                  <span className="font-mono text-[10px] text-brass-400 mr-1.5">
                                    [ขั้น {hIdx + 1}]
                                  </span>
                                  {hint}
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Interactive Caesar Cipher Wheel Tool for any cipher puzzle with cipherText */}
                {((puzzle.cipherText && puzzle.type !== 'cross-reference') ||
                  puzzle.id === 'puzzle-cipher-vespera') &&
                  !isLocked && (
                  <div className="rounded-lg bg-charcoal-950/90 border border-brass-500/30 p-3.5 space-y-2.5">
                    {(() => {
                      const rawCipher = puzzle.cipherText ?? 'YHVSHUD';
                      const shiftVal = caesarShifts[puzzle.id] ?? 0;
                      return (
                        <>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono text-brass-300">
                              เครื่องมือช่วยหมุนรหัส Caesar Wheel (ทดลองเลื่อนค่า Shift)
                            </span>
                            <span className="font-mono text-amber-300 font-semibold">
                              Shift -{shiftVal}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={25}
                            value={shiftVal}
                            onChange={(e) => {
                              audioEngine.playSfx('safe-dial');
                              setCaesarShifts((prev) => ({
                                ...prev,
                                [puzzle.id]: Number(e.target.value),
                              }));
                            }}
                            className="w-full accent-brass-500"
                          />
                          <div className="flex items-center justify-between font-mono text-sm bg-charcoal-900 px-3 py-2 rounded border border-charcoal-700">
                            <span className="text-parchment-400 tracking-widest">{rawCipher}</span>
                            <span className="text-brass-400">→</span>
                            <span className="text-emerald-300 font-bold tracking-[0.2em]">
                              {decodeCaesar(rawCipher, shiftVal)}
                            </span>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* Interactive Brass Safe / Vault Keypad for any safe puzzle */}
                {(puzzle.type === 'safe' || puzzle.keypadLength) && !isLocked && !isSolved && (
                  <div className="rounded-lg bg-charcoal-950/90 border border-brass-500/35 p-3.5 space-y-2">
                    <div className="text-xs font-mono text-brass-300">
                      BRASS COMBINATION LOCK — {puzzle.keypadLength ?? 6}-DIGIT DIAL
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xl tracking-[0.35em] bg-black/60 text-brass-300 px-4 py-2 rounded border border-brass-700/50">
                      {(inputs[puzzle.id] || '').padEnd(puzzle.keypadLength ?? 6, '•')}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 pt-1">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
                        <button
                          key={digit}
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('safe-dial');
                            const maxLen = puzzle.keypadLength ?? 6;
                            setInputs((prev) => ({
                              ...prev,
                              [puzzle.id]: ((prev[puzzle.id] ?? '') + digit).slice(0, maxLen),
                            }));
                          }}
                          className="py-1.5 rounded bg-charcoal-800 hover:bg-brass-500 hover:text-charcoal-950 font-mono text-sm font-semibold border border-charcoal-700"
                        >
                          {digit}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Answer Form or Solved Explanation */}
              {isSolved ? (
                <div className="rounded-lg bg-sage-800/25 border border-emerald-500/40 p-4 space-y-2.5">
                  <div className="text-xs font-mono text-emerald-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> ยืนยันคำตอบ: {puzzle.correctAnswer}
                  </div>
                  <p className="text-xs text-parchment-200 leading-relaxed">
                    {puzzle.explanationOnSolve}
                  </p>
                  {puzzle.unlocksEvidenceIds.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {puzzle.unlocksEvidenceIds.map((eid) => (
                        <button
                          key={eid}
                          type="button"
                          onClick={() => {
                            openEvidenceViewer(eid);
                            setActiveTab('evidence');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brass-500 text-charcoal-950 text-xs font-semibold"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          เปิดอ่านหลักฐานปลดล็อก: {eid}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : isLocked ? (
                <div className="rounded-lg bg-charcoal-950/70 border border-charcoal-800 p-3 text-xs text-parchment-400">
                  ต้องค้นพบหลักฐานให้ครบ ({missingEv.join(', ')}) จากแผนที่หรือการสอบปากคำก่อนจึงจะไขปริศนานี้ได้
                </div>
              ) : (
                <div className="space-y-2 pt-2 border-t border-charcoal-800">
                  <label className="block text-xs text-brass-300">{puzzle.prompt}</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputs[puzzle.id] ?? ''}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [puzzle.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSubmit(puzzle.id);
                      }}
                      placeholder="พิมพ์คำตอบที่นี่..."
                      className="flex-1 px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm font-mono text-parchment-50 focus:outline-none focus:border-brass-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleSubmit(puzzle.id)}
                      className="px-4 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-semibold transition-colors"
                    >
                      ตรวจสอบ
                    </button>
                  </div>
                  {errors[puzzle.id] && (
                    <p className="text-xs text-rose-400">{errors[puzzle.id]}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
