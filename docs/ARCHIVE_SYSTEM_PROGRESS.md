# ASHFORD DOSSIER & ASYMMETRIC INFORMATION SYSTEM — บันทึกความคืบหน้า

> อัปเดตล่าสุด: 15 ธ.ค. 2026 • สถานะ: **เสร็จสมบูรณ์ครบทั้ง 12 ขั้นตอน ✅**
> ผลตรวจสอบ: `npx tsc -b` ผ่าน 0 errors • `vitest run` ผ่าน **127/127** tests • `vite build` ผ่านสมบูรณ์ • สร้างไฟล์ PDF เข้ารหัสครบทั้ง 19 ไฟล์ + `manifest.json`

---

## ✅ สรุปผลงานครบทั้ง 12 ขั้นตอน

| ขั้น | รายละเอียด | สถานะ | ไฟล์หลัก |
|---|---|---|---|
| 1–6 | โครงสร้าง Type, `records.ts`, `blocks.ts`, Almanac 1–20, Dossiers 1–12, Sealed 6 ฉบับ | ✅ เสร็จ | `src/types/archive.ts`, `src/data/archive/{records,blocks,almanacA,almanacB,dossiers}.ts` |
| 7 | ปรับกรอบ Dossier 11 / SEAL-11 (`Intercepted Keyword Register` / SENTINEL = Syndicate mole) + `index.ts` | ✅ เสร็จ | `src/data/archive/dossiers.ts`, `src/data/archive/index.ts`, `src/data/cases/case11.ts` |
| 8 | ปริศนาไขว้ 12 ข้อ + Deterministic Solvers (`solvers.ts`) + หลักฐานใหม่ 12 ชิ้น (`EV-01-29`..`EV-12-25`) + ปฏิกิริยาคนร้าย + Merge เข้าแคมเปญ (280 หลักฐาน / 50 ปริศนา) | ✅ เสร็จ | `src/data/archive/solvers.ts`, `src/data/archive/crossReference.ts`, `src/data/cases/index.ts` |
| 9 | `normalizeSettings()` ย้ายจาก `coopAsymmetricMode` สู่ 3 โหมด (`full-coop`/`asymmetric`/`physical`), `archiveEngine.ts`, `useArchiveStore.ts`, UI หอจดหมายเหตุครบชุด, `#/archive` second-device reader, อัปเดต Workspace & Puzzles (สลับสิทธิ์ D1 ภาคสนาม / D2 หอจดหมายเหตุ + Vigenère Helper + คำใบ้ 3 ขั้น) | ✅ เสร็จ | `src/stores/gameStore/defaults.ts`, `src/services/archiveEngine.ts`, `src/stores/useArchiveStore.ts`, `src/features/archive/*`, `src/App.tsx`, `src/features/investigation/{InvestigationWorkspace,PuzzlesAndHintsPanel}.tsx` |
| 10 | ไปป์ไลน์ PDF (`scripts/build-dossiers.tsx` + `scripts/pdf_finalize.py`), `ASHFORD_ALMANAC.pdf` (38 หน้า + 21 Bookmarks), 18 PDFs เข้ารหัส AES-256, `public/dossiers/manifest.json`, ตัด `/dossiers/*.pdf` ออกจาก SW precache, ชุดทดสอบ `archiveConsistency.test.ts` (54 tests) | ✅ เสร็จ | `scripts/build-dossiers.tsx`, `scripts/pdf_finalize.py`, `public/dossiers/*`, `pwa/serviceWorkerPlugin.ts`, `src/services/__tests__/archiveConsistency.test.ts` |
| 11 | อัปเดตเอกสารทั้งหมด: `README.md`, `CASE_BIBLE.md`, `ASSET_LICENSES.md`, `docs/ASHFORD_ARCHIVE_SYSTEM.md`, `docs/CROSS_REFERENCE_PUZZLES.md` | ✅ เสร็จ | `README.md`, `CASE_BIBLE.md`, `ASSET_LICENSES.md`, `docs/*.md` |
| 12 | ลบ `src/__scratch__/`, ผ่าน `tsc -b` + `vitest` (127/127) + `vite build`, ทดสอบเล่นจริงบนเบราว์เซอร์, Commit & Push GitHub | ✅ เสร็จ | GitHub `main` |
