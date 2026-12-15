# ASHFORD ARCHIVE — CROSS-REFERENCE PUZZLES SPECIFICATION (12 CASES)

> [!CAUTION]
> **CONFIDENTIAL — DEVELOPER & NARRATIVE QA DOCUMENTATION**
> เอกสารฉบับนี้รวบรวมรายละเอียดครบทั้ง 10 ข้อของปริศนาไขว้หอจดหมายเหตุทั้ง 12 คดี (`src/data/archive/crossReference.ts` และ `src/data/archive/solvers.ts`) สำหรับการตรวจ QA

---

## สรุปภาพรวมทั้ง 12 ปริศนา

| คดี | Puzzle ID | ประเภท | เอกสารอ้างอิง | คำตอบ | หลักฐานที่ปลดล็อก |
|---|---|---|---|---|---|
| 01 | `xref-01-suture` | `reference-table` | `ALM-13`, `DOS-01` | `8833` | `EV-01-29` |
| 02 | `xref-02-fax` | `phone-lookup` | `ALM-04`, `DOS-02` | `042-6177` | `EV-02-22` |
| 03 | `xref-03-crossing` | `railway-schedule` | `ALM-08`, `DOS-03` | `2237` | `EV-03-23` |
| 04 | `xref-04-licence` | `identity-verification` | `ALM-16`, `DOS-04` | `HL-80-0217` | `EV-04-22` |
| 05 | `xref-05-vessel` | `historical-cross-reference` | `DOS-05`, `ALM-06` | `HP-7731` | `EV-05-23` |
| 06 | `xref-06-witness` | `timeline-reconstruction` | `DOS-06`, `ALM-09` | `503` | `EV-06-22` |
| 07 | `xref-07-door` | `building-plan` | `ALM-07`, `DOS-07` | `D4-07` | `EV-07-23` |
| 08 | `xref-08-shelfmark` | `archive-catalog-search` | `ALM-13`, `DOS-08` | `BFA-1-07` | `EV-08-23` |
| 09 | `xref-09-exit` | `geographic-matching` | `ALM-08`, `DOS-09` | `F7` | `EV-09-23` |
| 10 | `xref-10-forgery` | `document-comparison` | `DOS-10` | `F-3` | `EV-10-22` |
| 11 | `xref-11-sentinel` | `cipher` | `DOS-11`, `ALM-11` | `BOARDONE` | `EV-11-23` |
| 12 | `xref-12-override` | `multi-document-deduction` | `DOS-12` | `0179` | `EV-12-25` |

---

## รายละเอียดครบ 10 หัวข้อรายคดี

### Case 01 — `xref-01-suture` (`reference-table`)
1. **Player A (Field)**: ตรวจสอบใบเบิกเวชภัณฑ์ `EV-01-12` — ระบุ `Prolene 2-0 Blue Monofilament Suture (ยาว 90 ซม.)`
2. **Player B (Archive)**: เปิด `ALM-13` (ตารางไหมเย็บแผล) หาเลขแคตตาล็อก และตรวจผู้รับสินค้าใน `DOS-01`
3. **Communication**: A แจ้งสเปกทั้ง 4 อย่าง (ยี่ห้อ/ขนาด/สี/ความยาว) → B คัดแยกจากรุ่นใกล้เคียงและส่งรหัส 4 หลักกลับ
4. **Reference Docs**: `ALM-13`, `DOS-01`
5. **Reasoning Chain**: `8832` เป็น 3-0, `8523` ยาว 75 ซม. → มีเพียง `8833` ที่ตรงครบทุกเงื่อนไข และจัดส่งให้ AMRL แห่งเดียวในเมือง
6. **Valid Answer**: `8833` (Aliases: `CAT 8833`, `NO 8833`)
7. **Game Response**: ปลดล็อกใบกระจายสินค้า `EV-01-29` หักล้างข้ออ้าง ดร.เครน
8. **Evidence Unlocked**: `EV-01-29` (พร้อมปฏิกิริยาโต้แย้งของ `crane`)
9. **3-Step Hints**: (1) เช็กสเปก 4 อย่างใน `EV-01-12` + `ALM-13` → (2) ตัด `8523` (75 ซม.) และ `8832` (3-0) → (3) คำตอบคือ `8833` (AMRL)
10. **Common Mistakes**: `8523` (ยาว 75 ซม.), `8832` (ขนาด 3-0)

