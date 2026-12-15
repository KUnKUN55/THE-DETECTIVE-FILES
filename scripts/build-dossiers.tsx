/**
 * ASHFORD ARCHIVE PDF BUILD PIPELINE
 * Renders the single-source archive data through the exact React DocumentPage
 * component into print-ready HTML, prints to raw PDFs via Microsoft Edge
 * headless, then calls scripts/pdf_finalize.py to merge ASHFORD_ALMANAC.pdf
 * (with bookmarks/metadata), AES-256 encrypt all Dossier & Sealed PDFs using
 * their in-game access codes/passwords, and write public/dossiers/manifest.json.
 *
 * Flags:
 *   --html-only   Emit HTML + job.json into .cache-dossiers/ without spawning Edge/Python
 *   --render-only Run Edge headless + Python finalize from existing .cache-dossiers/job.json
 */

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';

import {
  ALMANAC_VOLUMES,
  ARCHIVE_DOCUMENTS,
  CASE_DOSSIERS,
  SEALED_DOCUMENTS,
} from '../src/data/archive';
import { computeArchiveContentHash } from '../src/services/archiveEngine';
import { DocumentPrintableBook } from '../src/features/archive/DocumentPage';
import type { ArchiveDocument } from '../src/types/archive';

const ROOT = resolve(process.cwd());
const CACHE_DIR = join(ROOT, '.cache-dossiers');
const HTML_DIR = join(CACHE_DIR, 'html');
const RAW_PDF_DIR = join(CACHE_DIR, 'raw-pdf');
const OUT_DIR = join(ROOT, 'public', 'dossiers');
const JOB_FILE = join(CACHE_DIR, 'job.json');

interface FontSpec {
  family: string;
  weight: number;
  style: string;
  relPath: string;
  unicodeRange?: string;
}

const FONT_SPECS: FontSpec[] = [
  {
    family: 'IBM Plex Sans Thai',
    weight: 400,
    style: 'normal',
    relPath: 'node_modules/@fontsource/ibm-plex-sans-thai/files/ibm-plex-sans-thai-thai-400-normal.woff2',
    unicodeRange: 'U+0E01-0E5B, U+200C-200D, U+25CC',
  },
  {
    family: 'IBM Plex Sans Thai',
    weight: 400,
    style: 'normal',
    relPath: 'node_modules/@fontsource/ibm-plex-sans-thai/files/ibm-plex-sans-thai-latin-400-normal.woff2',
  },
  {
    family: 'IBM Plex Sans Thai',
    weight: 600,
    style: 'normal',
    relPath: 'node_modules/@fontsource/ibm-plex-sans-thai/files/ibm-plex-sans-thai-thai-600-normal.woff2',
    unicodeRange: 'U+0E01-0E5B, U+200C-200D, U+25CC',
  },
  {
    family: 'IBM Plex Sans Thai',
    weight: 600,
    style: 'normal',
    relPath: 'node_modules/@fontsource/ibm-plex-sans-thai/files/ibm-plex-sans-thai-latin-600-normal.woff2',
  },
  {
    family: 'IBM Plex Sans Thai',
    weight: 700,
    style: 'normal',
    relPath: 'node_modules/@fontsource/ibm-plex-sans-thai/files/ibm-plex-sans-thai-thai-700-normal.woff2',
    unicodeRange: 'U+0E01-0E5B, U+200C-200D, U+25CC',
  },
  {
    family: 'IBM Plex Sans Thai',
    weight: 700,
    style: 'normal',
    relPath: 'node_modules/@fontsource/ibm-plex-sans-thai/files/ibm-plex-sans-thai-latin-700-normal.woff2',
  },
  {
    family: 'Cormorant Garamond',
    weight: 600,
    style: 'normal',
    relPath: 'node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2',
  },
  {
    family: 'Cormorant Garamond',
    weight: 700,
    style: 'normal',
    relPath: 'node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2',
  },
  {
    family: 'Cormorant Garamond',
    weight: 500,
    style: 'italic',
    relPath: 'node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2',
  },
  {
    family: 'IBM Plex Mono',
    weight: 400,
    style: 'normal',
    relPath: 'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2',
  },
  {
    family: 'IBM Plex Mono',
    weight: 600,
    style: 'normal',
    relPath: 'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2',
  },
];

function buildEmbeddedCss(): string {
  const fontRules = FONT_SPECS.map((spec) => {
    const abs = join(ROOT, spec.relPath);
    if (!existsSync(abs)) return '';
    const b64 = readFileSync(abs).toString('base64');
    return `@font-face {
  font-family: '${spec.family}';
  font-style: ${spec.style};
  font-weight: ${spec.weight};
  font-display: block;
  src: url('data:font/woff2;base64,${b64}') format('woff2');${spec.unicodeRange ? `\n  unicode-range: ${spec.unicodeRange};` : ''}
}`;
  }).join('\n');

  const dossierCss = readFileSync(join(ROOT, 'src', 'features', 'archive', 'dossier.css'), 'utf-8');
  const printBase = `
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: #ffffff;
  color: #1a1612;
  font-family: 'IBM Plex Sans Thai', 'Noto Sans Thai', sans-serif;
}
`;
  return `${fontRules}\n${printBase}\n${dossierCss}`;
}

