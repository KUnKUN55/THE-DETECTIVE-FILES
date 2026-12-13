import React, { useState } from 'react';
import { EvidenceItem } from '../types/game';
import { Eye, MapPin, ShieldAlert, Volume2 } from 'lucide-react';
import { audioEngine } from '../services/audioEngine';

interface Props {
  evidence: EvidenceItem;
  zoom?: number;
}

/**
 * Renders authentic high-legibility archival documents, interactive crime scene hotspots,
 * and an interactive Blackwood Mansion SVG blueprint — ensuring zero garbled AI text.
 */
export const ArchivalDocumentRenderer: React.FC<Props> = ({ evidence, zoom = 1 }) => {
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    evidence.hotspots?.[0]?.id ?? null
  );
  const [selectedRoom, setSelectedRoom] = useState<string>('study');

  // 1. Crime Scene Photograph with Interactive Forensic Hotspots
  if (evidence.template === 'photo' && evidence.image) {
    const activeSpot = evidence.hotspots?.find((h) => h.id === activeHotspotId);
    return (
      <div className="space-y-4">
        <div
          className="relative overflow-hidden rounded-lg border border-brass-500/35 bg-charcoal-950 shadow-dossier"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
        >
          <img
            src={evidence.image}
            alt={evidence.title}
            className="w-full h-auto object-cover select-none"
          />
          <div className="absolute top-3 left-3 bg-charcoal-950/85 border border-brass-500/40 px-2.5 py-1 rounded text-[11px] font-mono text-brass-300 tracking-wider">
            EXHIBIT {evidence.code} • CRIME SCENE PHOTOGRAPH
          </div>
          {evidence.hotspots?.map((spot) => {
            const isSelected = spot.id === activeHotspotId;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setActiveHotspotId(spot.id);
                }}
                style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all shadow-lg ${
                  isSelected
                    ? 'bg-burgundy-700 text-parchment-50 ring-2 ring-brass-400 scale-105 z-20'
                    : 'bg-charcoal-950/90 text-brass-300 border border-brass-400/70 hover:bg-brass-600 hover:text-charcoal-950 z-10'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{spot.label}</span>
              </button>
            );
          })}
        </div>

        {activeSpot && (
          <div className="noir-panel rounded-lg p-4 border-l-4 border-l-brass-500">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-sm font-semibold text-brass-300 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-burgundy-500" />
                จุดตรวจสอบ: {activeSpot.label}
              </span>
              {activeSpot.clueTag && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-burgundy-900/70 text-parchment-100 border border-burgundy-600/60">
                  {activeSpot.clueTag}
                </span>
              )}
            </div>
            <p className="text-sm text-parchment-200 leading-relaxed">{activeSpot.detail}</p>
          </div>
        )}
      </div>
    );
  }

  // 2A. Generic Interactive Spatial Blueprint (Train Cars, Bank Vault, Underground Tunnel, Museum, etc.)
  if (evidence.spatialBlueprint) {
    const bp = evidence.spatialBlueprint;
    const activeZone =
      bp.zones.find((z) => z.id === selectedRoom) ?? bp.zones[0];

    const accentFills: Record<string, string> = {
      brass: 'rgba(197,155,87,0.28)',
      burgundy: 'rgba(130,36,46,0.42)',
      sage: 'rgba(76,111,94,0.38)',
      navy: 'rgba(27,42,62,0.85)',
    };

    return (
      <div className="space-y-4">
        <div
          className="rounded-lg border border-brass-500/40 bg-[#101c2a] p-4 shadow-dossier overflow-x-auto"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
        >
          <div className="flex items-center justify-between mb-3 border-b border-brass-500/20 pb-2">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-brass-400">
                INTERACTIVE SPATIAL SCHEMATIC • {evidence.code}
              </div>
              <div className="font-serif text-lg text-parchment-100">{bp.title}</div>
              <div className="text-xs text-parchment-300/75">{bp.subtitle}</div>
            </div>
            <span className="text-[11px] font-mono text-parchment-300/70">คลิกโซนเพื่อตรวจสอบ</span>
          </div>

          <svg viewBox="0 0 820 340" className="w-full h-auto min-w-[540px]">
            <defs>
              <pattern id="bpGridDyn" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(197,155,87,0.12)" strokeWidth="0.6" />
              </pattern>
            </defs>
            <rect width="820" height="340" fill="url(#bpGridDyn)" rx="6" />
            {bp.routes?.map((r, i) => (
              <g key={i}>
                <line
                  x1={r.fromX}
                  y1={r.fromY}
                  x2={r.toX}
                  y2={r.toY}
                  stroke="#f87171"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                {r.label && (
                  <text
                    x={(r.fromX + r.toX) / 2}
                    y={(r.fromY + r.toY) / 2 - 6}
                    textAnchor="middle"
                    fill="#fca5a5"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {r.label}
                  </text>
                )}
              </g>
            ))}
            {bp.zones.map((z) => {
              const isSelected = activeZone?.id === z.id;
              return (
                <g
                  key={z.id}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setSelectedRoom(z.id);
                  }}
                  className="cursor-pointer"
                >
                  <rect
                    x={z.x}
                    y={z.y}
                    width={z.w}
                    height={z.h}
                    rx="5"
                    fill={isSelected ? 'rgba(197,155,87,0.34)' : accentFills[z.accent ?? 'navy']}
                    stroke={isSelected ? '#ead0a1' : '#9cc3e6'}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <text
                    x={z.x + z.w / 2}
                    y={z.y + z.h / 2 - (z.sublabel ? 4 : 0)}
                    textAnchor="middle"
                    fill="#faf6ee"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    {z.label}
                  </text>
                  {z.sublabel && (
                    <text
                      x={z.x + z.w / 2}
                      y={z.y + z.h / 2 + 14}
                      textAnchor="middle"
                      fill="#d9b577"
                      fontSize="10"
                    >
                      {z.sublabel}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {activeZone && (
          <div className="noir-panel rounded-lg p-4 border-l-4 border-l-brass-500">
            <h4 className="font-semibold text-brass-300 text-sm mb-1">{activeZone.label}</h4>
            <p className="text-sm text-parchment-200 leading-relaxed">{activeZone.detail}</p>
          </div>
        )}

        {evidence.document?.fields && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {evidence.document.fields.map((f, i) => (
              <div key={i} className="noir-panel rounded-lg p-3">
                <div className="text-xs font-mono text-brass-400 mb-1">{f.label}</div>
                <div className="text-sm text-parchment-100">{f.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 2B. Interactive Architectural Floorplan (Blackwood Mansion EV-01-10)
  if (evidence.template === 'floorplan') {
    const roomInfo: Record<string, { title: string; note: string }> = {
      study: {
        title: 'ห้องทำงานส่วนตัว ชั้น 2 (Private Study — 6×8 ม.)',
        note: 'ประตูไม้โอ๊คเปิดเข้าด้านใน ช่องใต้ประตูสูง 1.4 ซม. หน้าต่าง 2 บานผนังเหนือล็อกสนิท หิ้งหนังสือสูงอยู่ผนังตะวันตกห่างหน้าต่าง 3.0 เมตร (พบแอ่งน้ำ 750 มล. ใต้หิ้ง)',
      },
      serviceStairs: {
        title: 'บันไดบริการฝั่งตะวันตก (West Service Staircase)',
        note: 'จุดชี้ขาดของคดี! เชื่อมจากทางเดินข้างห้องรับแขก/ห้องน้ำแขกชั้น 1 ขึ้นตรงสู่หน้าประตูห้องทำงานชั้น 2 ใช้เวลาเดินเพียง 18 วินาที โดยหลบสายตาแม่บ้านลูซีที่โถงกลางได้ 100%!',
      },
      drawingRoom: {
        title: 'ห้องรับแขกชั้น 1 (Drawing Room)',
        note: 'สถานที่ซึ่ง ดร.เครน อ้างว่านั่งอยู่กับเอเลนอร์ 20:30–22:30 น. ประตูข้างเชื่อมตรงกับบันไดบริการฝั่งตะวันตก และมองไม่เห็นเรือนกระจก',
      },
      conservatory: {
        title: 'เรือนกระจกปีกตะวันออก (Conservatory)',
        note: 'ห่างจากห้องรับแขก 24 เมตร เอเลนอร์หลบมานั่งร้องไห้ที่นี่คนเดียวช่วง 21:10–22:00 น. ทำให้ไม่มีพยานยืนยันที่อยู่ให้ ดร.เครน ช่วงเวลาเกิดเหตุ!',
      },
      mainHall: {
        title: 'โถงทางเข้าและบันไดหลัก (Main Foyer & Coatroom)',
        note: 'แม่บ้านลูซีทำความสะอาดอยู่บริเวณนี้ตั้งแต่ 21:20–22:10 น. ยืนยันว่าเสื้อโค้ตและร่มของ ดร.เครน แห้งสนิทตลอดคืน!',
      },
    };
    const activeInfo = roomInfo[selectedRoom];

    return (
      <div className="space-y-4">
        <div
          className="rounded-lg border border-brass-500/40 bg-[#101c2a] p-4 shadow-dossier overflow-x-auto"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
        >
          <div className="flex items-center justify-between mb-3 border-b border-brass-500/20 pb-2">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-brass-400">
                ARCHITECTURAL BLUEPRINT • SCALE 1:100
              </div>
              <div className="font-serif text-lg text-parchment-100">
                Blackwood Mansion — ผังชั้น 1 และชั้น 2 (คลิกห้องเพื่อตรวจสอบระยะทาง)
              </div>
            </div>
            <span className="text-[11px] font-mono text-parchment-300/70">N ↑ NORTH</span>
          </div>

          <svg viewBox="0 0 820 340" className="w-full h-auto min-w-[540px]">
            {/* Blueprint grid */}
            <defs>
              <pattern id="bpGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(197,155,87,0.12)" strokeWidth="0.6" />
              </pattern>
            </defs>
            <rect width="820" height="340" fill="url(#bpGrid)" rx="6" />

            {/* FLOOR 2 (LEFT PANEL) */}
            <text x="24" y="26" fill="#d9b577" fontSize="12" fontFamily="monospace" fontWeight="bold">
              ชั้น 2 — ปีกตะวันตก (2ND FLOOR WEST WING)
            </text>
            <rect x="20" y="38" width="370" height="275" fill="#152536" stroke="#c59b57" strokeWidth="1.8" rx="4" />

            {/* Private Study */}
            <g
              onClick={() => {
                audioEngine.playSfx('click');
                setSelectedRoom('study');
              }}
              className="cursor-pointer"
            >
              <rect
                x="35"
                y="54"
                width="215"
                height="168"
                fill={selectedRoom === 'study' ? 'rgba(130,36,46,0.45)' : 'rgba(27,42,62,0.85)'}
                stroke={selectedRoom === 'study' ? '#ead0a1' : '#9cc3e6'}
                strokeWidth="2"
              />
              <text x="142" y="84" textAnchor="middle" fill="#faf6ee" fontSize="13" fontWeight="bold">
                ห้องทำงานส่วนตัว (STUDY)
              </text>
              <text x="142" y="102" textAnchor="middle" fill="#d9b577" fontSize="10">
                จุดเกิดเหตุ • หน้าต่างปิดล็อก (ทิศเหนือ)
              </text>
              {/* Bookshelf & Damp Spot */}
              <rect x="42" y="128" width="16" height="68" fill="#5d4433" stroke="#d9b577" strokeWidth="1" />
              <circle cx="76" cy="162" r="15" fill="rgba(96,165,250,0.35)" stroke="#93c5fd" strokeDasharray="3 2" />
              <text x="115" y="160" fill="#bfdbfe" fontSize="9.5">
                แอ่งน้ำ 750ml + หนังสือตก
              </text>
              <text x="115" y="173" fill="#93c5fd" fontSize="9">
                (ห่างหน้าต่าง 3.0 เมตร!)
              </text>
              {/* Door */}
              <line x1="168" y1="222" x2="210" y2="222" stroke="#ead0a1" strokeWidth="4" />
              <text x="188" y="214" textAnchor="middle" fill="#ead0a1" fontSize="9">
                ประตู (ช่อง 1.4ซม.)
              </text>
            </g>

            {/* West Service Stairs Floor 2 */}
            <g
              onClick={() => {
                audioEngine.playSfx('click');
                setSelectedRoom('serviceStairs');
              }}
              className="cursor-pointer"
            >
              <rect
                x="262"
                y="148"
                width="112"
                height="148"
                fill={selectedRoom === 'serviceStairs' ? 'rgba(197,155,87,0.32)' : 'rgba(38,58,84,0.85)'}
                stroke="#d9b577"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
              <text x="318" y="182" textAnchor="middle" fill="#ead0a1" fontSize="11" fontWeight="bold">
                บันไดบริการ
              </text>
              <text x="318" y="198" textAnchor="middle" fill="#ead0a1" fontSize="10">
                ฝั่งตะวันตก
              </text>
              <text x="318" y="220" textAnchor="middle" fill="#fca5a5" fontSize="9.5">
                เดินจากชั้น 1 แค่ 18 วิ!
              </text>
              <text x="318" y="236" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                (ไม่ผ่านโถงกลาง)
              </text>
            </g>

            {/* Corridor arrow Floor 2 */}
            <path d="M 262 248 L 190 248 L 190 226" fill="none" stroke="#f87171" strokeWidth="2.5" strokeDasharray="4 3" />
            <text x="115" y="276" fill="#cbd5e1" fontSize="10">
              โถงหน้าห้อง (เฮนรีและเครนยืนตอน 23:15 น.)
            </text>

            {/* FLOOR 1 (RIGHT PANEL) */}
            <text x="430" y="26" fill="#d9b577" fontSize="12" fontFamily="monospace" fontWeight="bold">
              ชั้น 1 — โถงรับแขกและเรือนกระจก (1ST FLOOR)
            </text>
            <rect x="426" y="38" width="374" height="275" fill="#152536" stroke="#c59b57" strokeWidth="1.8" rx="4" />

            {/* Drawing Room */}
            <g
              onClick={() => {
                audioEngine.playSfx('click');
                setSelectedRoom('drawingRoom');
              }}
              className="cursor-pointer"
            >
              <rect
                x="442"
                y="56"
                width="155"
                height="118"
                fill={selectedRoom === 'drawingRoom' ? 'rgba(197,155,87,0.3)' : 'rgba(27,42,62,0.85)'}
                stroke="#9cc3e6"
                strokeWidth="2"
              />
              <text x="519" y="102" textAnchor="middle" fill="#faf6ee" fontSize="12" fontWeight="bold">
                ห้องรับแขก
              </text>
              <text x="519" y="120" textAnchor="middle" fill="#d9b577" fontSize="10">
                (Drawing Room)
              </text>
              <text x="519" y="138" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                ติดประตูบันไดบริการ!
              </text>
            </g>

            {/* Main Hall & Coatroom */}
            <g
              onClick={() => {
                audioEngine.playSfx('click');
                setSelectedRoom('mainHall');
              }}
              className="cursor-pointer"
            >
              <rect
                x="442"
                y="188"
                width="175"
                height="108"
                fill={selectedRoom === 'mainHall' ? 'rgba(76,111,94,0.45)' : 'rgba(27,42,62,0.85)'}
                stroke="#9cc3e6"
                strokeWidth="2"
              />
              <text x="530" y="230" textAnchor="middle" fill="#faf6ee" fontSize="12" fontWeight="bold">
                โถงทางเข้า + ตู้เสื้อโค้ต
              </text>
              <text x="530" y="248" textAnchor="middle" fill="#86efac" fontSize="9.5">
                ลูซีอยู่จุดนี้ • เสื้อโค้ตเครนแห้งสนิท
              </text>
            </g>

            {/* Conservatory */}
            <g
              onClick={() => {
                audioEngine.playSfx('click');
                setSelectedRoom('conservatory');
              }}
              className="cursor-pointer"
            >
              <rect
                x="634"
                y="56"
                width="150"
                height="240"
                fill={selectedRoom === 'conservatory' ? 'rgba(76,111,94,0.45)' : 'rgba(22,48,40,0.75)'}
                stroke="#648d79"
                strokeWidth="2"
              />
              <text x="709" y="156" textAnchor="middle" fill="#faf6ee" fontSize="12" fontWeight="bold">
                เรือนกระจก
              </text>
              <text x="709" y="174" textAnchor="middle" fill="#a7f3d0" fontSize="10">
                (Conservatory)
              </text>
              <text x="709" y="196" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                ห่างห้องรับแขก 24 ม.
              </text>
              <text x="709" y="212" textAnchor="middle" fill="#fde68a" fontSize="9">
                เอเลนอร์อยู่ 21:10–22:00
              </text>
            </g>

            {/* Secret link arc between Floor 1 Drawing Room & Floor 2 Service Stairs */}
            <path d="M 442 115 C 406 115, 404 195, 374 195" fill="none" stroke="#f87171" strokeWidth="2.5" strokeDasharray="5 3" />
          </svg>
        </div>

        {activeInfo && (
          <div className="noir-panel rounded-lg p-4 border-l-4 border-l-brass-500">
            <h4 className="font-semibold text-brass-300 text-sm mb-1">{activeInfo.title}</h4>
            <p className="text-sm text-parchment-200 leading-relaxed">{activeInfo.note}</p>
          </div>
        )}

        {evidence.document?.fields && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {evidence.document.fields.map((f, i) => (
              <div key={i} className="noir-panel rounded-lg p-3">
                <div className="text-xs font-mono text-brass-400 mb-1">{f.label}</div>
                <div className="text-sm text-parchment-100">{f.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 3. Archival Paper / Forensic / Newspaper / Transcript / Log Document Renderer
  const doc = evidence.document;
  if (!doc) {
    return (
      <div className="archival-paper rounded-lg p-6 text-charcoal-900">
        <h3 className="font-serif text-xl font-bold mb-2">{evidence.title}</h3>
        <p className="text-sm leading-relaxed">{evidence.description}</p>
      </div>
    );
  }

  const isNewspaper = evidence.template === 'newspaper';
  const isAudioTranscript = evidence.template === 'transcript';
  const isDigitalLog =
    evidence.template === 'call-log' ||
    evidence.template === 'cctv-log' ||
    evidence.template === 'power-grid';

  return (
    <div
      className={`rounded-lg overflow-hidden transition-transform ${
        isDigitalLog || isAudioTranscript
          ? 'bg-[#12161d] border border-brass-500/35 text-parchment-100 shadow-dossier'
          : 'archival-paper border border-parchment-400/70'
      }`}
      style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
    >
      {/* Document Header */}
      <div
        className={`px-6 py-4 border-b flex flex-wrap items-start justify-between gap-3 ${
          isDigitalLog || isAudioTranscript
            ? 'border-brass-500/25 bg-charcoal-950/70'
            : isNewspaper
              ? 'border-charcoal-900/40 bg-parchment-300/40 text-center'
              : 'border-charcoal-900/20'
        }`}
      >
        <div className={isNewspaper ? 'w-full text-center' : ''}>
          <div
            className={`font-serif font-bold tracking-wide ${
              isNewspaper ? 'text-2xl sm:text-3xl tracking-[0.14em]' : 'text-lg sm:text-xl'
            }`}
          >
            {doc.headerTitle}
          </div>
          {doc.headerSubtitle && (
            <div
              className={`text-xs mt-0.5 ${
                isDigitalLog || isAudioTranscript ? 'text-brass-300 font-mono' : 'text-charcoal-700'
              }`}
            >
              {doc.headerSubtitle}
            </div>
          )}
          <div
            className={`text-[11px] font-mono mt-1.5 flex flex-wrap gap-4 ${
              isNewspaper ? 'justify-center' : ''
            } ${isDigitalLog || isAudioTranscript ? 'text-parchment-300/70' : 'text-charcoal-600'}`}
          >
            {doc.documentDate && <span>วันที่: {doc.documentDate}</span>}
            {doc.referenceCode && <span>REF: {doc.referenceCode}</span>}
          </div>
        </div>

        {doc.stampText && !isNewspaper && (
          <div
            className={`vintage-stamp text-[11px] shrink-0 ${
              isDigitalLog || isAudioTranscript
                ? 'text-brass-400 border-brass-400'
                : 'text-burgundy-700 border-burgundy-700'
            }`}
          >
            {doc.stampText}
          </div>
        )}
      </div>

      {/* Audio Waveform Visual Bar for Dictaphone */}
      {isAudioTranscript && (
        <div className="px-6 py-3 bg-charcoal-900/90 border-b border-brass-500/20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-brass-300">
            <Volume2 className="w-4 h-4 text-burgundy-500" />
            <span>MICRO-CASSETTE 05:12 • 50Hz AC POWER CUTOFF DETECTED</span>
          </div>
          <div className="flex items-end gap-0.5 h-6">
            {[3, 6, 4, 12, 18, 9, 22, 15, 7, 19, 10, 5, 4, 3, 8, 11, 20, 2, 1, 1].map((h, i) => (
              <span
                key={i}
                style={{ height: `${h}px` }}
                className={`w-1 rounded-sm ${i >= 17 ? 'bg-burgundy-600' : 'bg-brass-400/80'}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Body Content */}
      <div className="p-6 space-y-4 text-sm leading-relaxed">
        {/* Structured Fields */}
        {doc.fields && doc.fields.length > 0 && (
          <div className="space-y-2.5">
            {doc.fields.map((field, idx) => (
              <div
                key={idx}
                className={`p-3 rounded border ${
                  field.suspicious
                    ? isDigitalLog || isAudioTranscript
                      ? 'bg-burgundy-900/30 border-burgundy-600/60'
                      : 'bg-burgundy-900/10 border-burgundy-700/40'
                    : field.highlight
                      ? isDigitalLog || isAudioTranscript
                        ? 'bg-brass-700/15 border-brass-500/45'
                        : 'bg-brass-500/15 border-brass-700/35'
                      : isDigitalLog || isAudioTranscript
                        ? 'bg-charcoal-900/70 border-charcoal-700'
                        : 'bg-parchment-50/55 border-charcoal-900/15'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-mono font-semibold uppercase tracking-wide ${
                      isDigitalLog || isAudioTranscript ? 'text-brass-300' : 'text-charcoal-700'
                    }`}
                  >
                    {field.label}
                  </span>
                  {field.suspicious && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-burgundy-600 uppercase">
                      <ShieldAlert className="w-3 h-3" /> จุดผิดปกติ
                    </span>
                  )}
                </div>
                <div className="mt-1 font-medium">{field.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Paragraphs */}
        {doc.paragraphs && doc.paragraphs.length > 0 && (
          <div className={isNewspaper ? 'columns-1 md:columns-2 gap-6 space-y-3' : 'space-y-3'}>
            {doc.paragraphs.map((p, idx) => {
              const isCourierClue = p.includes('Courier 12pt');
              return (
                <p
                  key={idx}
                  className={`leading-7 ${
                    isCourierClue
                      ? 'font-mono text-[13.5px] p-3 rounded bg-burgundy-900/10 border-l-4 border-burgundy-700'
                      : ''
                  }`}
                >
                  {p}
                </p>
              );
            })}
          </div>
        )}

        {/* Table */}
        {doc.tableHeaders && doc.tableRows && (
          <div className="overflow-x-auto rounded border border-charcoal-700/30">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr
                  className={
                    isDigitalLog || isAudioTranscript
                      ? 'bg-charcoal-800 text-brass-300 font-mono'
                      : 'bg-charcoal-900/10 text-charcoal-900 font-mono'
                  }
                >
                  {doc.tableHeaders.map((h, i) => (
                    <th key={i} className="px-3 py-2.5 font-semibold border-b border-charcoal-700/30">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {doc.tableRows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={
                      isDigitalLog || isAudioTranscript
                        ? 'border-b border-charcoal-800 hover:bg-charcoal-800/50'
                        : 'border-b border-charcoal-900/15 hover:bg-parchment-300/35'
                    }
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3 py-2.5 align-top ${cIdx === 0 ? 'font-mono whitespace-nowrap font-semibold' : ''}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Typewriter Forensic Note */}
        {doc.typewriterNote && (
          <div className="p-3 rounded bg-charcoal-900/10 border border-dashed border-burgundy-700/50 font-mono text-xs text-burgundy-900">
            {doc.typewriterNote}
          </div>
        )}

        {/* Signature Line */}
        {doc.signatureLine && (
          <div className="pt-3 border-t border-charcoal-900/20 font-serif italic text-base">
            {doc.signatureLine}
          </div>
        )}

        {/* Footer Note */}
        {doc.footerNote && (
          <div
            className={`pt-3 border-t text-xs font-medium ${
              isDigitalLog || isAudioTranscript
                ? 'border-brass-500/25 text-brass-300'
                : 'border-charcoal-900/20 text-charcoal-700'
            }`}
          >
            {doc.footerNote}
          </div>
        )}
      </div>
    </div>
  );
};