### Case 02 — `xref-02-fax` (`phone-lookup`)
1. **Player A (Field)**: ตรวจสอบ `EV-02-11` — แฟกซ์ส่งเวลา `20:52:33` จาก `ถนน Exchange` คืนวันอาทิตย์ที่ 13 พ.ย. 1994
2. **Player B (Archive)**: เปิด `ALM-04` (สมุดโทรศัพท์) และ `DOS-02` กรองร้านแฟกซ์บน Exchange Street ที่เปิดคืนวันอาทิตย์หลัง 20:00 น.
3. **Communication**: A แจ้งวัน-เวลา (อาทิตย์ 20:52) และถนน → B คัดร้านที่ปิดและแจ้งหมายเลขที่เปิดทำการ
4. **Reference Docs**: `ALM-04`, `DOS-02`
5. **Reasoning Chain**: `042-6150` ปิดวันอาทิตย์, `042-6109` ปิด 20:00 น., `042-6118` อยู่ซอย Exchange Row → เหลือ `042-6177` (Ledger & Quill)
6. **Valid Answer**: `042-6177` (Alias: `0426177`)
7. **Game Response**: ปลดล็อกสมุดลงทะเบียนแฟกซ์ร้าน Ledger & Quill
8. **Evidence Unlocked**: `EV-02-22` (พร้อมปฏิกิริยาโต้แย้งของ `cole`)
9. **3-Step Hints**: (1) เช็กวันอาทิตย์ 20:52 น. ใน `EV-02-11` → (2) เทียบเวลาทำการใน `ALM-04` → (3) `042-6177`
10. **Common Mistakes**: `042-6150` (ปิดวันอาทิตย์), `042-6109` (ปิด 20:00 น.), `042-6118` (คนละถนน)

### Case 03 — `xref-03-crossing` (`railway-schedule`)
1. **Player A (Field)**: อ่าน `EV-03-17` — รถเก๋งออก Redmire เวลา `22:52 น.` มุ่งหน้า `กลับเข้าเขตเมืองแอชฟอร์ด`
2. **Player B (Archive)**: เปิด `ALM-08` ดูเวลาขับกลางคืน Redmire → Halden Road LC (`8 นาที`) แล้วเช็กตารางไม้กั้นใน `DOS-03`
3. **Communication**: A บอกเวลาออก 22:52 น. → B บวก 8 นาทีเป็น 23:00 น. และเทียบช่วงไม้กั้น 22:57–23:05 น.
4. **Reference Docs**: `ALM-08`, `DOS-03`
5. **Reasoning Chain**: 22:52 + 8 นาที = 23:00 น. → ตรงกับรอบไม้กั้นปิด 22:57–23:05 น. ของขบวน `2237` (Halden Late Local)
6. **Valid Answer**: `2237` (Aliases: `ขบวน 2237`, `SERVICE 2237`)
7. **Game Response**: ปลดล็อกสมุดบันทึกคนเฝ้าทางข้าม Halden Road LC
8. **Evidence Unlocked**: `EV-03-23` (พร้อมปฏิกิริยาโต้แย้งของ `finch`)
9. **3-Step Hints**: (1) หาเวลาขับรถใน `ALM-08` → (2) 22:52 + 8 = 23:00 น. เช็ก `DOS-03` → (3) ขบวน `2237`
10. **Common Mistakes**: `2210` (ผ่าน 22:41 น.), `F417` (ผ่าน 23:20 น.)