function wrapHtml(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="../dossier-print.css" />
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildAlmanacCoverHtml(): string {
  const tocRows = ALMANAC_VOLUMES.map(
    (v) =>
      `<tr><td style="font-family:'IBM Plex Mono',monospace;font-weight:600;white-space:nowrap;">${escapeHtml(v.reference)}</td><td>${escapeHtml(v.title)}</td><td style="font-style:italic;color:#433a2f;">${escapeHtml(v.titleEn)}</td></tr>`
  ).join('\n');

  const cover = `
<div class="dossier-print-cover">
  <div>
    <div style="font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#6c6050;">
      ASHFORD MUNICIPAL ARCHIVES • EDITION 1994
    </div>
    <h1 style="font-family:'Cormorant Garamond',serif;font-size:38px;margin:12px 0 4px;letter-spacing:0.04em;">
      THE ASHFORD CITY ALMANAC
    </h1>
    <div style="font-size:18px;font-weight:700;color:#433a2f;margin-bottom:14px;">
      หนังสือรวมข้อมูลอ้างอิงเมืองแอชฟอร์ด ฉบับสมบูรณ์ (เล่มที่ 1–20)
    </div>
    <p style="font-size:13px;color:#433a2f;line-height:1.65;">
      เอกสารอ้างอิงสาธารณะสำหรับนักสืบคู่หูในชุดคดี <strong>THE DETECTIVE FILES — THE ASHFORD FILES</strong>
      ใช้สำหรับตรวจสอบข้อมูลไขว้กับหลักฐานภาคสนามโดยไม่มีสปอยล์เนื้อหาคดี (สามารถพิมพ์วางบนโต๊ะหรือเปิดบนอุปกรณ์ที่ 2 ได้ตลอดเวลา)
    </p>
  </div>

  <table class="dossier-table" style="margin:14px 0;font-size:10.5px;">
    <thead>
      <tr>
        <th>รหัสอ้างอิง</th>
        <th>ชื่อเล่ม (ภาษาไทย)</th>
        <th>Volume Title</th>
      </tr>
    </thead>
    <tbody>
      ${tocRows}
    </tbody>
  </table>

  <div style="display:flex;justify-content:space-between;font-family:'IBM Plex Mono',monospace;font-size:10px;color:#6c6050;border-top:1px solid #b7a483;padding-top:10px;">
    <span>PUBLIC REFERENCE • NO PASSWORD REQUIRED</span>
    <span>THE DETECTIVE FILES • ASHFORD CITY</span>
  </div>
</div>`;

  return wrapHtml('The Ashford City Almanac (Vol. 1–20)', cover);
}

function getDocumentPassword(doc: ArchiveDocument): string | null {
  if (doc.access.type === 'conditional') return doc.access.accessCode;
  if (doc.access.type === 'password') return doc.access.password;
  return null;
}

interface JobSpec {
  contentHash: string;
  almanacOutPdfPath: string;
  manifestPath: string;
  almanacParts: {
    id: string;
    reference: string;
    title: string;
    titleEn: string;
    htmlPath: string;
    rawPdfPath: string;
  }[];
  singleDocs: {
    id: string;
    reference: string;
    collection: string;
    classification: string;
    caseId: string | null;
    title: string;
    titleEn: string;
    htmlPath: string;
    rawPdfPath: string;
    outPdfPath: string;
    password: string | null;
  }[];
}

function emitHtmlAndJob(): JobSpec {
  mkdirSync(HTML_DIR, { recursive: true });
  mkdirSync(RAW_PDF_DIR, { recursive: true });
  mkdirSync(OUT_DIR, { recursive: true });

  writeFileSync(join(CACHE_DIR, 'dossier-print.css'), buildEmbeddedCss(), 'utf-8');

  const almanacParts: JobSpec['almanacParts'] = [];

  // Cover page for combined Almanac
  const coverHtmlPath = join(HTML_DIR, 'ALM-00-COVER.html');
  writeFileSync(coverHtmlPath, buildAlmanacCoverHtml(), 'utf-8');
  almanacParts.push({
    id: 'ALM-COVER',
    reference: 'AAL/COVER',
    title: 'สารบัญรวม The Ashford City Almanac',
    titleEn: 'The Ashford City Almanac — Cover & Index',
    htmlPath: coverHtmlPath,
    rawPdfPath: join(RAW_PDF_DIR, 'ALM-00-COVER.pdf'),
  });

  for (const doc of ALMANAC_VOLUMES) {
    const html = wrapHtml(
      `${doc.reference} — ${doc.title}`,
      renderToStaticMarkup(React.createElement(DocumentPrintableBook, { doc }))
    );
    const htmlPath = join(HTML_DIR, `${doc.id}.html`);
    writeFileSync(htmlPath, html, 'utf-8');
    almanacParts.push({
      id: doc.id,
      reference: doc.reference,
      title: doc.title,
      titleEn: doc.titleEn,
      htmlPath,
      rawPdfPath: join(RAW_PDF_DIR, `${doc.id}.pdf`),
    });
  }

  const singleDocs: JobSpec['singleDocs'] = [];
  for (const doc of [...CASE_DOSSIERS, ...SEALED_DOCUMENTS]) {
    const html = wrapHtml(
      `${doc.reference} — ${doc.title}`,
      renderToStaticMarkup(React.createElement(DocumentPrintableBook, { doc }))
    );
    const htmlPath = join(HTML_DIR, `${doc.id}.html`);
    writeFileSync(htmlPath, html, 'utf-8');
    singleDocs.push({
      id: doc.id,
      reference: doc.reference,
      collection: doc.collection,
      classification: doc.classification,
      caseId: doc.caseId ?? null,
      title: doc.title,
      titleEn: doc.titleEn,
      htmlPath,
      rawPdfPath: join(RAW_PDF_DIR, `${doc.id}.pdf`),
      outPdfPath: join(OUT_DIR, `${doc.id}.pdf`),
      password: getDocumentPassword(doc),
    });
  }

  const job: JobSpec = {
    contentHash: computeArchiveContentHash(ARCHIVE_DOCUMENTS),
    almanacOutPdfPath: join(OUT_DIR, 'ASHFORD_ALMANAC.pdf'),
    manifestPath: join(OUT_DIR, 'manifest.json'),
    almanacParts,
    singleDocs,
  };

  writeFileSync(JOB_FILE, JSON.stringify(job, null, 2), 'utf-8');
  console.log(
    `[dossiers] Emitted ${almanacParts.length + singleDocs.length} HTML files (hash=${job.contentHash})`
  );
  return job;
}

function resolveEdgePath(): string {
  const candidates = [
    process.env.EDGE_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean) as string[];

  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  throw new Error('Could not locate Microsoft Edge or Chrome headless executable (set EDGE_PATH).');
}

function runCommandAsync(bin: string, args: string[]): Promise<void> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (chunk) => {
      stderr += String(chunk);
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolvePromise();
      else reject(new Error(`${bin} exited with code ${code}: ${stderr.slice(0, 400)}`));
    });
  });
}

