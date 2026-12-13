import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Eye,
  Plus,
  Search,
  Square,
  Tag,
  Trash2,
} from 'lucide-react';
import { CaseDefinition, CaseProgressState, NotebookEntry } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';

interface Props {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

const CAT_LABELS: Record<NotebookEntry['category'], { label: string; cls: string }> = {
  hypothesis: { label: 'สมมติฐาน', cls: 'bg-brass-500/20 text-brass-300 border-brass-500/40' },
  question: { label: 'คำถามค้างคา', cls: 'bg-navy-700/50 text-sky-200 border-sky-400/40' },
  observation: { label: 'ข้อสังเกต', cls: 'bg-sage-800/50 text-emerald-200 border-emerald-500/40' },
  contradiction: {
    label: 'จุดขัดแย้ง',
    cls: 'bg-burgundy-900/50 text-rose-200 border-burgundy-500/60',
  },
};

export const NotebookPanel: React.FC<Props> = ({ caseDef, progress }) => {
  const {
    activeDetectiveTurn,
    settings,
    addNotebookEntry,
    updateNotebookEntry,
    removeNotebookEntry,
    openEvidenceViewer,
    setActiveTab,
  } = useGameStore();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NotebookEntry['category']>('hypothesis');
  const [content, setContent] = useState('');
  const [linkedIds, setLinkedIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<NotebookEntry['category'] | 'all'>('all');

  const discoveredEvidence = useMemo(
    () => caseDef.evidence.filter((e) => progress.discoveredEvidenceIds.includes(e.id)),
    [caseDef.evidence, progress.discoveredEvidenceIds]
  );

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return progress.notebookEntries.filter((n) => {
      if (filterCat !== 'all' && n.category !== filterCat) return false;
      if (!q) return true;
      return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
    });
  }, [progress.notebookEntries, search, filterCat]);

  const toggleLinkId = (id: string) => {
    setLinkedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    addNotebookEntry({
      title: title.trim(),
      category,
      content: content.trim(),
      linkedEvidenceIds: linkedIds,
      authorTag: activeDetectiveTurn,
      resolved: false,
    });
    setTitle('');
    setContent('');
    setLinkedIds([]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
      {/* Left: Compose New Detective Note */}
      <form
        onSubmit={handleCreate}
        className="lg:col-span-4 noir-panel rounded-xl p-5 space-y-3.5 h-fit"
      >
        <div>
          <h2 className="font-serif text-xl text-parchment-50 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-brass-400" />
            สมุดบันทึกคู่หูนักสืบ
          </h2>
          <p className="text-xs text-parchment-300/75 mt-1">
            บันทึกสมมติฐาน รายการคำถาม และอ้างอิงรหัสหลักฐาน — บันทึกอัตโนมัติลงเครื่อง
          </p>
        </div>

        <div>
          <label className="block text-xs text-brass-300 mb-1">หัวข้อบันทึก *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="เช่น ทฤษฎีกลไกน้ำแข็งละลาย 90 นาที"
            className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100"
          />
        </div>

        <div>
          <label className="block text-xs text-brass-300 mb-1">หมวดหมู่</label>
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(CAT_LABELS) as NotebookEntry['category'][]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                  category === c
                    ? 'bg-brass-500 text-charcoal-950 border-brass-400 font-semibold'
                    : 'bg-charcoal-900 text-parchment-300 border-charcoal-700'
                }`}
              >
                {CAT_LABELS[c].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs text-brass-300 mb-1">เนื้อหาบันทึก *</label>
          <textarea
            rows={4}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="เขียนเหตุผล หลักฐานอ้างอิง หรือคำถามที่อยากให้คู่หูช่วยตรวจสอบ..."
            className="w-full px-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100"
          />
        </div>

        <div>
          <label className="block text-xs text-brass-300 mb-1.5 flex items-center gap-1">
            <Tag className="w-3.5 h-3.5" /> เชื่อมโยงรหัสหลักฐาน ({linkedIds.length})
          </label>
          <div className="max-h-28 overflow-y-auto flex flex-wrap gap-1.5 p-2 rounded-lg bg-charcoal-950 border border-charcoal-800">
            {discoveredEvidence.map((ev) => {
              const selected = linkedIds.includes(ev.id);
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => toggleLinkId(ev.id)}
                  className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
                    selected
                      ? 'bg-brass-500 text-charcoal-950 border-brass-400 font-semibold'
                      : 'bg-charcoal-900 text-parchment-300 border-charcoal-700'
                  }`}
                >
                  {ev.code}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          บันทึกโดย {activeDetectiveTurn === 'D1' ? settings.detectiveOneName : settings.detectiveTwoName}
        </button>
      </form>