### Case 04 — `xref-04-licence` (`identity-verification`)
1. **Player A (Field)**: ดูทะเบียนรถ `VHL-940` (`EV-04-13`) และวันเกิดผู้ตายจริง `14 มีนาคม 1950` (`EV-04-10`)
2. **Player B (Archive)**: ค้น `VHL-940` ใน `ALM-16` ได้ที่อยู่ `The Quay House, Harbour Road` แล้วเทียบทะเบียนใบขับขี่ใน `DOS-04`
3. **Communication**: A แจ้งทะเบียนรถ + วันเกิด → B แยก Victor Holloway สองคนด้วยที่อยู่และวันเกิด
4. **Reference Docs**: `ALM-16`, `DOS-04`
5. **Reasoning Chain**: `VHL-940` → The Quay House → ใน `DOS-04` ตรงกับ `HL-80-0217` (14/03/1950) ไม่ใช่คนเกิดปี 1938
6. **Valid Answer**: `HL-80-0217` (Alias: `HL800217`)
7. **Game Response**: ปลดล็อกแบบคำขอใบขับขี่ปี 1980 หลังเหตุไฟไหม้โกดัง 7 เพียง 3 เดือน
8. **Evidence Unlocked**: `EV-04-22` (พร้อมปฏิกิริยาโต้แย้งของ `holloway`)
9. **3-Step Hints**: (1) ค้น `VHL-940` ใน `ALM-16` → (2) นำที่อยู่ The Quay House + 14/03/1950 เทียบ `DOS-04` → (3) `HL-80-0217`
10. **Common Mistakes**: `HL-71-0098` (เกิด 1938), `HL-83-1172` (Vincent Holloway ทะเบียน VHL-904)

### Case 05 — `xref-05-vessel` (`historical-cross-reference`)
1. **Player A (Field)**: อ่าน `EV-05-08` — เรือ `MV Vespera` เข้า `Berth 7` เวลา `18:30 น.` วันที่ 12 พ.ย. 1979
2. **Player B (Archive)**: เปิด `DOS-05` (Shipping Intelligence) แยกเรือชื่อคล้ายกัน และตรวจเจ้าของ/ตัวแทนใน `ALM-06`
3. **Communication**: A บอกชื่อเรือ/วันที่/ท่าเทียบเรือ/เวลา → B คัดแยก Call Sign และแจ้งชื่อ S.G. Harbor Trust กลับ
4. **Reference Docs**: `DOS-05`, `ALM-06`
5. **Reasoning Chain**: `MV Vesper` (GVSP) เข้า Berth 2, `MV Vespera II` (HP-7790) เข้าวันที่ 14 พ.ย. → ลำที่ตรงคือ `HP-7731` (Vespera Shipping S.A. / S.G. Harbor Trust)
6. **Valid Answer**: `HP-7731` (Alias: `HP7731`)
7. **Game Response**: ปลดล็อกทะเบียนเรือ `EV-05-23` เปิดโปง S.G. Harbor Trust ของไซลาส เกรย์สัน
8. **Evidence Unlocked**: `EV-05-23` (พร้อมปฏิกิริยาโต้แย้งของ `grayson` และปลดล็อก `SEAL-05`)
9. **3-Step Hints**: (1) เปิดคอลัมน์ข่าวเรือใน `DOS-05` → (2) ตัด `GVSP` และ `HP-7790` → (3) `HP-7731`
10. **Common Mistakes**: `GVSP` (MV Vesper), `HP-7790` (MV Vespera II วันที่ 14 พ.ย.)

