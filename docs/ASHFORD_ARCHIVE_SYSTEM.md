# ASHFORD ARCHIVE & ASYMMETRIC INVESTIGATION SYSTEM

เอกสารสถาปัตยกรรมและคู่มือการใช้งานระบบ **Ashford City Archive** และโหมดสืบสวนแบบแบ่งข้อมูลไม่เท่ากัน (Asymmetric Information System) สำหรับเกม **THE DETECTIVE FILES — THE ASHFORD FILES**

---

## 1. แนวคิด Single-Source-of-Truth

ข้อมูลอ้างอิงทั้งหมด 38 ฉบับในหอจดหมายเหตุถูกนิยามในรูปแบบ Structured Block (`DocBlock`) เพียงชุดเดียวใน `src/data/archive/` เพื่อเลี้ยงปลายทาง 3 ช่องทางพร้อมกันโดยไม่มีวันเพี้ยนจากกัน:

1. **In-Game Archive Viewer** (`ArchivePanel` → `ArchiveLibraryBrowser` → `DocumentViewer` → `DocumentPage`)
2. **Second-Device Reader** ที่เส้นทาง **`#/archive`** (`ArchiveReaderApp`) สำหรับเปิดบนแท็บเล็ต โทรศัพท์ หรือหน้าต่างแยก
3. **Printable & Encrypted PDFs** ใน `public/dossiers/` (เรนเดอร์ด้วยคอมโพเนนต์ `DocumentPage` + `dossier.css` ตัวเดียวกันผ่าน `npm run dossiers:build`)

```text
src/data/archive/records.ts          <-- แหล่งข้อมูลความจริงเดียว (ตาราง/รหัส/เวลา/กริด)
  ├── almanacA.ts + almanacB.ts      <-- Ashford City Almanac เล่ม 1–20 (PUBLIC)
  ├── dossiers.ts                    <-- Case Dossiers 12 เล่ม (ASH-NN-XXXX) + Sealed 6 ฉบับ
  ├── solvers.ts                     <-- Deterministic Solvers คำนวณคำตอบจาก records.ts + ตรวจว่าคำตอบมีเพียงหนึ่งเดียว
  └── crossReference.ts              <-- ปริศนาไขว้ 12 ข้อ + หลักฐานปลดล็อก 12 ชิ้น + ปฏิกิริยาคนร้าย 12 ข้อ
```

---

## 2. โหมดการเล่น 3 แบบ (`GameSettings.investigationMode`)

สามารถสลับโหมดได้ทั้งที่ **สำนักงานนักสืบ (Headquarters)** และหน้า **ตั้งค่า (Settings)** (พร้อมตัวแปลง `normalizeSettings()` ที่รองรับไฟล์เซฟเวอร์ชันเก่าที่เคยใช้ `coopAsymmetricMode: boolean` อัตโนมัติ):

| โหมด | การเข้าถึงของ D1 (นักสืบคนที่ 1) | การเข้าถึงของ D2 (นักสืบคนที่ 2) | เหมาะสำหรับ |
|---|---|---|---|
| **`full-coop`** (ร่วมมือเต็มรูปแบบ) | ทุกแท็บ + หอจดหมายเหตุ | ทุกแท็บ + หอจดหมายเหตุ | นั่งเล่นหน้าจอเดียวกัน อ่านเอกสารและช่วยกันคิดทุกส่วน |
| **`asymmetric`** (แบ่งบทบาท 2 คน Hot-Seat) | **สายภาคสนาม**: แผนที่เมือง, สอบปากคำ, แฟ้มหลักฐาน, Field Briefing Board | **นักวิเคราะห์หอจดหมายเหตุ**: หอจดหมายเหตุ (38 ฉบับ), ห้องไขปริศนา & ถอดรหัส | สลับเครื่องกันเล่นพร้อมม่านบังหน้าจอ ต้องสื่อสารข้อมูลภาคสนาม ↔ ข้อมูลจดหมายเหตุด้วยวาจา |
| **`physical`** (เอกสารพิมพ์ / อุปกรณ์ที่ 2) | ภาคสนามทั้งหมดบนจอหลัก + ศูนย์พิมพ์ `PrintCenter` (แสดง Access Code & ลิงก์ `#/archive`) | เปิด `#/archive` บนอุปกรณ์ที่ 2 หรืออ่าน PDF ที่พิมพ์ออกกระดาษ | ประสบการณ์ Tabletop Detective เต็มรูปแบบ (1 เครื่องเปิดคดี + 1 แท็บเล็ต/กองเอกสารกระดาษ) |

---

## 3. โครงสร้างคลังเอกสาร 38 ฉบับและสิทธิ์การเข้าถึง

- **Ashford City Almanac (`ALM-01` – `ALM-20`, รวม 20 เล่ม)**:
  - สถานะ: `PUBLIC` เปิดอ่านและค้นหาได้ตลอดเวลา ไม่มีสปอยล์คดี
  - ไฟล์พิมพ์: `public/dossiers/ASHFORD_ALMANAC.pdf` (38 หน้า, มีสารบัญปก + PDF Outline Bookmarks ครบทุกเล่ม, ไม่ล็อกรหัสผ่าน)
