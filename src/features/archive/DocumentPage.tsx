import React from 'react';
import type { ArchiveDocument, ArchivePage, DocBlock, MapFeature } from '../../types/archive';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const GRID_COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const GRID_ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function highlightText(text: string, query?: string): React.ReactNode {
  const q = query?.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={idx} className="dossier-mark">
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function parseGridCoord(grid: string): { col: number; row: number } | null {
  const m = grid.trim().toUpperCase().match(/^([A-J])(\d{1,2})$/);
  if (!m) return null;
  const col = GRID_COLS.indexOf(m[1]);
  const row = Number(m[2]) - 1;
  if (col < 0 || row < 0 || row > 9) return null;
  return { col, row };
}

function featureStyle(kind: MapFeature['kind']): { fill: string; stroke: string; shape: 'circle' | 'square' | 'diamond' } {
  switch (kind) {
    case 'station':
      return { fill: '#1d3557', stroke: '#ffffff', shape: 'square' };
    case 'exit':
      return { fill: '#8b2635', stroke: '#ffffff', shape: 'diamond' };
    case 'crossing':
      return { fill: '#b45309', stroke: '#ffffff', shape: 'diamond' };
    case 'water':
      return { fill: '#0e7490', stroke: '#ffffff', shape: 'circle' };
    case 'district':
      return { fill: '#57534e', stroke: '#ffffff', shape: 'square' };
    case 'landmark':
    default:
      return { fill: '#2b503c', stroke: '#ffffff', shape: 'circle' };
  }
}

const ArchiveGridMap: React.FC<{
  title: string;
  features: MapFeature[];
  note?: string;
  highlightQuery?: string;
}> = ({ title, features, note, highlightQuery }) => {
  const cell = 48;
  const padLeft = 36;
  const padTop = 32;
  const width = padLeft + cell * 10 + 16;
  const height = padTop + cell * 10 + 18;

  // Group overlapping features in the same grid cell so labels stack cleanly
  const cellCounts: Record<string, number> = {};

  return (
    <div className="dossier-map-box">
      <div className="dossier-map-title">{highlightText(title, highlightQuery)}</div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="dossier-map-svg"
        role="img"
        aria-label={title}
      >
        {/* Subtle river/harbor band on eastern edge (cols H-J) */}
        <rect
          x={padLeft + cell * 7.8}
          y={padTop}
          width={cell * 2.2}
          height={cell * 10}
          fill="#dce8ec"
          opacity={0.55}
        />

        {/* Grid lines */}
        {GRID_COLS.map((col, ci) => (
          <g key={col}>
            <line
              x1={padLeft + ci * cell}
              y1={padTop}
              x2={padLeft + ci * cell}
              y2={padTop + cell * 10}
              stroke="#bda987"
              strokeWidth={1}
            />
            <text
              x={padLeft + ci * cell + cell / 2}
              y={padTop - 10}
              textAnchor="middle"
              fontSize={12}
              fontWeight={700}
              fontFamily="IBM Plex Mono, monospace"
              fill="#433a2f"
            >
              {col}
            </text>
          </g>
        ))}
        <line
          x1={padLeft + 10 * cell}
          y1={padTop}
          x2={padLeft + 10 * cell}
          y2={padTop + cell * 10}
          stroke="#bda987"
          strokeWidth={1}
        />

        {GRID_ROWS.map((row, ri) => (
          <g key={row}>
            <line
              x1={padLeft}
              y1={padTop + ri * cell}
              x2={padLeft + cell * 10}
              y2={padTop + ri * cell}
              stroke="#bda987"
              strokeWidth={1}
            />
            <text
              x={padLeft - 12}
              y={padTop + ri * cell + cell / 2 + 4}
              textAnchor="end"
              fontSize={12}
              fontWeight={700}
              fontFamily="IBM Plex Mono, monospace"
              fill="#433a2f"
            >
              {row}
            </text>
          </g>
        ))}
        <line
          x1={padLeft}
          y1={padTop + 10 * cell}
          x2={padLeft + cell * 10}
          y2={padTop + 10 * cell}
          stroke="#bda987"
          strokeWidth={1}
        />

        {/* Feature markers */}
        {features.map((feat, idx) => {
          const parsed = parseGridCoord(feat.grid);
          if (!parsed) return null;
          const key = feat.grid.toUpperCase();
          const stackIdx = cellCounts[key] ?? 0;
          cellCounts[key] = stackIdx + 1;

          const cx = padLeft + parsed.col * cell + cell / 2 + (stackIdx % 2 === 1 ? 10 : 0);
          const cy = padTop + parsed.row * cell + cell / 2 + stackIdx * 10 - 4;
          const st = featureStyle(feat.kind);
          const shortLabel = feat.label.length > 20 ? `${feat.label.slice(0, 19)}…` : feat.label;

          return (
            <g key={`${feat.grid}-${idx}`}>
              {st.shape === 'circle' && (
                <circle cx={cx} cy={cy} r={6} fill={st.fill} stroke={st.stroke} strokeWidth={1.5} />
              )}
              {st.shape === 'square' && (
                <rect
                  x={cx - 5.5}
                  y={cy - 5.5}
                  width={11}
                  height={11}
                  fill={st.fill}
                  stroke={st.stroke}
                  strokeWidth={1.5}
                />
              )}
              {st.shape === 'diamond' && (
                <polygon
                  points={`${cx},${cy - 7} ${cx + 7},${cy} ${cx},${cy + 7} ${cx - 7},${cy}`}
                  fill={st.fill}
                  stroke={st.stroke}
                  strokeWidth={1.5}
                />
              )}
              <text
                x={cx}
                y={cy + 16}
                textAnchor="middle"
                fontSize={8.5}
                fontWeight={600}
                fill="#1a1612"
              >
                {feat.grid}
              </text>
              <title>{`${feat.grid}: ${feat.label}`}</title>
              <text
                x={cx}
                y={cy - 9}
                textAnchor="middle"
                fontSize={7.5}
                fill="#2b241c"
                opacity={0.9}
              >
                {shortLabel}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Searchable coordinate index */}
      <div className="dossier-map-index">
        {features.map((feat, idx) => (
          <div key={`idx-${feat.grid}-${idx}`}>
            <strong>[{highlightText(feat.grid, highlightQuery)}]</strong>{' '}
            {highlightText(feat.label, highlightQuery)}
          </div>
        ))}
      </div>
      {note && <div className="dossier-table-note">{highlightText(note, highlightQuery)}</div>}
    </div>
  );
};

const CipherGridBlock: React.FC<{ title: string; mode: 'caesar' | 'vigenere'; highlightQuery?: string }> = ({
  title,
  mode,
  highlightQuery,
}) => {
  if (mode === 'caesar') {
    const sampleShifts = [1, 3, 5, 7, 13];
    return (
      <div className="dossier-cipher-box">
        <div className="dossier-table-caption">{highlightText(title, highlightQuery)}</div>
        <table className="dossier-cipher-table">
          <thead>
            <tr>
              <th>Shift</th>
              {ALPHABET.map((l) => (
                <th key={l}>{l}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sampleShifts.map((shift) => (
              <tr key={shift}>
                <th>+{shift}</th>
                {ALPHABET.map((_, idx) => (
                  <td key={idx}>{ALPHABET[(idx + shift) % 26]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="dossier-cipher-box">
      <div className="dossier-table-caption">{highlightText(title, highlightQuery)}</div>
      <table className="dossier-cipher-table">
        <thead>
          <tr>
            <th>K\P</th>
            {ALPHABET.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ALPHABET.map((rowLetter, rIdx) => (
            <tr key={rowLetter}>
              <th>{rowLetter}</th>
              {ALPHABET.map((_, cIdx) => (
                <td key={cIdx}>{ALPHABET[(rIdx + cIdx) % 26]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="dossier-table-note">
        วิธีถอดรหัส Vigenère: เลือกแถวตามตัวอักษรของคำกุญแจ (Key) มองหาตัวอักษรในข้อความลับ (Ciphertext) ในแถวนั้น แล้วอ่านหัวคอลัมน์ด้านบนเพื่อได้ตัวอักษรจริง (Plaintext)
      </div>
    </div>
  );
};

export const DocBlockView: React.FC<{ block: DocBlock; highlightQuery?: string }> = ({
  block,
  highlightQuery,
}) => {
  switch (block.kind) {
    case 'heading':
      return <h4 className="dossier-heading">{highlightText(block.text, highlightQuery)}</h4>;
    case 'paragraph':
      return <p className="dossier-paragraph">{highlightText(block.text, highlightQuery)}</p>;
    case 'notice':
      return (
        <div className={`dossier-notice dossier-notice--${block.tone}`}>
          {highlightText(block.text, highlightQuery)}
        </div>
      );
    case 'list':
      return (
        <ul className="dossier-list">
          {block.items.map((item, i) => (
            <li key={i}>{highlightText(item, highlightQuery)}</li>
          ))}
        </ul>
      );
    case 'fields':
      return (
        <div className="dossier-fields">
          {block.title && (
            <div className="dossier-fields-title">{highlightText(block.title, highlightQuery)}</div>
          )}
          <div className="dossier-fields-grid">
            {block.rows.map((r, i) => (
              <React.Fragment key={i}>
                <div className="dossier-fields-label">{highlightText(r.label, highlightQuery)}</div>
                <div className="dossier-fields-value">{highlightText(r.value, highlightQuery)}</div>
              </React.Fragment>
            ))}
          </div>
        </div>
      );
    case 'table':
      return (
        <div className="dossier-table-wrap">
          {block.caption && (
            <div className="dossier-table-caption">
              {highlightText(block.caption, highlightQuery)}
            </div>
          )}
          <table className="dossier-table">
            <thead>
              <tr>
                {block.columns.map((col, i) => (
                  <th key={i}>{highlightText(col, highlightQuery)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>{highlightText(cell, highlightQuery)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {block.note && (
            <div className="dossier-table-note">{highlightText(block.note, highlightQuery)}</div>
          )}
        </div>
      );
    case 'article':
      return (
        <article className="dossier-article">
          <div className="dossier-article-masthead">
            {highlightText(block.masthead, highlightQuery)}
          </div>
          <div className="dossier-article-dateline">
            {highlightText(block.dateline, highlightQuery)}
          </div>
          <h4 className="dossier-article-headline">
            {highlightText(block.headline, highlightQuery)}
          </h4>
          {block.byline && (
            <div className="dossier-article-byline">
              {highlightText(block.byline, highlightQuery)}
            </div>
          )}
          <div className="dossier-blocks">
            {block.body.map((para, idx) => (
              <p key={idx} className="dossier-paragraph">
                {highlightText(para, highlightQuery)}
              </p>
            ))}
          </div>
        </article>
      );
    case 'letter':
      return (
        <div className="dossier-letter">
          <div className="dossier-letter-meta">
            <div>
              <strong>จาก:</strong> {highlightText(block.from, highlightQuery)} •{' '}
              <strong>ถึง:</strong> {highlightText(block.to, highlightQuery)}
            </div>
            <div>{highlightText(block.date, highlightQuery)}</div>
          </div>
          <div className="dossier-blocks">
            {block.body.map((para, idx) => (
              <p key={idx} className="dossier-paragraph">
                {highlightText(para, highlightQuery)}
              </p>
            ))}
          </div>
          <div className="dossier-letter-signature">
            {highlightText(block.signature, highlightQuery)}
          </div>
        </div>
      );
    case 'map':
      return (
        <ArchiveGridMap
          title={block.title}
          features={block.features}
          note={block.note}
          highlightQuery={highlightQuery}
        />
      );
    case 'cipher-grid':
      return (
        <CipherGridBlock
          title={block.title}
          mode={block.mode}
          highlightQuery={highlightQuery}
        />
      );
    case 'stamp':
      return (
        <div className="dossier-stamp-wrap">
          <span className="dossier-stamp">{highlightText(block.text, highlightQuery)}</span>
        </div>
      );
  }
};

export interface DocumentPageProps {
  doc: ArchiveDocument;
  pageIndex: number;
  highlightQuery?: string;
  showHeader?: boolean;
}

export const DocumentPage: React.FC<DocumentPageProps> = ({
  doc,
  pageIndex,
  highlightQuery,
  showHeader = true,
}) => {
  const safeIndex = Math.min(Math.max(0, pageIndex), doc.pages.length - 1);
  const page: ArchivePage | undefined = doc.pages[safeIndex];
  if (!page) return null;

  return (
    <section className="dossier-sheet">
      {showHeader && (
        <header className="dossier-header">
          <div className="dossier-meta-bar">
            <span>
              {doc.reference} • {doc.id}
            </span>
            <span className={`dossier-classification dossier-classification--${doc.classification}`}>
              {doc.classification}
            </span>
          </div>
          <h2 className="dossier-title">{highlightText(doc.title, highlightQuery)}</h2>
          <p className="dossier-title-en">{highlightText(doc.titleEn, highlightQuery)}</p>
          <div className="dossier-publine">
            <span>หน่วยงาน: {doc.publisher}</span>
            <span>วันที่เผยแพร่: {doc.publishedDate}</span>
          </div>
        </header>
      )}

      <h3 className="dossier-page-title">
        หน้า {safeIndex + 1}/{doc.pages.length} — {highlightText(page.title, highlightQuery)}
      </h3>

      <div className="dossier-blocks">
        {page.blocks.map((block, idx) => (
          <DocBlockView key={idx} block={block} highlightQuery={highlightQuery} />
        ))}
      </div>

      <footer className="dossier-footer">
        <span>ASHFORD ARCHIVE • {doc.reference}</span>
        <span>
          PAGE {safeIndex + 1} OF {doc.pages.length}
        </span>
      </footer>
    </section>
  );
};

/** Renders all pages of one ArchiveDocument for print / headless PDF generation. */
export const DocumentPrintableBook: React.FC<{ doc: ArchiveDocument }> = ({ doc }) => (
  <div>
    {doc.pages.map((_, idx) => (
      <div key={`${doc.id}-p-${idx}`} className="dossier-print-page">
        <DocumentPage doc={doc} pageIndex={idx} showHeader={idx === 0} />
      </div>
    ))}
  </div>
);