### Case 06 — `xref-06-witness` (`timeline-reconstruction`)
1. **Player A (Field)**: ตรวจสอบลิฟต์ `EV-06-06` (`22:14 น.` / `22:23 น.`) และรายงาน ICU `EV-06-15` (`22:15–22:22 น.` คืนวันอังคารที่ 29 พ.ย.)
2. **Player B (Archive)**: เปิด `DOS-06` (คำให้การแขกชั้น 5) และแปลงจุดอ้างอิงวิทยุด้วย `ALM-09` (Radio Ashford)
3. **Communication**: A แจ้งช่วงเวลา 22:15–22:22 น. คืนวันอังคาร → B แปลงเวลา Late Harbour Forecast (วันธรรมดา 22:18 น.)
4. **Reference Docs**: `DOS-06`, `ALM-09`
5. **Reasoning Chain**: ห้อง 501 (22:00 น. ก่อนเกิดเหตุ), ห้อง 506 (22:30 น. หลังเกิดเหตุ), ห้อง `503` ได้ยินช่วง Late Harbour Forecast = `22:18 น.` พอดีช่วงเกิดเหตุ
6. **Valid Answer**: `503` (Aliases: `ห้อง 503`, `ROOM 503`)
7. **Game Response**: ปลดล็อกคำให้การเพิ่มเติมของนายโอกาฟอร์ ห้อง 503
8. **Evidence Unlocked**: `EV-06-22` (พร้อมปฏิกิริยาโต้แย้งของ `redmond`)
9. **3-Step Hints**: (1) เช็กวันอังคาร 22:15–22:22 น. → (2) แปลงรายการวิทยุใน `ALM-09` → (3) ห้อง `503` (22:18 น.)
10. **Common Mistakes**: `501` (22:00 น.), `506` (22:30 น.)

### Case 07 — `xref-07-door` (`building-plan`)
1. **Player A (Field)**: อ่าน `EV-07-07` — ประตูซ่อน `หลังตู้เอกสารชั้น 4` รับน้ำหนักรถเข็น `~85 กก.`
2. **Player B (Archive)**: เปิดตารางประตูชั้น 4 ใน `ALM-07` และสัญญาซ่อมบำรุงใน `DOS-07`
3. **Communication**: A บอกตำแหน่งหลังตู้เอกสาร + น้ำหนัก ~85 กก. → B เปรียบเทียบพิกัดรับน้ำหนักแต่ละประตู
4. **Reference Docs**: `ALM-07`, `DOS-07`
5. **Reasoning Chain**: `D4-05` เป็นช่องส่งเอกสารรับได้ 25 กก., `D4-03` เป็นบันไดหนีไฟปลายทางเดิน → มีเพียง `D4-07` (Bullion Service Lift รับได้ 400 กก.)
6. **Valid Answer**: `D4-07` (Alias: `D407`)
7. **Game Response**: ปลดล็อกบันทึกปรับปรุง 1961 และใบตรวจบำรุงรักษาวันที่ 28 พ.ย. 1994
8. **Evidence Unlocked**: `EV-07-23` (พร้อมปฏิกิริยาโต้แย้งของ `vanderbilt`)
9. **3-Step Hints**: (1) เปิดตารางประตูชั้น 4 ใน `ALM-07` → (2) เทียบ `D4-05` (25 กก.) กับ `D4-07` (400 กก.) → (3) `D4-07`
10. **Common Mistakes**: `D4-05` (รับได้แค่ 25 กก.), `D4-03` (ไม่ใช่หลังตู้เอกสาร)

### Case 08 — `xref-08-shelfmark` (`archive-catalog-search`)
1. **Player A (Field)**: อ่านรายงาน UV `EV-08-19` — หมึกปลอมเป็น `Archival Carbon-Resin` สูตรปี `1992` (เกิดเหตุ 7 ธ.ค. 1994)
2. **Player B (Archive)**: แปลงชื่อหมึกเป็นรหัส `CR-92` ใน `ALM-13` แล้วค้นแค็ตตาล็อกตระกูลใน `DOS-08`
3. **Communication**: A แจ้งชนิดหมึกและปีสูตร 1992 → B หารหัส `CR-92` และรายการซ่อมเดือน ธ.ค. 1994
4. **Reference Docs**: `ALM-13`, `DOS-08`
5. **Reasoning Chain**: `CR-92` ใน `DOS-08` มี `BFA-2-11` (ปี 1993) และ `BFA-1-07` (ซ่อม 5 ธ.ค. 1994 โดย A. Vane) ส่วน `BFA-4-12` ใช้ `CR-88`
6. **Valid Answer**: `BFA-1-07` (Alias: `BFA107`)
7. **Game Response**: ปลดล็อกใบเบิกซ่อมเอกสาร `BFA-1-07` ลงนาม A. Vane
8. **Evidence Unlocked**: `EV-08-23` (พร้อมปฏิกิริยาโต้แย้งของ `vane`)
9. **3-Step Hints**: (1) หารหัส `CR-92` ใน `ALM-13` → (2) เทียบปีและรหัสหมึกใน `DOS-08` → (3) `BFA-1-07`
10. **Common Mistakes**: `BFA-2-11` (ซ่อมปี 1993), `BFA-4-12` (ใช้หมึก CR-88)

