# ASSET LICENSES & ATTRIBUTION — THE DETECTIVE FILES

เอกสารนี้บันทึกรายการสื่อภาพ เสียง และฟอนต์ทั้งหมดที่ใช้ในโปรเจกต์ **THE DETECTIVE FILES** พร้อมสิทธิ์การใช้งาน เพื่อให้มั่นใจว่าไม่มีการละเมิดลิขสิทธิ์และไม่มีการ Hotlink สื่อภายนอกโดยไม่ได้รับอนุญาต

---

## 1. Visual Assets (ภาพประกอบฉาก แผนที่ และตัวละคร)

ภาพประกอบฉาก สถานที่ และภาพบุคคลใน `public/images/` ทั้งหมดถูกสร้างขึ้นใหม่โดยเฉพาะสำหรับจักรวาล **Ashford City** เพื่อเอกภาพทางศิลปะ (Cinematic Detective Noir / 1994 Neo-Victorian Editorial) ไม่มีตัวอักษรบิดเบี้ยวบนเอกสารหลักฐานสำคัญ และเก็บไว้ภายในโปรเจกต์แบบ Local-First:

| ไฟล์ | คำอธิบาย | แหล่งที่มา / สิทธิ์ |
|---|---|---|
| `detective-office-bg.jpg` | พื้นหลังสำนักงานนักสืบแอชฟอร์ด (Main Menu & HQ) | Original AI-Generated Asset for this Project |
| `ashford-city-map.jpg` | แผนที่เมือง Ashford City แนวนัวร์ย้อนยุค | Original AI-Generated Asset for this Project |
| `blackwood-mansion-ext.jpg` | ภายนอกคฤหาสน์แบล็กวูดคืนฝนตก | Original AI-Generated Asset for this Project |
| `crime-scene-study.jpg` | ภาพสถานที่เกิดเหตุ ห้องทำงานชั้น 2 คฤหาสน์แบล็กวูด | Original AI-Generated Asset for this Project |
| `old-harbor-rain.jpg` | ท่าเรือเก่าแอชฟอร์ดและย่านผับ The Brass Anchor | Original AI-Generated Asset for this Project |
| `medical-lab-noir.jpg` | สถาบันวิจัยการแพทย์แอชฟอร์ด | Original AI-Generated Asset for this Project |
| `portrait-edward.jpg` | ภาพถ่าย เอ็ดเวิร์ด แบล็กวูด | Original AI-Generated Asset for this Project |
| `portrait-eleanor.jpg` | ภาพถ่าย เอเลนอร์ แบล็กวูด | Original AI-Generated Asset for this Project |
| `portrait-julian.jpg` | ภาพถ่าย จูเลียน แบล็กวูด | Original AI-Generated Asset for this Project |
| `portrait-crane.jpg` | ภาพถ่าย ดร. มาร์ติน เครน | Original AI-Generated Asset for this Project |
| `portrait-henry.jpg` | ภาพถ่าย เฮนรี วอลช์ | Original AI-Generated Asset for this Project |
| `portrait-clara.jpg` | ภาพถ่าย คลาร่า แวนซ์ | Original AI-Generated Asset for this Project |
| `portrait-lucy.jpg` | ภาพถ่าย ลูซี ธอร์น | Original AI-Generated Asset for this Project |
| `portrait-mercer.jpg` | ภาพถ่าย โธมัส เมอร์เซอร์ | Original AI-Generated Asset for this Project |
| `railway-station-noir.jpg` | สถานีรถไฟเก่าแอชฟอร์ดยามค่ำคืน (Case 03 & 09) | Original AI-Generated Asset for this Project |
| `royal-theatre-noir.jpg` | โรงละครหลวงแอชฟอร์ด (Case 09) | Original AI-Generated Asset for this Project |
| `archives-museum-noir.jpg` | หอจดหมายเหตุและพิพิธภัณฑ์แอชฟอร์ด (Case 10 & 12) | Original AI-Generated Asset for this Project |
| `logo-emblem.svg` / `favicon.svg` | โลโก้ตราประจำเกม THE DETECTIVE FILES (แว่นขยายทองเหลือง รูกุญแจ ปากกาหมึกซึม และตราครั่ง) | Original Vector Artwork for this Project |
| `portrait-inspector-gray.jpg`, `portrait-hargraves.jpg`, `portrait-evelyn-ross.jpg` | ภาพถ่ายตัวละครหลักที่กลับมาหลายคดี (ใช้กับคนนั้นคนเดียว) | Original AI-Generated Asset for this Project |
| `portrait-man-*.jpg`, `portrait-woman-*.jpg` | คลังภาพบุคคลทั่วไป 9 ภาพสำหรับตัวละครคดี 02–12 (ไม่ซ้ำกันภายในคดีเดียว แต่ใช้ซ้ำข้ามคดี ดู `src/utils/portraitCatalog.ts`) | Original AI-Generated Asset for this Project |

