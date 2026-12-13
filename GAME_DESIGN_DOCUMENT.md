# THE DETECTIVE FILES — Game Design Document (GDD)

> **Tagline**: *"Two Minds. Countless Clues. One Truth."*
> **Campaign I**: *THE ASHFORD FILES*
> **Version**: 1.0 (Production Baseline — Phase 1–4 Complete with Gold-Standard Case 01)
> **Platform**: Static-First Web Application (Desktop Browser, Offline-Capable PWA)
> **Infrastructure**: GitHub + Vercel (Zero VPS, Zero Cloud DB, Zero Login, Local-First Persistence)
> **Players**: 2 Detectives — Local Cooperative (Shared Screen / Single Computer)
> **Primary Language**: ภาษาไทย (Thai-First with authentic archival English document headers)

---

## 1. Vision & Core Pillar

**THE DETECTIVE FILES** คือเกมสืบสวนสอบสวนเชิงลึกสำหรับผู้เล่น 2 คนที่นั่งสืบสวนร่วมกันหน้าจอเดียว ผู้เล่นรับบทเป็นคู่หูนักสืบเอกชนแห่งสำนักงาน **Ashford Private Investigations** ที่ได้รับเชิญให้ร่วมสืบสวนคดีลึกลับซับซ้อนในเมืองสมมติ **Ashford City** (พ.ศ. 2537 / พฤศจิกายน 1994)

### Design Pillars
1. **No Hand-Holding, Fair-Play Deduction**: เกมจะไม่เปิดเผยคำตอบโดยตรงก่อนปิดคดี และไม่สร้างปริศนาที่ต้องเดา ทุกข้อสรุปต้องพิสูจน์ย้อนกลับได้จากหลักฐานอย่างน้อย 2 ชิ้นขึ้นไป
2. **Evidence Board as the Heart of Co-op**: กระดานสืบสวนไม้ก๊อกแบบ Interactive (ลากวางการ์ดหลักฐาน/ตัวละคร/โพสต์อิท, โยงเส้นด้ายแดง/ทอง/น้ำเงินระบุประเภทความสัมพันธ์, ปักหมุดแท็กนักสืบ D1/D2) คือพื้นที่กลางที่ผู้เล่น 2 คนใช้ถกเถียงและสังเคราะห์ความจริงร่วมกัน
3. **Tactile Archival Immersion**: เอกสารทุกชิ้นถูกนำเสนอในรูปแบบเอกสารนิติเวชและเอกสารประวัติศาสตร์ที่อ่านและตรวจสอบรายละเอียดได้จริง (Zoom/Pan, แว่นขยายตรวจร่องรอย, เปรียบเทียบเอกสาร 2 ชิ้นเคียงข้างกัน Side-by-Side) โดยไม่ใช้ภาพ AI ที่มีตัวอักษรบิดเบี้ยวเป็นเอกสารสำคัญ
4. **Open-Ended Investigation Loop**: ไม่บังคับเส้นทางเดินเป็นเส้นตรง ผู้เล่นเลือกลงพื้นที่บนแผนที่เมือง Ashford, สอบปากคำผู้ต้องสงสัย, นำหลักฐานมาแย้งคำให้การ, ไขปริศนาเฉพาะทาง, จัดเรียง Timeline และจดสมุดบันทึกได้อย่างอิสระ
5. **Local-First & Offline-Ready**: บันทึกความคืบหน้าอัตโนมัติลง IndexedDB + LocalStorage สำรอง รองรับ Manual Save Slots และการ Export/Import ไฟล์ `.json` พร้อม Service Worker สำหรับเล่นแบบออฟไลน์

---

## 2. Core Gameplay Loop

```mermaid
flowchart LR
    A["รับแจ้งเหตุ & Case Briefing"] --> B["วางแผนสืบสวน 2 คน"]
    B --> C["สำรวจแผนที่เมือง Ashford"]
    B --> D["ตรวจหลักฐาน & เอกสาร"]
    B --> E["สอบปากคำ & แย้งหลักฐาน"]
    C --> F["ค้นพบหลักฐาน & เบาะแสใหม่"]
    D --> F
    E --> F
    F --> G["กระดานหลักฐาน (Evidence Board)"]
    F --> H["สร้าง Timeline & สมุดบันทึก"]
    F --> I["ไขปริศนา (Cipher / Safe / Forgery)"]
    G --> J{"พบข้อขัดแย้ง?"}
    H --> J
    I --> J
    J -- "ใช่: กลับไปสืบเพิ่ม" --> B
    J -- "พร้อมสรุปคดี" --> K["Case Resolution Report"]
    K --> L["เปิดเผยความจริง & ประเมินคะแนน"]
```

---

## 3. World Universe: ASHFORD CITY (1994)

