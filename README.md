# THE DETECTIVE FILES — THE ASHFORD FILES (Complete 12-Case Campaign)

> **"Two Minds. Countless Clues. One Truth."**
> เกมสืบสวนสอบสวนร่วมมือกัน 2 คนบนคอมพิวเตอร์เครื่องเดียว (Local Cooperative Mystery Investigation Game) — Static-First Web Application พร้อม Deploy บน GitHub + Vercel โดยไม่ต้องเช่า VPS หรือฐานข้อมูลออนไลน์

---

## จุดเด่นหลักของเกม

- **ครบทั้ง 12 คดีหลักของแคมเปญ THE ASHFORD FILES (Arc I–III)**:
  - **Arc I — รอยร้าวแห่งตระกูล**: Case 01 (The Locked Room), Case 02 (The Missing Letter), Case 03 (The Last Passenger), Case 04 (The False Identity)
  - **Arc II — เงามืดปี 1979**: Case 05 (The Forgotten Evidence), Case 06 (The Silent Witness), Case 07 (The Empty Office), Case 08 (The Blackwood Legacy)
  - **Arc III — เครือข่ายแอชฟอร์ด**: Case 09 (The False Alibi), Case 10 (The Archive), Case 11 (The Connection), Case 12 (The Final Truth — Grand Finale)
- **ความลึกของเนื้อหา**:
  - **268 หลักฐานจริง** ครบทั้ง 5 หมวด (วัตถุพยาน, เอกสาร, ดิจิทัล/เสียง, นิติเวช, คำให้การ) พร้อมโหมดเปรียบเทียบเอกสารเคียงข้าง (Side-by-Side) และ **5 แผนผัง SVG แบบโต้ตอบได้** (คฤหาสน์แบล็กวูด, ขบวนรถไฟสายเหนือ, ธนาคารแวนเดอร์บิลต์, อุโมงค์ใต้ดินโรงละครหลวง, ห้องนิรภัยพิพิธภัณฑ์ปี 1898)
  - **77 บทบาทผู้ต้องสงสัยและพยาน** พร้อมระบบ **"ยื่นหลักฐานหักล้างคำให้การ"** เพื่อจับพิรุธและปลดล็อกข้อมูลลับ
  - **38 ปริศนาที่ตรวจสอบย้อนกลับได้จริง** (Caesar Cipher Wheel, ตู้เซฟ/ห้องนิรภัยหมุนรหัส, คำนวณเวลาทางนิติเวช, เปรียบเทียบเอกสารปลอม) + **ระบบคำใบ้ 3 ระดับแบบสมัครใจ**
  - **แผนที่เมือง Ashford City ครบ 25 เขต** ที่เปิดใช้งานครอบคลุมทั้งเมืองตลอด 12 คดี
- **ออกแบบเพื่อคู่หูนักสืบ 2 คน (Local Co-op)**: Evidence Board ไม้ก๊อกลากวางการ์ดและโยงเส้นด้ายสีระบุความสัมพันธ์, สลับป้ายนักสืบ `D1/D2`, Timeline Builder, Detective Notebook และระบบปิดคดีหลายรูปแบบพร้อมประเมินคะแนน
- **Local-First & Offline-Ready**: บันทึกอัตโนมัติลง IndexedDB + LocalStorage, Manual Save Slots, Export/Import `.json` และ Service Worker
- **Web Audio Noir Engine**: ดนตรีเปียโนนัวร์เปลี่ยนตามฉาก + เสียงฝนและนาฬิกา + เสียงเอฟเฟกต์สัมผัส สังเคราะห์แบบเรียลไทม์ 100% ออฟไลน์

---

## คำสั่งพัฒนาและทดสอบ

```bash
npm install      # ติดตั้งแพ็กเกจ
npm run dev      # รันเซิร์ฟเวอร์พัฒนา (http://localhost:5173)
npm test         # รันชุดทดสอบตรวจสอบความถูกต้องของทั้ง 12 คดีและตรรกะ (Vitest)
npm run build    # สร้าง Production Build สำหรับ Deploy บน Vercel
```

---

## เอกสารในโปรเจกต์

- `GAME_DESIGN_DOCUMENT.md` — เอกสารออกแบบเกมและจักรวาล Ashford City
- `CASE_BIBLE.md` — คู่มือเฉลยทั้ง 12 คดีและตารางความจริงสำหรับทีมพัฒนา (Confidential QA)
- `ASSET_LICENSES.md` — รายการสื่อภาพ เสียง และสิทธิ์การใช้งาน
- `DEPLOYMENT.md` — คู่มือการอัปโหลด GitHub และ Deploy ขึ้น Vercel
