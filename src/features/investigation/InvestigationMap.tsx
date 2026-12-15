import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Eye,
  History,
  Lock,
  MapPin,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { ASHFORD_LOCATIONS } from '../../data/locations/ashfordCity';
import { CaseDefinition, CaseProgressState, CityLocation } from '../../types/game';
import { useGameStore } from '../../stores/useGameStore';
import { audioEngine } from '../../services/audioEngine';
import { getLocationInspectionForCase } from '../../services/caseEngine';

interface Props {
  caseDef: CaseDefinition;
  progress: CaseProgressState;
}

export const InvestigationMap: React.FC<Props> = ({ caseDef, progress }) => {
  const {
    activeDetectiveTurn,
    settings,
    setActiveDetectiveTurn,
    visitLocation,
    inspectLocationPoint,
    openEvidenceViewer,
    setActiveTab,
  } = useGameStore();
  const [showAll25, setShowAll25] = useState(false);
  const [selectedLocId, setSelectedLocId] = useState<string>(caseDef.primaryLocationId);
  const isFieldBlocked = settings.investigationMode === 'asymmetric' && activeDetectiveTurn !== 'D1';

  useEffect(() => {
    setSelectedLocId(caseDef.primaryLocationId);
  }, [caseDef.id, caseDef.primaryLocationId]);

  const activeCaseLocations = ASHFORD_LOCATIONS.filter(
    (l) => getLocationInspectionForCase(caseDef, l).active
  );

  const visibleLocations = showAll25
    ? ASHFORD_LOCATIONS
    : ASHFORD_LOCATIONS.filter(
        (l) => getLocationInspectionForCase(caseDef, l).active || l.id === 'detective-agency'
      );

  const selectedLocation: CityLocation =
    ASHFORD_LOCATIONS.find((l) => l.id === selectedLocId) ?? ASHFORD_LOCATIONS[0];
  const selectedInspection = getLocationInspectionForCase(caseDef, selectedLocation);

  const handleSelectLocation = (loc: CityLocation) => {
    audioEngine.playSfx('click');
    setSelectedLocId(loc.id);
    visitLocation(loc.id);
  };

  const getLocationProgress = (loc: CityLocation) => {
    const info = getLocationInspectionForCase(caseDef, loc);
    if (info.points.length === 0) return { done: 0, total: 0 };
    const done = info.points.filter((p) => progress.completedInspectionPointIds.includes(p.id)).length;
    return { done, total: info.points.length };
  };

  const totalPoints = activeCaseLocations.reduce(
    (sum, l) => sum + getLocationInspectionForCase(caseDef, l).points.length,
    0
  );
  const completedPoints = activeCaseLocations.reduce(
    (sum, l) => sum + getLocationProgress(l).done,
    0
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
      {/* Left: Illustrated Ashford City Map */}
      <div className="lg:col-span-7 xl:col-span-8 noir-panel rounded-xl p-4 flex flex-col max-h-[calc(100vh-11rem)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="font-serif text-xl text-parchment-50 flex items-center gap-2">
              <Compass className="w-5 h-5 text-brass-400" />
              แผนที่เมืองแอชฟอร์ด (ASHFORD CITY • 1994)
            </h2>
            <p className="text-xs text-parchment-300/75">
              สำรวจจุดตรวจค้น{caseDef.caseNumber}แล้ว {completedPoints} / {totalPoints} จุด • เมืองทั้งหมด 25 เขต
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAll25(false)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                !showAll25
                  ? 'bg-brass-500 text-charcoal-950 border-brass-400 font-semibold'
                  : 'bg-charcoal-900 text-parchment-300 border-charcoal-700'
              }`}
            >
              จุดสืบสวนคดีนี้ ({activeCaseLocations.length} แห่ง)
            </button>
            <button
              type="button"
              onClick={() => setShowAll25(true)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                showAll25
                  ? 'bg-brass-500 text-charcoal-950 border-brass-400 font-semibold'
                  : 'bg-charcoal-900 text-parchment-300 border-charcoal-700'
              }`}
            >
              ทั้งเมืองแอชฟอร์ด (25 แห่ง)
            </button>
          </div>
        </div>

        <div className="relative flex-1 rounded-lg overflow-hidden border border-brass-500/35 bg-navy-950 min-h-[380px]">
          <img
            src="/images/ashford-city-map.jpg"
            alt="แผนที่เมืองแอชฟอร์ด"
            className="w-full h-full object-cover opacity-90 select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/60 via-transparent to-charcoal-950/35 pointer-events-none" />

          {visibleLocations.map((loc) => {
            const isSelected = loc.id === selectedLocation.id;
            const info = getLocationInspectionForCase(caseDef, loc);
            const prog = getLocationProgress(loc);
            const hasPendingClues = prog.total > 0 && prog.done < prog.total;
            const isFullyDone = prog.total > 0 && prog.done === prog.total;

            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelectLocation(loc)}
                style={{ left: `${loc.xPercent}%`, top: `${loc.yPercent}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 group transition-all ${
                  isSelected ? 'z-30 scale-110' : info.active ? 'z-20' : 'z-10'
                }`}
              >
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium border shadow-lg whitespace-nowrap ${
                    isSelected
                      ? 'bg-brass-400 text-charcoal-950 border-parchment-50 font-bold ring-2 ring-brass-300/60'
                      : hasPendingClues
                        ? 'bg-burgundy-800/95 text-parchment-50 border-brass-400 hover:bg-burgundy-700'
                        : isFullyDone
                          ? 'bg-sage-800/95 text-emerald-100 border-emerald-400/70'
                          : 'bg-charcoal-950/85 text-parchment-300 border-charcoal-600 hover:border-brass-500'
                  }`}
                >
                  {isFullyDone ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />
                  ) : (
                    <MapPin className="w-3 h-3 shrink-0" />
                  )}
                  <span className={info.active || isSelected ? 'inline' : 'hidden xl:inline'}>
                    {loc.name.split(' ')[0]}
                  </span>
                  {prog.total > 0 && (
                    <span className="font-mono text-[10px] opacity-90">
                      {prog.done}/{prog.total}
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          <div className="absolute bottom-3 left-3 bg-charcoal-950/90 border border-brass-500/30 rounded-lg px-3 py-2 flex flex-wrap gap-3 text-[11px]">
            <span className="flex items-center gap-1.5 text-parchment-200">
              <span className="w-2.5 h-2.5 rounded-full bg-burgundy-700 border border-brass-400" />
              มีเบาะแสให้ตรวจค้น
            </span>
            <span className="flex items-center gap-1.5 text-parchment-200">
              <span className="w-2.5 h-2.5 rounded-full bg-sage-700 border border-emerald-400" />
              ตรวจค้นครบแล้ว
            </span>
            <span className="flex items-center gap-1.5 text-parchment-300">
              <span className="w-2.5 h-2.5 rounded-full bg-charcoal-800 border border-charcoal-500" />
              สถานที่ในจักรวาล Ashford
            </span>
          </div>
        </div>
      </div>

      {/* Right: Selected Location Dossier & Field Inspection Actions */}
      <div className="lg:col-span-5 xl:col-span-4 noir-panel rounded-xl p-4 flex flex-col max-h-[calc(100vh-11rem)] overflow-y-auto space-y-4">
        {selectedLocation.image ? (
          <div className="relative h-40 rounded-lg overflow-hidden border border-brass-500/30 shrink-0">
            <img
              src={selectedLocation.image}
              alt={selectedLocation.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-transparent to-transparent" />
            <div className="absolute bottom-2.5 left-3 right-3">
              <div className="text-[11px] font-mono text-brass-300">{selectedLocation.district}</div>
              <h3 className="font-serif text-xl font-semibold text-parchment-50 leading-tight">
                {selectedLocation.name}
              </h3>
              <div className="text-[11px] font-mono text-parchment-300/80">
                {selectedLocation.englishName}
              </div>
            </div>
          </div>
        ) : (
          <div className="border-b border-brass-500/20 pb-3">
            <div className="text-xs font-mono text-brass-400">{selectedLocation.district}</div>
            <h3 className="font-serif text-2xl font-semibold text-parchment-50">
              {selectedLocation.name}
            </h3>
            <div className="text-xs font-mono text-parchment-400">
              {selectedLocation.englishName}
            </div>
          </div>
        )}

        <p className="text-sm text-parchment-200 leading-relaxed">{selectedLocation.description}</p>

        <div className="rounded-lg bg-charcoal-950/75 border border-charcoal-800 p-3">
          <div className="text-xs font-mono text-brass-400 flex items-center gap-1.5 mb-1">
            <History className="w-3.5 h-3.5" /> ประวัติและเบื้องหลังสถานที่
          </div>
          <p className="text-xs text-parchment-300 leading-relaxed">{selectedLocation.history}</p>
        </div>

        {selectedInspection.associatedCharacterIds &&
          selectedInspection.associatedCharacterIds.length > 0 && (
            <div>
              <div className="text-xs font-mono text-brass-300 flex items-center gap-1.5 mb-2">
                <Users className="w-3.5 h-3.5" /> บุคคลที่เกี่ยวข้องกับสถานที่นี้
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedInspection.associatedCharacterIds.map((cid) => {
                  const ch = caseDef.characters.find((c) => c.id === cid);
                  if (!ch) return null;
                  return (
                    <span
                      key={cid}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-charcoal-900 border border-charcoal-700 text-xs text-parchment-200"
                    >
                      <img
                        src={ch.portrait}
                        alt={ch.name}
                        className="w-4 h-4 rounded-full object-cover"
                      />
                      {ch.name}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

        {selectedInspection.points.length > 0 ? (
          <div className="space-y-3 pt-2 border-t border-brass-500/20">
            <span className="text-xs font-mono uppercase tracking-wider text-brass-300 flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5" /> ปฏิบัติการลงพื้นที่ตรวจค้น ({caseDef.caseNumber})
            </span>
            {selectedInspection.narrative && (
              <p className="text-xs italic text-parchment-300/90 leading-relaxed">
                “{selectedInspection.narrative}”
              </p>
            )}
            <div className="space-y-2.5">
              {selectedInspection.points.map((pt) => {
                const done = progress.completedInspectionPointIds.includes(pt.id);
                return (
                  <div
                    key={pt.id}
                    className={`rounded-lg p-3 border transition-colors ${
                      done
                        ? 'bg-sage-800/20 border-sage-600/40'
                        : 'bg-charcoal-900/90 border-brass-500/35'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-parchment-50">{pt.title}</h4>
                      {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </div>
                    <p className="text-xs text-parchment-300 mt-1 leading-relaxed">
                      {pt.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {!done ? (
                        isFieldBlocked ? (
                          <button
                            type="button"
                            onClick={() => setActiveDetectiveTurn('D1')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-burgundy-800 hover:bg-burgundy-700 text-parchment-50 text-xs font-semibold transition-colors"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            ให้ {settings.detectiveOneName} (สายภาคสนาม) ลงพื้นที่ตรวจค้น
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => inspectLocationPoint(selectedLocation.id, pt.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brass-500 hover:bg-brass-400 text-charcoal-950 text-xs font-semibold transition-colors"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            เข้าตรวจสอบและเก็บหลักฐาน
                            {settings.difficultyMode === 'inspector' ? ' (-2 ชม.)' : ''}
                          </button>
                        )
                      ) : (
                        pt.unlocksEvidenceIds.map((eid) => (
                          <button
                            key={eid}
                            type="button"
                            onClick={() => {
                              openEvidenceViewer(eid);
                              setActiveTab('evidence');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-charcoal-800 hover:bg-brass-600 hover:text-charcoal-950 text-xs text-brass-300 border border-brass-500/30 transition-colors"
                          >
                            <Eye className="w-3 h-3" />
                            เปิดดู {eid}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-charcoal-900/60 border border-charcoal-800 p-4 text-xs text-parchment-300/80 leading-relaxed">
            สถานที่นี้เป็นส่วนหนึ่งของจักรวาล <strong>Ashford City</strong> และเชื่อมโยงกับคดีอื่นในแคมเปญ
            THE ASHFORD FILES (ไม่มีจุดตรวจค้นเพิ่มเติมใน {caseDef.caseNumber})
          </div>
        )}
      </div>
    </div>
  );
};