### Archival Documentary Evidence & Floorplans
เอกสารหลักฐานที่มีข้อความทั้งหมด (พินัยกรรม Codicil, สำเนาคาร์บอน, รายงานชันสูตร, ผลพิษวิทยา, บันทึกสายโทรศัพท์, ใบเสร็จ, ข่าวตัดหนังสือพิมพ์ปี 1979, แผนผังสถาปัตยกรรมคฤหาสน์, สมุดบัญชีลับ) ถูกสร้างด้วยระบบ **HTML/SVG Archival Document Renderer** เฉพาะของโปรเจกต์ เพื่อให้ตัวอักษรภาษาไทยและอังกฤษคมชัด 100% และซูมตรวจสอบจุดพิรุธได้จริง

---

## 2. Audio Assets (ดนตรีประกอบ บรรยากาศ และเสียงเอฟเฟกต์)

ระบบเสียงทั้งหมดใน `src/services/audioEngine.ts` ใช้ **Procedural Web Audio API Synthesis Engine** ที่สังเคราะห์เสียงและดนตรีประกอบแบบเรียลไทม์ภายในเบราว์เซอร์ (Zero External Dependency, 100% Offline, Royalty-Free Original Composition):
- **Dynamic Music Layers**: Noir Piano Voicings, Tension Low Strings/Pad Drone, Psychological Interrogation Pulse, Focused Puzzle Plucks, Subtle Revelation Chime, Cinematic Case Resolution Score
- **Procedural Ambience**: Filtered Pink-Noise Rain on Windowpane + Mechanical Grandfather Clock Escapement Tick
- **Procedural Tactile Foley SFX**: Folder rustle, page flip, corkboard pushpin thud, red yarn tension snap, typewriter key strike, brass safe dial click, lock tumbler click, discovery reveal chime, contradiction chord impact

---

## 3. Typography & Icons

- **IBM Plex Sans Thai** — SIL Open Font License (OFL) 1.1 (self-hosted ผ่านแพ็กเกจ `@fontsource/ibm-plex-sans-thai` บันเดิลในเกมและฝังลงชุด PDF Dossiers ใช้งานออฟไลน์ได้ 100%)
- **Noto Sans Thai** — SIL Open Font License (OFL) 1.1 (fallback font)
- **Cormorant Garamond** — SIL Open Font License (OFL) 1.1 (self-hosted ผ่าน `@fontsource/cormorant-garamond`)
- **IBM Plex Mono** — SIL Open Font License (OFL) 1.1 (self-hosted ผ่าน `@fontsource/ibm-plex-mono`)
- **Lucide Icons** (`lucide-react`) — ISC License

---

## 4. Printable Archival PDFs (`public/dossiers/`)

ชุดไฟล์ PDF ใน `public/dossiers/` ทั้ง 19 ไฟล์ (`ASHFORD_ALMANAC.pdf` รวมเล่ม 1–20 + `DOS-01.pdf` ถึง `DOS-12.pdf` + `SEAL-01.pdf` ถึง `SEAL-12.pdf`) และ `manifest.json` เป็นผลงานต้นฉบับของโปรเจกต์ที่สร้างขึ้นอัตโนมัติจากแหล่งข้อมูลเดียวใน `src/data/archive/` ผ่านคอมโพเนนต์ React `DocumentPage`, Microsoft Edge Headless Print-to-PDF, และ `pypdf` (BSD-3-Clause License) สำหรับรวมเล่ม สร้างบุ๊กมาร์ก และเข้ารหัส AES-256 โดยฝังฟอนต์โอเพนซอร์ส SIL OFL 1.1 ลงในเอกสารทั้งหมด