### Case 09 — `xref-09-exit` (`geographic-matching`)
1. **Player A (Field)**: อ่าน `EV-09-09` (`540 เมตร`) และ `EV-09-10` (`Exit Gate S-4` เวลา `20:30`)
2. **Player B (Archive)**: เปิด `ALM-08` (ตารางอุโมงค์หลบภัย 1943 + แผนที่กริด) เทียบกับคิวแท็กซี่ใน `DOS-09`
3. **Communication**: A แจ้งประตู `Exit Gate S-4` (540 ม.) → B หาพิกัดกริดและคิวแท็กซี่ที่ตั้งจุดเดียวกัน
4. **Reference Docs**: `ALM-08`, `DOS-09`
5. **Reasoning Chain**: `S-4` ระยะ 540 ม. จาก M-44 อยู่ที่พิกัดกริด `F7` ซึ่งตรงกับคิวแท็กซี่ 24 ชม. `R-12` ใน `DOS-09`
6. **Valid Answer**: `F7` (Aliases: `GRID F7`, `F-7`)
7. **Game Response**: ปลดล็อกบันทึกเครื่องนับประตู S-4 และพยานคิวแท็กซี่ R-12
8. **Evidence Unlocked**: `EV-09-23` (พร้อมปฏิกิริยาโต้แย้งของ `crow`)
9. **3-Step Hints**: (1) ดูตารางอุโมงค์ 1943 ใน `ALM-08` → (2) ยืนยันคู่กับคิว R-12 ใน `DOS-09` → (3) `F7`
10. **Common Mistakes**: `E5` (จุดเริ่มต้น M-44 โรงละคร), `G7` (ลานหน้าสถานีรถไฟ คิว R-15)

### Case 10 — `xref-10-forgery` (`document-comparison`)
1. **Player A (Field)**: ตรวจ `EV-10-03` (`หน้า 1 (มาตรา 1–3)` แท้, หน้า 2 `หมึก Iron-Gall สังเคราะห์`+เร่งอายุ) และ `EV-10-18` (ตรา `ถูกหล่อแก้เป็นตรา 6 แฉก`)
2. **Player B (Archive)**: เปิดตาราง Forgery Classification Matrix ใน `DOS-10` คัดเลือกประเภท `F-1` ถึง `F-4`
3. **Communication**: A สรุปลักษณะทั้ง 4 ข้อ → B ตัด `F-2` (ตราไม่ถูกแตะ) และ `F-4` (ปลอมทุกหน้า) ทิ้ง
4. **Reference Docs**: `DOS-10`
5. **Reasoning Chain**: แผ่นอื่นแท้ + เปลี่ยนหน้าใหม่ + เร่งอายุ + ตราประทับหล่อใหม่ = รหัส `F-3` (Substituted Leaf)
6. **Valid Answer**: `F-3` (Aliases: `F3`, `SUBSTITUTED LEAF`)
7. **Game Response**: ปลดล็อกใบรับรองการพิสูจน์เอกสาร `F-3` ของสภาเทศบาล
8. **Evidence Unlocked**: `EV-10-22` (พร้อมปฏิกิริยาโต้แย้งของ `cordwell`)
9. **3-Step Hints**: (1) เปิดตาราง F-1..F-4 ใน `DOS-10` → (2) ตัด F-2 และ F-4 ออก → (3) `F-3`
10. **Common Mistakes**: `F-2` (ขูดแก้บางบรรทัดโดยไม่แตะตรา), `F-4` (ปลอมทุกหน้า)

