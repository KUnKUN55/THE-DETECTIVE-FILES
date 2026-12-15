# THE DETECTIVE FILES — THE ASHFORD FILES (Complete 12-Case Campaign)

> **"Two Minds. Countless Clues. One Truth."**
> เกมสืบสวนสอบสวนร่วมมือกัน 2 คนบนคอมพิวเตอร์เครื่องเดียว (Local Cooperative Mystery Investigation Game) พร้อมระบบหอจดหมายเหตุเมืองแอชฟอร์ด (Ashford City Archive) และชุดเอกสาร PDF เข้ารหัส — Static-First Web Application พร้อม Deploy บน GitHub + Vercel โดยไม่ต้องเช่า VPS หรือฐานข้อมูลออนไลน์

---

## จุดเด่นหลักของเกม

- **ครบทั้ง 12 คดีหลักของแคมเปญ THE ASHFORD FILES (Arc I–III)**:
  - **Arc I — รอยร้าวแห่งตระกูล**: Case 01 (The Locked Room), Case 02 (The Missing Letter), Case 03 (The Last Passenger), Case 04 (The False Identity)
  - **Arc II — เงามืดปี 1979**: Case 05 (The Forgotten Evidence), Case 06 (The Silent Witness), Case 07 (The Empty Office), Case 08 (The Blackwood Legacy)
  - **Arc III — เครือข่ายแอชฟอร์ด**: Case 09 (The False Alibi), Case 10 (The Archive), Case 11 (The Connection), Case 12 (The Final Truth — Grand Finale)
- **ความลึกของเนื้อหา**:
  - **280 หลักฐานจริง** (268 หลักฐานหลัก + 12 หลักฐานปลดล็อกจากปริศนาไขว้หอจดหมายเหตุ) ครบทั้ง 5 หมวด (วัตถุพยาน, เอกสาร, ดิจิทัล/เสียง, นิติเวช, คำให้การ) พร้อมโหมดเปรียบเทียบเอกสารเคียงข้าง (Side-by-Side) และ **5 แผนผัง SVG แบบโต้ตอบได้** (คฤหาสน์แบล็กวูด, ขบวนรถไฟสายเหนือ, ธนาคารแวนเดอร์บิลต์, อุโมงค์ใต้ดินโรงละครหลวง, ห้องนิรภัยพิพิธภัณฑ์ปี 1898)
  - **77 บทบาทผู้ต้องสงสัยและพยาน** พร้อมระบบ **"ยื่นหลักฐานหักล้างคำให้การ"** และ **Cross-Examination** รายประโยค
  - **50 ปริศนาที่ตรวจสอบย้อนกลับได้จริง** (38 ปริศนาภาคสนาม: Caesar Cipher Wheel, ตู้เซฟ/ห้องนิรภัยหมุนรหัส, นิติเวช, เปรียบเทียบเอกสาร + **12 ปริศนาไขว้หอจดหมายเหตุ Cross-Reference** พร้อมเครื่องมือถอดรหัส Vigenère และคำใบ้ 3 ขั้นแบบสมัครใจ)
  - **แผนที่เมือง Ashford City ครบ 25 เขต** ที่เปิดใช้งานครอบคลุมทั้งเมืองตลอด 12 คดี
  - **ระบบระดับความยาก 3 แบบ** (`Rookie` / `Detective` / `Inspector` ที่มีนาฬิกาสืบสวน 3 วัน 24 ชม. + Pressure Events เฉพาะคดี) และ **Obra Dinn Batch-of-3 Verdict** + **Campaign Order / Free Play**
