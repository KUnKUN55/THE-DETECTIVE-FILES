import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  EyeOff,
  FileSearch,
  Gavel,
  Heart,
  Lock,
  MessageSquare,
  Pin,
  PlusCircle,
  Scale,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { CaseDefinition, CaseProgressState, CharacterProfile } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';

interface Props {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

interface DialogueEntry {
  kind: 'topic' | 'evidence' | 'cross-exam';
  title: string;
  questionOrItem: string;
  response: string;
  demeanor?: string;
  exposesContradiction?: boolean;
  isInnocentLie?: boolean;
  innocentLieReason?: string;
  timelineSuggestion?: {
    date: string;
    time: string;
    title: string;
    detail: string;
    reliability: 'verified' | 'unverified' | 'contradicted';
  };
}

export const InterrogationPanel: React.FC<Props> = ({ caseDef, progress }) => {
  const {
    activeDetectiveTurn,
    settings,
    setActiveDetectiveTurn,
    askInterrogationTopic,
    presentEvidenceToCharacter,
    crossExamineTestimonyLine,
    requestOfficialSummons,
    pinCharacterToBoard,
    addTimelineEntry,
    pushToast,
  } = useGameStore();

  const interviewable = useMemo(
    () => caseDef.characters.filter((c) => !c.isVictim),
    [caseDef.characters]
  );

  const [selectedCharId, setSelectedCharId] = useState<string>(interviewable[0]?.id ?? 'eleanor');
  const [presentEvidenceId, setPresentEvidenceId] = useState<string>('');
  const [selectedLineId, setSelectedLineId] = useState<string>('');
  const [crossExamEvidenceId, setCrossExamEvidenceId] = useState<string>('');
  const [showD2SecretImpression, setShowD2SecretImpression] = useState<boolean>(false);
  const [activeLog, setActiveLog] = useState<Record<string, DialogueEntry[]>>({});

  const character: CharacterProfile =
    interviewable.find((c) => c.id === selectedCharId) ?? interviewable[0];

  const discoveredEvidence = useMemo(
    () => caseDef.evidence.filter((e) => progress.discoveredEvidenceIds.includes(e.id)),
    [caseDef.evidence, progress.discoveredEvidenceIds]
  );

  // Asymmetric 2-Player Role Gate: Detective 1 leads Field & Interrogation!
  const isRoleBlocked = settings.investigationMode === 'asymmetric' && activeDetectiveTurn !== 'D1';

  const stakesEnabled = settings.difficultyMode !== 'rookie';
  const mistakes = (progress.witnessMistakes ?? {})[character.id] ?? 0;
  const cooperationLeft = Math.max(0, 3 - mistakes);
  const isLawyered = (progress.witnessLawyeredIds ?? []).includes(character.id);
  const brokenLines = progress.brokenTestimonyLineIds ?? [];

  // Fallback synthetic testimony lines for Cases 02–12 characters without custom lines
  const testimonyLines = useMemo(() => {
    if (character.testimonyLines && character.testimonyLines.length > 0) {
      return character.testimonyLines;
    }
    return [
      {
        id: `${character.id}-auto-alibi`,
        text: character.initialAlibi,
        contradictingEvidenceIds: character.evidenceReactions
          .filter((r) => r.exposesContradiction)
          .map((r) => r.evidenceId),
        contradictionReaction: character.evidenceReactions.find((r) => r.exposesContradiction)
          ?.reaction,
        contradictionSummary: character.evidenceReactions.find((r) => r.exposesContradiction)
          ?.contradictionSummary,
      },
    ];
  }, [character]);

  const currentTranscript = activeLog[character.id] ?? [];
  const day2Pressure =
    settings.difficultyMode === 'inspector' &&
    (progress.triggeredPressureEvents ?? []).includes('day2-superintendent');

  const handleAskTopic = (topicId: string) => {
    const topic = character.topics.find((t) => t.id === topicId);
    if (!topic) return;
    askInterrogationTopic(character.id, topicId);

    setActiveLog((prev) => ({
      ...prev,
      [character.id]: [
        {
          kind: 'topic',
          title: topic.title,
          questionOrItem: topic.question,
          response: topic.response,
          demeanor: topic.demeanor,
          timelineSuggestion: topic.addsTimelineSuggestion,
        },
        ...(prev[character.id] ?? []),
      ],
    }));
  };

  const handlePresentEvidence = () => {
    if (!presentEvidenceId) return;
    const ev = discoveredEvidence.find((e) => e.id === presentEvidenceId);
    if (!ev) return;

    const result = presentEvidenceToCharacter(character.id, ev.id);
    setActiveLog((prev) => ({
      ...prev,
      [character.id]: [
        {
          kind: 'evidence',
          title: result.exposesContradiction
            ? `ยื่นหลักฐานหักล้างสำเร็จ: ${ev.code}`
            : result.mistakePenalty
              ? `พยานปฏิเสธหลักฐาน (เสียความร่วมมือ): ${ev.code}`
              : `แสดงหลักฐาน: ${ev.code}`,
          questionOrItem: `${ev.code} — ${ev.title}`,
          response: result.reaction,
          demeanor: result.demeanorShift,
          exposesContradiction: result.exposesContradiction,
        },
        ...(prev[character.id] ?? []),
      ],
    }));
    setPresentEvidenceId('');
  };

  const handleCrossExamine = () => {
    if (!selectedLineId || !crossExamEvidenceId) return;
    const line = testimonyLines.find((l) => l.id === selectedLineId);
    const ev = discoveredEvidence.find((e) => e.id === crossExamEvidenceId);
    if (!line || !ev) return;

    const result = crossExamineTestimonyLine(character.id, line.id, ev.id);
    setActiveLog((prev) => ({
      ...prev,
      [character.id]: [
        {
          kind: 'cross-exam',
          title: result.success
            ? `คัดค้านสำเร็จ! (OBJECTION!) — ${ev.code}`
            : `คำคัดค้านไม่ตรงประเด็น — ${ev.code}`,
          questionOrItem: `แย้งประโยค: “${line.text}” ด้วย ${ev.code} — ${ev.title}`,
          response: result.reaction,
          exposesContradiction: result.success,
          isInnocentLie: result.isInnocentLie,
          innocentLieReason: result.innocentLieReason,
        },
        ...(prev[character.id] ?? []),
      ],
    }));
    setCrossExamEvidenceId('');
  };

  if (isRoleBlocked) {
    return (
      <div className="noir-panel rounded-2xl p-8 max-w-2xl mx-auto text-center space-y-4 border border-burgundy-500/50">
        <div className="w-14 h-14 rounded-full bg-burgundy-900/60 border border-burgundy-500/60 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7 text-rose-300" />
        </div>
        <h2 className="font-serif text-2xl text-parchment-50">
          พื้นที่เฉพาะบทบาท: สายภาคสนามและสอบปากคำ ({settings.detectiveOneName})
        </h2>
        <p className="text-sm text-parchment-300 leading-relaxed">
          ในโหมดแบ่งบทบาท 2 คน (Asymmetric Co-op) มีเพียง <strong>{settings.detectiveOneName}</strong>{' '}
          เท่านั้นที่สามารถเข้าห้องสอบปากคำ ซักค้านพยาน และอ่านบันทึกพฤติกรรมลับของพยานได้
          ส่วน <strong>{settings.detectiveTwoName}</strong> รับผิดชอบหอจดหมายเหตุและห้องถอดรหัส
        </p>
        <button
          type="button"
          onClick={() => setActiveDetectiveTurn('D1')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold"
        >
          ส่งเครื่องให้ {settings.detectiveOneName} เข้าสอบปากคำ
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
      {/* Left Roster of Suspects & Witnesses */}
      <div className="lg:col-span-4 noir-panel rounded-xl p-4 flex flex-col max-h-[calc(100vh-11rem)]">
        <div className="mb-3">
          <h2 className="font-serif text-xl text-parchment-50">ห้องสอบปากคำและซักค้าน</h2>
          <p className="text-xs text-parchment-300/75">
            ผู้เกี่ยวข้อง {interviewable.length} คน • เปิดโปงข้อขัดแย้งแล้ว{' '}
            {progress.exposedContradictions.length} ประเด็น
          </p>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {interviewable.map((ch) => {
            const isSelected = ch.id === character.id;
            const askedCount = ch.topics.filter((t) => progress.askedTopicIds.includes(t.id)).length;
            const newUnlockedTopics = ch.topics.filter(
              (t) =>
                t.requiresEvidenceId &&
                progress.discoveredEvidenceIds.includes(t.requiresEvidenceId) &&
                !progress.askedTopicIds.includes(t.id)
            ).length;
            const charLawyered = (progress.witnessLawyeredIds ?? []).includes(ch.id);
            const charMistakes = (progress.witnessMistakes ?? {})[ch.id] ?? 0;

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setSelectedCharId(ch.id);
                  setSelectedLineId('');
                  setShowD2SecretImpression(false);
                }}
                className={`w-full text-left p-3 rounded-lg border transition-all flex items-center gap-3 relative ${
                  isSelected
                    ? 'bg-brass-500/15 border-brass-400'
                    : 'bg-charcoal-900/70 border-charcoal-800 hover:border-brass-500/40'
                }`}
              >
                <img
                  src={ch.portrait}
                  alt={ch.name}
                  className="w-14 h-14 rounded-lg object-cover border border-brass-500/40 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-parchment-50 truncate">
                      {ch.name}
                    </span>
                    <span className="text-[10px] font-mono text-brass-400 shrink-0">
                      อายุ {ch.age}
                    </span>
                  </div>
                  <div className="text-xs text-parchment-300/80 truncate">{ch.occupation}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                    <span className="px-1.5 py-0.5 rounded bg-charcoal-800 text-parchment-300">
                      ถามแล้ว {askedCount}/{ch.topics.length}
                    </span>
                    {newUnlockedTopics > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-brass-500 text-charcoal-950 font-bold animate-pulse">
                        +{newUnlockedTopics} คำถามใหม่!
                      </span>
                    )}
                    {charLawyered ? (
                      <span className="px-1.5 py-0.5 rounded bg-rose-900/80 text-rose-200 border border-rose-500/50">
                        เรียกทนายแล้ว
                      </span>
                    ) : (
                      stakesEnabled &&
                      charMistakes > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-900/60 text-amber-200">
                          ความร่วมมือ {3 - charMistakes}/3
                        </span>
                      )
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Exposed Contradictions Summary */}
        {progress.exposedContradictions.length > 0 && (
          <div className="mt-3 pt-3 border-t border-brass-500/20">
            <div className="text-xs font-mono text-rose-300 flex items-center gap-1.5 mb-2">
              <ShieldAlert className="w-3.5 h-3.5" /> ข้อขัดแย้งที่เปิดโปงแล้ว
            </div>
            <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
              {progress.exposedContradictions.map((c, idx) => (
                <div
                  key={idx}
                  className="text-[11px] bg-burgundy-900/35 border border-burgundy-700/50 rounded p-2 text-parchment-200 leading-snug"
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Active Interrogation Room */}
      <div className="lg:col-span-8 noir-panel rounded-xl p-5 flex flex-col max-h-[calc(100vh-11rem)] overflow-y-auto space-y-5">
        {/* Character Profile Header */}
        <div className="flex flex-col sm:flex-row gap-4 pb-4 border-b border-brass-500/20">
          <img
            src={character.portrait}
            alt={character.name}
            className="w-28 h-28 rounded-xl object-cover border-2 border-brass-500/50 shadow-dossier shrink-0"
          />
          <div className="flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-parchment-50">
                  {character.name}
                </h3>
                <div className="text-xs font-mono text-brass-300">
                  {character.englishName} • {character.role} • อายุ {character.age} ปี
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {stakesEnabled && (
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono ${
                      isLawyered
                        ? 'bg-rose-950/80 border-rose-500/60 text-rose-200'
                        : 'bg-charcoal-950 border-brass-500/35 text-parchment-200'
                    }`}
                    title="หากยื่นหลักฐานผิดพลาด 3 ครั้ง พยานจะขอเรียกทนายความ"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        cooperationLeft >= 2
                          ? 'text-emerald-400'
                          : cooperationLeft === 1
                            ? 'text-amber-400'
                            : 'text-rose-500'
                      }`}
                    />
                    ความร่วมมือ: {cooperationLeft}/3
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => pinCharacterToBoard(character.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-800 hover:bg-brass-500 hover:text-charcoal-950 text-xs text-brass-300 border border-brass-500/35 transition-colors"
                >
                  <Pin className="w-3.5 h-3.5" />
                  ปักหมุดลงกระดาน
                </button>
              </div>
            </div>
            <p className="text-xs text-parchment-200 leading-relaxed">{character.biography}</p>
            <div className="p-2.5 rounded-lg bg-charcoal-950/75 border border-charcoal-800 text-xs">
              <span className="font-mono text-brass-400">คำกล่าวอ้างที่อยู่ (Alibi เบื้องต้น): </span>
              <span className="text-parchment-200">{character.initialAlibi}</span>
            </div>
          </div>
        </div>

        {/* Day 2 Pressure Event Banner (Inspector Mode) */}
        {day2Pressure && character.id === 'julian' && (
          <div className="rounded-lg bg-amber-950/50 border border-amber-500/50 p-3 text-xs text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>แรงกดดันวันที่ 2:</strong> ผู้กำกับการกำลังจะออกหมายจับจูเลียน ทำให้เขาระแวงตำรวจหนักขึ้น —
              รีบแสดงหลักฐานยืนยันที่อยู่ท่าเรือเก่าก่อนเวลาหมด!
            </span>
          </div>
        )}

        {/* Asymmetric 2-Player Secret Field Impression (D1 Eyes Only) */}
        {settings.investigationMode === 'asymmetric' && activeDetectiveTurn === 'D1' && (
          <div className="rounded-xl bg-burgundy-950/40 border border-burgundy-500/45 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-rose-200 flex items-center gap-1.5 font-semibold">
                <EyeOff className="w-3.5 h-3.5" />
                บันทึกภาษากายลับเฉพาะ {settings.detectiveOneName} (เล่าให้ฝ่ายหอจดหมายเหตุฟังด้วยปากเปล่า!)
              </span>
              <button
                type="button"
                onClick={() => setShowD2SecretImpression((v) => !v)}
                className="px-2.5 py-1 rounded bg-burgundy-800 hover:bg-burgundy-700 text-[11px] text-parchment-50 font-semibold"
              >
                {showD2SecretImpression ? 'ซ่อนบันทึก' : 'เปิดอ่านเฉพาะ D1'}
              </button>
            </div>
            {showD2SecretImpression && (
              <div className="text-xs text-parchment-200 leading-relaxed pt-1 border-t border-burgundy-700/40 space-y-1">
                <p>
                  <strong>บุคลิกและจุดสังเกตภาคสนาม:</strong> {character.personality}
                </p>
                {character.personalRedHerring && (
                  <p className="text-amber-200/90">
                    <strong>เบาะแสความลับส่วนตัวที่สังเกตได้:</strong> {character.personalRedHerring.title} —{' '}
                    {character.personalRedHerring.detail}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Witness Lawyered-Up Lockout Notice */}
        {isLawyered && (
          <div className="rounded-xl bg-rose-950/60 border border-rose-500/60 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-rose-200 flex items-center gap-1.5">
                <Scale className="w-4 h-4" /> {character.name} ขอให้ทนายความเข้าร่วม!
              </div>
              <p className="text-xs text-rose-200/80">
                เนื่องจากยื่นหลักฐานไม่ตรงประเด็นครบ 3 ครั้ง พยานจึงระงับการตอบคำถามพิเศษและการซักค้านชั่วคราว
              </p>
            </div>
            <button
              type="button"
              onClick={() => requestOfficialSummons(character.id)}
              className="px-3.5 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-bold shrink-0"
            >
              ขอหมายเรียกสารวัตรเกรย์ {settings.difficultyMode === 'inspector' ? '(-2 ชม.)' : ''}
            </button>
          </div>
        )}

        {/* Ace Attorney Style Line-by-Line Cross-Examination */}
        <div className="rounded-xl bg-charcoal-950/85 border border-brass-500/35 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono uppercase tracking-wider text-brass-300 flex items-center gap-1.5 font-semibold">
              <Gavel className="w-4 h-4 text-rose-400" />
              โหมดซักค้านทีละประโยค (Cross-Examination — เลือกประโยคที่โกหก + หลักฐานแย้ง)
            </div>
            {stakesEnabled && (
              <span className="text-[11px] text-amber-300/90">
                ผิด 1 ครั้ง = เสียความร่วมมือ 1 แต้ม
              </span>
            )}
          </div>

          <div className="space-y-2">
            {testimonyLines.map((line, idx) => {
              const isBroken = brokenLines.includes(line.id);
              const isSelected = selectedLineId === line.id;
              return (
                <button
                  key={line.id}
                  type="button"
                  disabled={isLawyered}
                  onClick={() => setSelectedLineId(line.id)}
                  className={`w-full text-left p-3 rounded-lg border text-xs transition-all flex items-start gap-2.5 ${
                    isBroken
                      ? 'bg-sage-900/30 border-emerald-500/45 text-emerald-100'
                      : isSelected
                        ? 'bg-burgundy-900/40 border-brass-400 ring-1 ring-brass-400/50 text-parchment-50'
                        : 'bg-charcoal-900/80 border-charcoal-800 text-parchment-200 hover:border-brass-500/45'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-charcoal-800 text-brass-300 font-mono text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="flex-1">
                    <div className="leading-relaxed">“{line.text}”</div>
                    {isBroken && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-200 border border-emerald-500/40">
                          <CheckCircle2 className="w-3 h-3" /> หักล้างคำให้การแล้ว
                        </span>
                        {line.isInnocentLie && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-amber-900/60 text-amber-200 border border-amber-500/40">
                            <UserCheck className="w-3 h-3" /> คำโกหกของผู้บริสุทธิ์?
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <select
              value={crossExamEvidenceId}
              disabled={isLawyered || !selectedLineId}
              onChange={(e) => setCrossExamEvidenceId(e.target.value)}
              className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-lg px-3 py-2 text-xs text-parchment-100 focus:outline-none focus:border-brass-500 disabled:opacity-45"
            >
              <option value="">
                {selectedLineId
                  ? '-- เลือกหลักฐานที่ขัดกับประโยคที่เลือก --'
                  : '-- คลิกเลือกประโยคคำให้การด้านบนก่อน --'}
              </option>
              {discoveredEvidence.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.code} — {ev.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={isLawyered || !selectedLineId || !crossExamEvidenceId}
              onClick={handleCrossExamine}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-burgundy-700 hover:bg-burgundy-600 disabled:opacity-40 text-parchment-50 text-xs font-bold transition-colors shrink-0"
            >
              <Gavel className="w-3.5 h-3.5" />
              คัดค้าน! (OBJECTION)
            </button>
          </div>
        </div>

        {/* Interrogation Actions: Topics + Direct Evidence Presentation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Topics */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-brass-300 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> หัวข้อคำถามสอบปากคำ
              {settings.difficultyMode === 'inspector' && (
                <span className="text-[10px] text-parchment-400 ml-auto">(1 ชม./หัวข้อใหม่)</span>
              )}
            </div>
            <div className="space-y-2">
              {character.topics.map((topic) => {
                const lockedByEvidence =
                  Boolean(topic.requiresEvidenceId) &&
                  !progress.discoveredEvidenceIds.includes(topic.requiresEvidenceId!);
                const lockedByLawyer = isLawyered && !progress.askedTopicIds.includes(topic.id);
                const asked = progress.askedTopicIds.includes(topic.id);

                if (lockedByEvidence) {
                  return (
                    <div
                      key={topic.id}
                      className="p-3 rounded-lg bg-charcoal-950/50 border border-dashed border-charcoal-700 text-xs text-parchment-400/70"
                    >
                      🔒 หัวข้อพิเศษ (ปลดล็อกเมื่อค้นพบหลักฐาน {topic.requiresEvidenceId})
                    </div>
                  );
                }

                if (lockedByLawyer) {
                  return (
                    <div
                      key={topic.id}
                      className="p-3 rounded-lg bg-rose-950/30 border border-dashed border-rose-700/50 text-xs text-rose-300/80"
                    >
                      ⚖️ ถูกล็อกชั่วคราว — พยานขอให้ทนายความเข้าร่วม (ขอหมายเรียกสารวัตรเกรย์ด้านบน)
                    </div>
                  );
                }

                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleAskTopic(topic.id)}
                    className={`w-full text-left p-3 rounded-lg border text-xs transition-all flex items-start justify-between gap-2 ${
                      asked
                        ? 'bg-charcoal-900/60 border-sage-700/50 text-parchment-200 hover:border-brass-400'
                        : 'bg-charcoal-850 border-brass-500/40 text-parchment-50 hover:bg-brass-500/15'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-sm flex items-center gap-1.5">
                        {topic.requiresEvidenceId && !asked && (
                          <Sparkles className="w-3.5 h-3.5 text-brass-400" />
                        )}
                        {topic.title}
                      </div>
                      <div className="text-parchment-300/80 mt-0.5 line-clamp-2">
                        “{topic.question}”
                      </div>
                    </div>
                    {asked && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direct Present Evidence */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
              <FileSearch className="w-3.5 h-3.5" /> ยื่นหลักฐานโดยตรงต่อหน้าพยาน
            </div>
            <div className="rounded-lg bg-burgundy-900/15 border border-burgundy-700/40 p-3.5 space-y-3">
              <p className="text-xs text-parchment-300 leading-relaxed">
                เลือกหลักฐานที่เกี่ยวข้องโดยตรงกับ {character.name} เพื่อซักถามหรือเปิดโปงความลับ
                {stakesEnabled && (
                  <span className="block text-amber-300/90 mt-1">
                    ระวัง: ยื่นหลักฐานที่ไม่เกี่ยวข้องจะลดความร่วมมือของพยาน!
                  </span>
                )}
              </p>
              <select
                value={presentEvidenceId}
                disabled={isLawyered}
                onChange={(e) => setPresentEvidenceId(e.target.value)}
                className="w-full bg-charcoal-950 border border-charcoal-700 rounded-lg px-3 py-2 text-xs text-parchment-100 focus:outline-none focus:border-brass-500 disabled:opacity-45"
              >
                <option value="">-- เลือกหลักฐานที่จะนำมาอ้างอิง --</option>
                {discoveredEvidence.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.code} — {ev.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!presentEvidenceId || isLawyered}
                onClick={handlePresentEvidence}
                className="w-full py-2 rounded-lg bg-burgundy-700 hover:bg-burgundy-600 disabled:opacity-40 text-parchment-50 text-xs font-semibold transition-colors"
              >
                แสดงหลักฐานต่อหน้า {character.name}
              </button>
            </div>
          </div>
        </div>

        {/* Live Interrogation Transcript Feed */}
        <div className="space-y-3 pt-2 border-t border-brass-500/20">
          <div className="text-xs font-mono uppercase tracking-wider text-parchment-400">
            บันทึกการสอบปากคำปัจจุบัน
          </div>
          {currentTranscript.length === 0 ? (
            <div className="rounded-lg bg-charcoal-950/60 border border-charcoal-800 p-6 text-center text-xs text-parchment-400">
              เลือกประโยคซักค้าน หัวข้อคำถาม หรือยื่นหลักฐานด้านบนเพื่อเริ่มสอบปากคำ {character.name}
            </div>
          ) : (
            currentTranscript.map((entry, idx) => (
              <div
                key={idx}
                className={`rounded-xl p-4 border space-y-2 ${
                  entry.exposesContradiction
                    ? 'bg-burgundy-900/25 border-burgundy-500/70'
                    : 'bg-charcoal-950/80 border-brass-500/25'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-brass-300 flex items-center gap-1.5">
                    {entry.exposesContradiction && (
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                    )}
                    {entry.title}
                  </span>
                  {entry.demeanor && (
                    <span className="text-[11px] italic text-amber-300/90">
                      ท่าที: {entry.demeanor}
                    </span>
                  )}
                </div>
                <div className="text-xs text-parchment-400">
                  {entry.kind === 'evidence'
                    ? 'ยื่นหลักฐาน: '
                    : entry.kind === 'cross-exam'
                      ? 'ซักค้าน: '
                      : 'คำถาม: '}
                  <span className="text-parchment-200">{entry.questionOrItem}</span>
                </div>
                <blockquote className="text-sm text-parchment-50 leading-relaxed pl-3 border-l-2 border-brass-500/60">
                  “{entry.response}”
                </blockquote>

                {/* Innocent Liar Reveal Callout */}
                {entry.isInnocentLie && entry.innocentLieReason && (
                  <div className="mt-2 p-3 rounded-lg bg-amber-950/55 border border-amber-500/50 text-xs text-amber-100 space-y-1">
                    <div className="font-mono font-bold text-amber-300 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5" />
                      ข้อสังเกตนักสืบ — แยก &quot;คนโกหกที่บริสุทธิ์&quot; ออกจากฆาตกร!
                    </div>
                    <p className="leading-relaxed">{entry.innocentLieReason}</p>
                  </div>
                )}

                {entry.timelineSuggestion && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const s = entry.timelineSuggestion!;
                        addTimelineEntry({
                          date: s.date,
                          time: s.time,
                          title: s.title,
                          location: caseDef.primaryLocationLabel ?? 'Ashford City',
                          characters: character.name,
                          source: `คำให้การ ${character.name}`,
                          reliability: s.reliability,
                          notes: s.detail,
                          ownerTag: activeDetectiveTurn,
                        });
                        pushToast({
                          title: 'เพิ่มเหตุการณ์ลง Timeline เรียบร้อยแล้ว',
                          description: `${s.time} — ${s.title}`,
                          tone: 'info',
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-sage-800/70 hover:bg-sage-700 text-emerald-100 text-xs border border-emerald-500/40"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <Clock className="w-3 h-3" />
                      บันทึกข้อมูลเวลานี้ลง Timeline ({entry.timelineSuggestion.time})
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