### Case 11 — `xref-11-sentinel` (`cipher`)
1. **Player A (Field)**: อ่าน `EV-11-11` — ข้อความเข้ารหัส `XORUHBJE` ใต้ป้าย `OP: SENTINEL`
2. **Player B (Archive)**: เปิด `DOS-11` (ทะเบียนคำกุญแจที่ดักฟังได้) หาคำกุญแจของ `SENTINEL` (`WARDEN`) แล้วใช้ตาราง Vigenère (`ALM-11`) ถอดรหัส
3. **Communication**: A สะกด `XORUHBJE` + ป้าย `SENTINEL` → B หาคำกุญแจ `WARDEN` แล้วถอด Vigenère ส่งคำตอบกลับ
4. **Reference Docs**: `DOS-11`, `ALM-11`
5. **Reasoning Chain**: Vigenère decode(`XORUHBJE`, `WARDENWA`): `X-W=B`, `O-A=O`, `R-R=A`, `U-D=R`, `H-E=D`, `B-N=O`, `J-W=N`, `E-A=E` → `BOARDONE`
6. **Valid Answer**: `BOARDONE` (Aliases: `BOARD ONE`, `BOARD-01`, `BOARD01`)
7. **Game Response**: ปลดล็อกเทเล็กซ์ถอดรหัสสมบูรณ์ เชื่อม SENTINEL → BOARD-01
8. **Evidence Unlocked**: `EV-11-23` (พร้อมปฏิกิริยาโต้แย้งของ `wells`)
9. **3-Step Hints**: (1) หาคำกุญแจสาย SENTINEL ใน `DOS-11` (`WARDEN`) → (2) ใช้ Tabula Recta เล่ม 11 ถอดทีละตัว → (3) `BOARDONE`
10. **Common Mistakes**: `ULOREYGB` (ใช้ Caesar -3 แทน Vigenère), `WARDEN` (ป้อนคำกุญแจแทนข้อความที่ถอดได้)

### Case 12 — `xref-12-override` (`multi-document-deduction`)
1. **Player A (Field)**: อ่านบันทึกคีย์การ์ด `EV-12-09` — บัตร `BOARD-01` รูดเข้า `21:36:00` และดึงคันโยก `21:38:00`
2. **Player B (Archive)**: เปิด `DOS-12` ตรวจตาราง Board of Trustees (`BOARD-01` = ที่นั่ง `01`, ปีแต่งตั้ง `1979`) และสูตร `Security Protocol §7`
3. **Communication**: A ยืนยันรหัสบัตร `BOARD-01` → B ประกอบรหัสยืนยัน 4 หลักตามสูตร `[ที่นั่ง 2 หลัก] + [ปีแต่งตั้ง 2 หลักท้าย]`
4. **Reference Docs**: `DOS-12`
5. **Reasoning Chain**: `BOARD-01` = Lord A. Ashworth • ที่นั่ง `01` • แต่งตั้งปี `1979` → `01` + `79` = `0179`
6. **Valid Answer**: `0179` (Alias: `01-79`)
7. **Game Response**: ปลดล็อกสมุด Audit Trail ยืนยันว่าผู้ล็อกดาวน์กดรหัสส่วนตัว `0179` ผ่านในครั้งเดียว
8. **Evidence Unlocked**: `EV-12-25` (พร้อมปฏิกิริยาโต้แย้งของ `ashworth`)
9. **3-Step Hints**: (1) ดูทะเบียนคณะกรรมการใน `DOS-12` → (2) ใช้สูตรที่นั่ง 2 หลัก + 2 หลักท้ายของปีแต่งตั้ง → (3) `0179`
10. **Common Mistakes**: `1979` (ใช้ปี 4 หลักเต็ม), `0194` (ใช้ปีปัจจุบัน 1994 แทนปีแต่งตั้ง 1979)