      {/* Right: Notebook Entries Feed */}
      <div className="lg:col-span-8 noir-panel rounded-xl p-5 flex flex-col max-h-[calc(100vh-11rem)]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-brass-500/20">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-parchment-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาข้อความในสมุดบันทึก..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-charcoal-950 border border-charcoal-700 text-sm text-parchment-100"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCat('all')}
              className={`px-2.5 py-1.5 rounded-lg text-xs border ${
                filterCat === 'all'
                  ? 'bg-brass-500 text-charcoal-950 border-brass-400 font-semibold'
                  : 'bg-charcoal-900 text-parchment-300 border-charcoal-700'
              }`}
            >
              ทั้งหมด ({progress.notebookEntries.length})
            </button>
            {(Object.keys(CAT_LABELS) as NotebookEntry['category'][]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFilterCat(c)}
                className={`px-2.5 py-1.5 rounded-lg text-xs border ${
                  filterCat === c
                    ? 'bg-brass-500 text-charcoal-950 border-brass-400 font-semibold'
                    : 'bg-charcoal-900 text-parchment-300 border-charcoal-700'
                }`}
              >
                {CAT_LABELS[c].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {filteredNotes.map((note) => {
            const cat = CAT_LABELS[note.category];
            return (
              <div
                key={note.id}
                className={`rounded-xl p-4 border transition-opacity ${
                  note.resolved
                    ? 'bg-charcoal-950/60 border-charcoal-800 opacity-70'
                    : 'bg-charcoal-900/80 border-charcoal-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateNotebookEntry(note.id, { resolved: !note.resolved })}
                      className="text-brass-400 hover:text-brass-300"
                      title={note.resolved ? 'ทำเครื่องหมายว่ายังไม่คลี่คลาย' : 'ทำเครื่องหมายว่าคลี่คลายแล้ว'}
                    >
                      {note.resolved ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                    <span className={`text-[11px] px-2 py-0.5 rounded border ${cat.cls}`}>
                      {cat.label}
                    </span>
                    <span className="text-[11px] font-mono text-parchment-400">
                      โดย {note.authorTag}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeNotebookEntry(note.id)}
                    className="p-1 text-parchment-400 hover:text-rose-400"
                    title="ลบบันทึก"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h4
                  className={`font-semibold text-base ${
                    note.resolved ? 'line-through text-parchment-400' : 'text-parchment-50'
                  }`}
                >
                  {note.title}
                </h4>
                <p className="text-sm text-parchment-200 mt-1.5 whitespace-pre-line leading-relaxed">
                  {note.content}
                </p>

                {note.linkedEvidenceIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3 pt-2.5 border-t border-charcoal-800">
                    {note.linkedEvidenceIds.map((eid) => (
                      <button
                        key={eid}
                        type="button"
                        onClick={() => {
                          openEvidenceViewer(eid);
                          setActiveTab('evidence');
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-charcoal-950 border border-brass-500/35 text-brass-300 hover:bg-brass-500 hover:text-charcoal-950"
                      >
                        <Eye className="w-3 h-3" />
                        {eid}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {filteredNotes.length === 0 && (
            <div className="text-center py-12 text-xs text-parchment-400">
              ยังไม่มีบันทึกในหมวดหมู่นี้
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