- **Case Dossiers (`DOS-01` – `DOS-12`, รวม 12 เล่ม)**:
  - สถานะ: `conditional` — เปิดอัตโนมัติในเกมเมื่อคดีที่เกี่ยวข้องปลดล็อกในแคมเปญ พร้อมแสดง Access Code (`ASH-NN-XXXX`) ให้คัดลอกไปปลดล็อกบน `#/archive` หรือเปิดไฟล์ PDF
  - ไฟล์พิมพ์: `public/dossiers/DOS-01.pdf` ถึง `DOS-12.pdf` (เข้ารหัส **AES-256** ด้วย Access Code ของแต่ละเล่ม)
- **Sealed Bonus Documents (`SEAL-01`, `SEAL-03`, `SEAL-05`, `SEAL-08`, `SEAL-11`, `SEAL-12`, รวม 6 ฉบับ)**:
  - สถานะ: เนื้อหาเสริม (`optional: true`) ไม่บังคับสำหรับการไขปริศนาใด ๆ
  - เงื่อนไขหลากหลาย: ปิดคดี (`SEAL-01`, `SEAL-12`), พบหลักฐาน (`SEAL-03`), ไขปริศนา (`SEAL-05`), เงื่อนไขหลายขั้น (`SEAL-08`), และรหัสผ่านลับที่ผู้เล่นค้นพบเอง (`SEAL-11`)
  - ไฟล์พิมพ์: `public/dossiers/SEAL-XX.pdf` (เข้ารหัส **AES-256** ด้วยรหัสเดียวกับในเกม)

---

## 4. ไปป์ไลน์สร้างไฟล์ PDF เข้ารหัส (`npm run dossiers:build`)

1. **`scripts/build-dossiers.tsx`** (รันด้วย `vite-node`):
   - ฝังฟอนต์โอเพนซอร์สในเครื่อง (`IBM Plex Sans Thai`, `Cormorant Garamond`, `IBM Plex Mono`) เป็น Base64 WOFF2 คู่กับ `src/features/archive/dossier.css` เพื่อให้ภาษาไทยและตารางแสดงผลคมชัด 100% แบบออฟไลน์
   - เรนเดอร์เอกสารทั้ง 39 ชิ้น (ปก Almanac + 20 เล่ม + 12 Dossiers + 6 Sealed) ด้วย `react-dom/server` (`renderToStaticMarkup`)
   - พิมพ์เป็นไฟล์ PDF ดิบผ่าน Microsoft Edge Headless (`--headless=new --no-pdf-header-footer --print-to-pdf=...`)
2. **`scripts/pdf_finalize.py`** (รันด้วย `py -3`, ใช้ `pypdf`):
   - รวมปกและ Almanac เล่ม 1–20 เป็น `public/dossiers/ASHFORD_ALMANAC.pdf` พร้อม Outline Bookmarks และ Metadata
   - เข้ารหัส `DOS-01..12.pdf` และ `SEAL-01..12.pdf` ด้วย **AES-256**
   - ออกไฟล์ `public/dossiers/manifest.json` พร้อมลายนิ้วมือ `contentHash` (`computeArchiveContentHash`) โดยไม่เก็บ plaintext password ใด ๆ ใน manifest
3. **Service Worker Exclusion (`pwa/serviceWorkerPlugin.ts`)**:
   - คัด `/dossiers/*.pdf` ออกจาก `PRECACHE_URLS` เพื่อให้การโหลดเกมครั้งแรกเบาและเร็ว ขณะที่ไฟล์ PDF ยังดาวน์โหลดตรงจาก `/dossiers/...` ได้ปกติทุกเวลา

---

## 5. การตรวจสอบความถูกต้องอัตโนมัติ (`archiveConsistency.test.ts`)

ชุดทดสอบ `src/services/__tests__/archiveConsistency.test.ts` (54 เคสทดสอบ) ตรวจจับความคลาดเคลื่อนทุกครั้งที่รัน `npm test`:
- รหัสเอกสารและรหัสอ้างอิงทั้ง 38 ฉบับไม่ซ้ำกัน
- ผลจาก `CROSS_REFERENCE_SOLVERS` ตรงกับ `correctAnswer` และ `validAnswer` ของทั้ง 12 ปริศนา
- ข้อความ `fieldFacts` ทุกคำปรากฏตรงตัวในหลักฐานภาคสนาม และ `archiveFacts` ทุกคำปรากฏตรงตัวในเอกสารอ้างอิง
- เอกสารอ้างอิงทุกฉบับเปิดได้ก่อนหรือพร้อมกับจังหวะที่คดีเปิด (ไม่มีวงจรล็อกตาย)
- คนร้ายทุกคดีมี `evidenceReactions` รองรับหลักฐานใหม่ทั้ง 12 ชิ้น (`EV-01-29`..`EV-12-25`)
- ความสอดคล้องปฏิทินปี 1994, ชื่อเจ้าของเรือปี 1979 (`Vespera Shipping S.A.`), คณิตศาสตร์ Vigenère, และห้องพักโรงแรม
- `public/dossiers/manifest.json` ตรงกับ `computeArchiveContentHash(ARCHIVE_DOCUMENTS)`, มีไฟล์ PDF ครบทั้ง 19 ไฟล์บนดิสก์, และไม่มีรหัสผ่านหลุดใน manifest