เมืองท่าอุตสาหกรรมกึ่งวิกตอเรียนทางตอนเหนือที่มีประวัติศาสตร์ยาวนานกว่าสองศตวรรษ ผสมผสานความรุ่งเรืองของตระกูลพ่อค้าเก่าแก่กับเงามืดของเครือข่ายอิทธิพล **The Ashford Syndicate**

### 25 Canonical Locations of Ashford City
1. **Detective Agency (สำนักงานนักสืบแอชฟอร์ด)** — ฐานบัญชาการของคู่หูนักสืบ ย่านเมืองเก่า
2. **Blackwood Mansion (คฤหาสน์แบล็กวูด)** — คฤหาสน์หินยุคปลายวิกตอเรียนบนเนินเขา Northside (จุดเกิดเหตุคดีที่ 01)
3. **Ashford Police Department (กองบัญชาการตำรวจแอชฟอร์ด)** — สำนักงานสารวัตรอาเธอร์ เกรย์ และฝ่ายนิติเวช
4. **Central Hospital (โรงพยาบาลกลางแอชฟอร์ด)** — ห้องชันสูตรและเวชระเบียนกลางของเมือง
5. **Medical Research Laboratory (สถาบันวิจัยการแพทย์แอชฟอร์ด)** — ห้องปฏิบัติการภายใต้การดูแลของ ดร. มาร์ติน เครน
6. **Old Harbor (ท่าเรือเก่าแอชฟอร์ด)** — โกดังสินค้าหมายเลข 7 (จุดเกิดเหตุไฟไหม้ปี 1979) และผับ The Brass Anchor
7. **Northside Residential Area (ย่านที่พักอาศัยนอร์ทไซด์)** — ย่านคฤหาสน์และสถานีไฟฟ้าย่อย Northside
8. **Financial District (ย่านการเงินและสำนักงานใหญ่ Blackwood Holdings)** — อาคารสำนักงานของตระกูลแบล็กวูด
9. **Ashford Newspaper Office (สำนักงานหนังสือพิมพ์ Ashford Chronicle)** — คลังข่าวเก่าและไมโครฟิล์มตั้งแต่ปี 1920
10. **City Hall (ศาลาว่าการเมืองแอชฟอร์ด)** — สำนักงาน ส.ส. เรจินัลด์ ฮาร์เกรฟส์ (เชื่อมโยงคดีที่ 02)
11. **Old Railway Station (สถานีรถไฟเก่าแอชฟอร์ด)** — ชุมทางรถไฟสายเหนือ (เชื่อมโยงคดีที่ 03)
12. **Ashford University (มหาวิทยาลัยแอชฟอร์ด)** — คณะนิติวิทยาศาสตร์และประวัติศาสตร์ (เชื่อมโยงคดีที่ 04)
13. **Ashford Central Library (หอสมุดกลางแอชฟอร์ด)** — คลังแผนที่และเอกสารท้องถิ่น
14. **Riverside Hotel (โรงแรมริเวอร์ไซด์)** — โรงแรมหรูริมแม่น้ำแอชฟอร์ด (เชื่อมโยงคดีที่ 06)
15. **Industrial District (เขตอุตสาหกรรม)** — โรงงานเครื่องจักรและคลังสินค้า
16. **St. Mary's Church (โบสถ์เซนต์แมรี)** — ทะเบียนราษฎร์โบราณและสุสานเก่า
17. **Westbridge Prison (เรือนจำเวสต์บริดจ์)** — ทัณฑสถานความมั่นคงสูงริมสะพาน Westbridge (เชื่อมโยงคดีที่ 05)
18. **Royal Theatre (โรงละครหลวงแอชฟอร์ด)** — แหล่งรวมชนชั้นสูงและพยานคดีที่ 09
19. **Abandoned Factory (โรงงานร้างฝั่งตะวันออก)** — จุดนัดพบลับของเครือข่าย
20. **City Archives (หอจดหมายเหตุเมืองแอชฟอร์ด)** — คลังเอกสารประวัติศาสตร์ที่ถูกดัดแปลง (เชื่อมโยงคดีที่ 10)
21. **Ashford Cemetery (สุสานแอชฟอร์ด)** — สุสานตระกูลแบล็กวูดและเหยื่อไฟไหม้ปี 1979
22. **Underground Station (สถานีรถไฟใต้ดินแอชฟอร์ด)** — เครือข่ายอุโมงค์เก่าสมัยสงคราม
23. **Private Banking Office (ธนาคารเอกชนแวนเดอร์บิลต์-แอชฟอร์ด)** — ตู้นิรภัยส่วนตัวและกองทุน Vespera Trust
24. **Black Market District (ย่านตลาดมืดและบ่อนใต้ดิน)** — แหล่งหนี้พนันของจูเลียนและเครือข่ายข้อมูลลับ
25. **Ashford Museum (พิพิธภัณฑ์แอชฟอร์ด)** — คลังวัตถุโบราณและประวัติศาสตร์ผู้ก่อตั้งเมือง (เชื่อมโยงคดีที่ 12)

