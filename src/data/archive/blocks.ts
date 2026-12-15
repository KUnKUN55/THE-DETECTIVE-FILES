import type { ArchiveDocument, ArchivePage, DocBlock } from '../../types/archive';

/** Small block builders so archive content stays readable as data. */
export const h = (text: string): DocBlock => ({ kind: 'heading', text });
export const p = (text: string): DocBlock => ({ kind: 'paragraph', text });
export const info = (text: string): DocBlock => ({ kind: 'notice', tone: 'info', text });
export const warn = (text: string): DocBlock => ({ kind: 'notice', tone: 'warning', text });
export const list = (...items: string[]): DocBlock => ({ kind: 'list', items });
export const stamp = (text: string): DocBlock => ({ kind: 'stamp', text });
export const fields = (rows: [string, string][], title?: string): DocBlock => ({
  kind: 'fields',
  title,
  rows: rows.map(([label, value]) => ({ label, value })),
});
export const table = (
  columns: string[],
  rows: string[][],
  caption?: string,
  note?: string
): DocBlock => ({ kind: 'table', columns, rows, caption, note });
export const page = (title: string, ...blocks: DocBlock[]): ArchivePage => ({ title, blocks });

export function almanacVolume(
  number: number,
  meta: Pick<ArchiveDocument, 'title' | 'titleEn' | 'publisher' | 'publishedDate' | 'summary' | 'keywords'>,
  pages: ArchivePage[]
): ArchiveDocument {
  const nn = String(number).padStart(2, '0');
  return {
    id: `ALM-${nn}`,
    reference: `AAL/VOL-${nn}`,
    collection: 'almanac',
    number,
    classification: 'PUBLIC',
    access: { type: 'public' },
    ...meta,
    pages,
  };
}