- **หอจดหมายเหตุเมืองแอชฟอร์ด (Ashford City Archive) & 3 โหมดสืบสวน 2 คน**:
  - **เอกสารอ้างอิง 38 ฉบับ** จากแหล่งข้อมูลเดียว: **Ashford City Almanac 20 เล่ม** (สาธารณะ), **Case Dossiers 12 เล่ม** (ปลดล็อกตามคดีพร้อม Access Code), และ **Sealed Bonus Documents 6 ฉบับ**
  - **Full Co-op (ร่วมมือเต็มรูปแบบ)**: ทั้งสองคนดูทั้งภาคสนามและหอจดหมายเหตุร่วมกันได้บนจอเดียว
  - **Asymmetric 2P (แบ่งบทบาท Hot-Seat)**: นักสืบคนที่ 1 = **สายภาคสนาม** (แผนที่ สอบปากคำ หลักฐาน Field Briefing) • นักสืบคนที่ 2 = **นักวิเคราะห์หอจดหมายเหตุ** (Archive 38 ฉบับ + ห้องไขปริศนา & ถอดรหัส) พร้อมม่านบังหน้าจอเมื่อสลับเครื่อง
  - **Physical / Second-Device Mode**: ให้คู่หูเปิดเครื่องอ่านแยกอุปกรณ์ที่ **`#/archive`** บนแท็บเล็ต/มือถือ หรือดาวน์โหลดชุด **PDF พร้อมพิมพ์** (`ASHFORD_ALMANAC.pdf` 38 หน้าพร้อมบุ๊กมาร์ก + `DOS-01..12.pdf` และ `SEAL-01..12.pdf` ที่เข้ารหัส **AES-256** ด้วย Access Code/รหัสผ่านเดียวกับในเกม)
- **Local-First & Offline-Ready**: บันทึกอัตโนมัติลง IndexedDB + LocalStorage, Manual Save Slots, Export/Import `.json`, Self-Hosted Fonts (`@fontsource`), และ Service Worker precache (แยกไฟล์ PDF ออกจากการ precache ล่วงหน้าเพื่อไม่เปลืองแบนด์วิดท์)
- **Web Audio Noir Engine**: ดนตรีเปียโนนัวร์เปลี่ยนตามฉาก + เสียงฝนและนาฬิกา + เสียงเอฟเฟกต์สัมผัส สังเคราะห์แบบเรียลไทม์ 100% ออฟไลน์

---

## คำสั่งพัฒนา ทดสอบ และสร้างเอกสาร PDF

```bash
npm install            # ติดตั้งแพ็กเกจ
npm run dev            # รันเซิร์ฟเวอร์พัฒนา (http://localhost:5173)
npm test               # รันชุดทดสอบอัตโนมัติ 127 รายการ (Vitest: 12 คดี + กฎแคมเปญ + Archive QA)
npm run build          # ตรวจ TypeScript (tsc -b) + สร้าง Production Build & Service Worker
npm run dossiers:build # สร้างไฟล์ PDF 19 ไฟล์ + เข้ารหัส AES-256 + public/dossiers/manifest.json
```

---

## เอกสารในโปรเจกต์

- `GAME_DESIGN_DOCUMENT.md` — เอกสารออกแบบเกมและจักรวาล Ashford City
- `CASE_BIBLE.md` — คู่มือเฉลยทั้ง 12 คดี ปริศนาไขว้ 12 ข้อ และตารางรหัส Access Code สำหรับทีมพัฒนา (Confidential QA)
- `docs/ASHFORD_ARCHIVE_SYSTEM.md` — สถาปัตยกรรมระบบหอจดหมายเหตุ 3 โหมดการเล่น `#/archive` และไปป์ไลน์สร้าง PDF เข้ารหัส
- `docs/CROSS_REFERENCE_PUZZLES.md` — รายละเอียดครบ 10 หัวข้อของปริศนาไขว้หอจดหมายเหตุทั้ง 12 คดี
- `docs/ARCHIVE_SYSTEM_PROGRESS.md` — บันทึกสถานะการพัฒนาระบบ Archive
- `ASSET_LICENSES.md` — รายการสื่อภาพ เสียง ฟอนต์ และเอกสาร PDF พร้อมสิทธิ์การใช้งาน
- `DEPLOYMENT.md` — คู่มือการอัปโหลด GitHub และ Deploy ขึ้น Vercel