---

## 4. Campaign Structure: THE ASHFORD FILES (12 Main Cases + 3 Story Arcs)

- **Arc I — The Fractured Legacy (Cases 01–04)**: รอยร้าวของตระกูลและเอกสารที่ถูกบิดเบือน
  - **CASE 01 — THE LOCKED ROOM** *(Full Playable Gold Standard — 28 Evidence, 7 Suspects/Witnesses, 5 Puzzles)*
  - **CASE 02 — THE MISSING LETTER** *(จดหมายถึง ส.ส. ฮาร์เกรฟส์ ที่เชื่อมตรงจากเบาะแสซองจดหมายของพ่อบ้านเฮนรี)*
  - **CASE 03 — THE LAST PASSENGER** *(การหายตัวไปบนรถไฟสายเหนือพร้อมพยานให้การขัดแย้ง)*
  - **CASE 04 — THE FALSE IDENTITY** *(บุคคลที่สวมรอยชื่อผู้เสียชีวิตจากเหตุการณ์ปี 1979)*
- **Arc II — Shadows of 1979 (Cases 05–08)**: ความจริงที่ถูกฝังกลบเมื่อ 15 ปีก่อน
  - **CASE 05 — THE FORGOTTEN EVIDENCE**
  - **CASE 06 — THE SILENT WITNESS**
  - **CASE 07 — THE EMPTY OFFICE**
  - **CASE 08 — THE BLACKWOOD LEGACY**
- **Arc III — The Ashford Syndicate (Cases 09–12)**: การเชื่อมโยงเครือข่ายและบทสรุปแห่งความจริง
  - **CASE 09 — THE FALSE ALIBI**
  - **CASE 10 — THE ARCHIVE**
  - **CASE 11 — THE CONNECTION**
  - **CASE 12 — THE FINAL TRUTH**

---

## 5. Art & Audio Direction

### Visual Palette (Cinematic Detective Noir & Dark Academia)
- **Charcoal Black**: `#101114` / `#17191E` (พื้นผิวหลักและเงา)
- **Deep Navy**: `#182230` (แผงข้อมูลและแผนที่ยามค่ำคืน)
- **Warm Brown / Cork**: `#3A2B20` / `#523C2B` (โต๊ะไม้และกระดานหลักฐาน)
- **Antique Paper**: `#EFE6D5` / `#E5D8BF` (เอกสารหลักฐานและรายงานนิติเวช)
- **Muted Burgundy**: `#7E262E` (ด้ายแดงความขัดแย้ง ตราประทับลับ คราบหลักฐาน)
- **Brass Gold**: `#C59B57` (ขอบทองเหลือง ป้ายคดี หมุดสำคัญ ไฮไลต์)
- **Desaturated Green**: `#4C6B5C` (สถานะยืนยันแล้ว หลักฐานสอดคล้อง)

### Typography
- **Thai Body & UI**: `IBM Plex Sans Thai`, `Noto Sans Thai`
- **Classical Display & Archival Serif**: `Cormorant Garamond`, `Libre Baskerville`
- **Typewriter / Forensic Mono**: `IBM Plex Mono`, `JetBrains Mono`

### Audio System (Procedural Web Audio Noir Engine)
- **Dynamic Music Scenes**: Main Menu (Dark Atmospheric Piano), Investigation (Mystery Ambient), Crime Scene (Tension Drone), Interrogation (Psychological Pulse), Puzzle (Focused Arpeggio), Discovery (Subtle Chord Swell), Resolution (Emotional Noir Score)
- **Ambient Layer**: Subtle rain on windowpane + distant grandfather clock tick
- **Tactile Foley SFX**: Folder open, paper turn, pushpin thud, red string snap, typewriter key, safe dial click, lock open, discovery chime, contradiction impact
- **Controls**: Master, Music, SFX, Ambience sliders + Instant Mute + Browser gesture unlock

---

## 6. Technical Architecture

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + Framer Motion + Lucide Icons
- **State**: Zustand (data-driven game engine separated strictly from UI)
- **Persistence**: IndexedDB (primary async storage via `idb-keyval`/custom wrapper) + LocalStorage fallback + JSON Export/Import with schema validation + Auto-Save on every action
- **Offline Support**: Service Worker (`public/sw.js`) pre-caching app shell and local assets
- **Testing & QA**: Vitest automated content integrity tests (verifying all IDs, evidence reachability, clue dependency graph, puzzle verification, and deduction scoring logic)