async function renderWithEdge(job: JobSpec): Promise<void> {
  const edge = resolveEdgePath();
  const tasks = [
    ...job.almanacParts.map((p) => ({ id: p.id, htmlPath: p.htmlPath, rawPdfPath: p.rawPdfPath })),
    ...job.singleDocs.map((d) => ({ id: d.id, htmlPath: d.htmlPath, rawPdfPath: d.rawPdfPath })),
  ];

  const concurrency = 4;
  let cursor = 0;

  async function worker(workerId: number) {
    const profileDir = join(CACHE_DIR, `edge-prof-${workerId}`);
    mkdirSync(profileDir, { recursive: true });
    while (cursor < tasks.length) {
      const idx = cursor++;
      const task = tasks[idx];
      const fileUrl = pathToFileURL(task.htmlPath).href;
      await runCommandAsync(edge, [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        `--user-data-dir=${profileDir}`,
        '--no-pdf-header-footer',
        `--print-to-pdf=${task.rawPdfPath}`,
        fileUrl,
      ]);
      if (!existsSync(task.rawPdfPath)) {
        throw new Error(`Edge did not produce PDF for ${task.id}`);
      }
    }
  }

  console.log(`[dossiers] Printing ${tasks.length} HTML documents via Edge headless...`);
  await Promise.all(Array.from({ length: concurrency }, (_, w) => worker(w)));
  console.log('[dossiers] All raw PDFs printed.');
}

async function runPythonFinalize(): Promise<void> {
  console.log('[dossiers] Running pypdf merge, bookmarks, AES-256 encryption, and manifest...');
  const pyCmd = process.platform === 'win32' ? 'py' : 'python3';
  const pyArgs =
    process.platform === 'win32'
      ? ['-3', join(ROOT, 'scripts', 'pdf_finalize.py'), JOB_FILE]
      : [join(ROOT, 'scripts', 'pdf_finalize.py'), JOB_FILE];

  await runCommandAsync(pyCmd, pyArgs);
}

async function main() {
  const htmlOnly = process.argv.includes('--html-only');
  const renderOnly = process.argv.includes('--render-only');
  const keepCache = process.argv.includes('--keep-cache');

  const job: JobSpec = renderOnly
    ? (JSON.parse(readFileSync(JOB_FILE, 'utf-8')) as JobSpec)
    : emitHtmlAndJob();

  if (htmlOnly) {
    console.log('[dossiers] --html-only specified; stopping before Edge/Python.');
    return;
  }

  await renderWithEdge(job);
  await runPythonFinalize();

  if (!keepCache && existsSync(CACHE_DIR)) {
    rmSync(CACHE_DIR, { recursive: true, force: true });
  }
  console.log('[dossiers] Done! All dossiers & manifest.json written to public/dossiers/.');
}

main().catch((err) => {
  console.error('[dossiers] Build failed:', err);
  process.exit(1);
});
