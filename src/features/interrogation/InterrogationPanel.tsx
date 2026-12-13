import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileSearch,
  MessageSquare,
  Pin,
  PlusCircle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { CaseDefinition, CaseProgressState, CharacterProfile } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';

interface Props {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

interface DialogueEntry {
  kind: 'topic' | 'evidence';
  title: string;
  questionOrItem: string;
  response: string;
  demeanor?: string;
  exposesContradiction?: boolean;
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
    askInterrogationTopic,
    presentEvidenceToCharacter,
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
  const [activeLog, setActiveLog] = useState<Record<string, DialogueEntry[]>>({});

  const character: CharacterProfile =
    interviewable.find((c) => c.id === selectedCharId) ?? interviewable[0];

  const discoveredEvidence = useMemo(
    () => caseDef.evidence.filter((e) => progress.discoveredEvidenceIds.includes(e.id)),
    [caseDef.evidence, progress.discoveredEvidenceIds]
  );

  const currentTranscript = activeLog[character.id] ?? [];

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
      {/* Left Roster of 7 Suspects & Witnesses */}
      <div className="lg:col-span-4 noir-panel rounded-xl p-4 flex flex-col max-h-[calc(100vh-11rem)]">
        <div className="mb-3">
          <h2 className="font-serif text-xl text-parchment-50">ห้องสอบปากคำและพยาน</h2>
          <p className="text-xs text-parchment-300/75">
            เลือกผู้เกี่ยวข้อง ({interviewable.length} คน) • พบข้อขัดแย้งแล้ว{' '}
            {progress.exposedContradictions.length} ประเด็น
          </p>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {interviewable.map((ch) => {
            const isSelected = ch.id === character.id;
            const askedCount = ch.topics.filter((t) => progress.askedTopicIds.includes(t.id)).length;
            const presentedCount = (progress.presentedEvidenceLog[ch.id] ?? []).length;

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedCharId(ch.id)}
                className={`w-full text-left p-3 rounded-lg border transition-all flex items-center gap-3 ${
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
                  <div className="mt-1.5 flex items-center gap-2 text-[10px] font-mono">
                    <span className="px-1.5 py-0.5 rounded bg-charcoal-800 text-parchment-300">
                      ถามแล้ว {askedCount}/{ch.topics.length}
                    </span>
                    {presentedCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-burgundy-900/60 text-rose-200">
                        ยื่นหลักฐาน {presentedCount}
                      </span>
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
              <button
                type="button"
                onClick={() => pinCharacterToBoard(character.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-800 hover:bg-brass-500 hover:text-charcoal-950 text-xs text-brass-300 border border-brass-500/35 transition-colors"
              >
                <Pin className="w-3.5 h-3.5" />
                ปักหมุดบุคคลลงกระดาน
              </button>
            </div>
            <p className="text-xs text-parchment-200 leading-relaxed">{character.biography}</p>
            <div className="p-2.5 rounded-lg bg-charcoal-950/75 border border-charcoal-800 text-xs">
              <span className="font-mono text-brass-400">คำกล่าวอ้างที่อยู่ (Alibi เบื้องต้น): </span>
              <span className="text-parchment-200">{character.initialAlibi}</span>
            </div>
          </div>
        </div>

        {/* Interrogation Actions: Topics + Present Evidence */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Topics */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-brass-300 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> หัวข้อคำถามสอบปากคำ
            </div>
            <div className="space-y-2">
              {character.topics.map((topic) => {
                const locked =
                  Boolean(topic.requiresEvidenceId) &&
                  !progress.discoveredEvidenceIds.includes(topic.requiresEvidenceId!);
                const asked = progress.askedTopicIds.includes(topic.id);

                if (locked) {
                  return (
                    <div
                      key={topic.id}
                      className="p-3 rounded-lg bg-charcoal-950/50 border border-dashed border-charcoal-700 text-xs text-parchment-400/70"
                    >
                      🔒 หัวข้อพิเศษ (ปลดล็อกเมื่อค้นพบหลักฐาน {topic.requiresEvidenceId})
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
                        {topic.requiresEvidenceId && (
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

          {/* Present Evidence to Catch Lies */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
              <FileSearch className="w-3.5 h-3.5" /> ยื่นหลักฐานแย้งคำให้การ
            </div>
            <div className="rounded-lg bg-burgundy-900/15 border border-burgundy-700/40 p-3.5 space-y-3">
              <p className="text-xs text-parchment-300 leading-relaxed">
                เลือกหลักฐานที่คุณสงสัยว่าขัดแย้งกับคำพูดหรือเชื่อมโยงกับ {character.name}{' '}
                เพื่อกดดันและเปิดโปงความจริงที่ซ่อนอยู่
              </p>
              <select
                value={presentEvidenceId}
                onChange={(e) => setPresentEvidenceId(e.target.value)}
                className="w-full bg-charcoal-950 border border-charcoal-700 rounded-lg px-3 py-2 text-xs text-parchment-100 focus:outline-none focus:border-brass-500"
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
                disabled={!presentEvidenceId}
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
              เลือกหัวข้อคำถามหรือยื่นหลักฐานด้านบนเพื่อเริ่มสอบปากคำ {character.name}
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
                  {entry.kind === 'evidence' ? 'ยื่นหลักฐาน: ' : 'คำถาม: '}
                  <span className="text-parchment-200">{entry.questionOrItem}</span>
                </div>
                <blockquote className="text-sm text-parchment-50 leading-relaxed pl-3 border-l-2 border-brass-500/60">
                  “{entry.response}”
                </blockquote>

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
                          location: 'คฤหาสน์แบล็กวูด / เมืองแอชฟอร์ด',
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
