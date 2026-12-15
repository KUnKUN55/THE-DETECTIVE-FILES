/**
 * ASHFORD ARCHIVE — structured records (the single source of truth).
 *
 * Almanac volumes and case dossiers render these tables; the cross-reference
 * solvers (`solvers.ts`) compute every puzzle answer from these same rows, and
 * `archiveConsistency.test.ts` checks them against the case evidence.
 * Never type a puzzle-relevant value twice: change it here and everything follows.
 */
import type { MapFeature } from '../../types/archive';

// ─── Laboratory Reference (Vol. 13) — Case 01 ────────────────────────────────
export interface SutureRow {
  catalogueNo: string;
  brand: string;
  material: string;
  usp: string;
  colour: string;
  lengthCm: number;
  needle: string;
}
export const SUTURE_CATALOGUE: SutureRow[] = [
  { catalogueNo: '8832', brand: 'Prolene', material: 'Polypropylene monofilament', usp: '3-0', colour: 'Blue', lengthCm: 90, needle: 'ไม่มีเข็ม (Ligature reel)' },
  { catalogueNo: '8833', brand: 'Prolene', material: 'Polypropylene monofilament', usp: '2-0', colour: 'Blue', lengthCm: 90, needle: 'ไม่มีเข็ม (Ligature reel)' },
  { catalogueNo: '8523', brand: 'Prolene', material: 'Polypropylene monofilament', usp: '2-0', colour: 'Blue', lengthCm: 75, needle: 'เข็มโค้ง 26 มม.' },
  { catalogueNo: '8525', brand: 'Prolene', material: 'Polypropylene monofilament', usp: '2-0', colour: 'Clear', lengthCm: 75, needle: 'เข็มโค้ง 26 มม.' },
  { catalogueNo: '1667', brand: 'Ethilon', material: 'Nylon monofilament', usp: '2-0', colour: 'Black', lengthCm: 90, needle: 'ไม่มีเข็ม (Ligature reel)' },
  { catalogueNo: 'W533', brand: 'Mersilk', material: 'Braided silk', usp: '2-0', colour: 'Black', lengthCm: 75, needle: 'เข็มตรง 60 มม.' },
  { catalogueNo: '4241', brand: 'Vicryl', material: 'Polyglactin braided (ละลายได้)', usp: '2-0', colour: 'Violet', lengthCm: 90, needle: 'ไม่มีเข็ม (Ligature reel)' },
];

/** Dossier 01 — Ashford Surgical Supply distribution, Q4 1994. */
export const SUTURE_DISTRIBUTION: { catalogueNo: string; consignee: string; date: string; qty: string }[] = [
  { catalogueNo: '8523', consignee: 'Ashford Central Hospital — Theatre Stores', date: '19 ก.ย. 1994', qty: '24 ซอง' },
  { catalogueNo: '8832', consignee: 'Ashford Central Hospital — Theatre Stores', date: '19 ก.ย. 1994', qty: '12 ซอง' },
  { catalogueNo: '1667', consignee: 'St. Mary’s Parish Infirmary', date: '04 ต.ค. 1994', qty: '6 ซอง' },
  { catalogueNo: '8833', consignee: 'Ashford Medical Research Laboratory (AMRL)', date: '02 พ.ย. 1994', qty: '6 ซอง' },
  { catalogueNo: '8525', consignee: 'Northside Specialist Clinic', date: '07 พ.ย. 1994', qty: '12 ซอง' },
];

// ─── Telephone Directory (Vol. 4) — Case 02 & general ────────────────────────
export interface PhoneRow {
  number: string;
  subscriber: string;
  address: string;
  note?: string;
}
export const PHONE_DIRECTORY: PhoneRow[] = [
  { number: '042-1100', subscriber: 'Ashford City Hall — Switchboard', address: '1 Civic Square', note: 'ต่อสายภายใน: #300–#399 หอจดหมายเหตุ (Annex)' },
  { number: '042-1999', subscriber: 'Ashford Police Department — Front Desk', address: '9 Kingsway', note: 'เหตุด่วนโทร 999' },
  { number: '042-2210', subscriber: 'Ashford Central Station — Enquiries', address: 'Station Approach', note: 'ตารางเดินรถ 06:00–23:00' },
  { number: '042-2864', subscriber: 'Brass Anchor Pub, The', address: '14 Dockside, Old Harbor' },
  { number: '042-3318', subscriber: 'Cole, Miss M.', address: '22 Laurel Terrace, Westbridge' },
  { number: '042-3407', subscriber: 'Ashford Medical Research Laboratory', address: '3 Foundry Hill', note: 'คลังเวชภัณฑ์ ต่อ 12' },
  { number: '042-3990', subscriber: 'Ashford Central Hospital', address: 'Infirmary Road', note: 'ห้องชันสูตร ต่อ 71' },
  { number: '042-4455', subscriber: 'Ashford Chronicle, The — Newsroom', address: '40 Printer’s Lane', note: 'แฟกซ์กองบรรณาธิการ 042-4456' },
  { number: '042-4456', subscriber: 'Ashford Chronicle, The — Newsroom Fax', address: '40 Printer’s Lane' },
  { number: '042-5120', subscriber: 'Riverside Hotel', address: '2 Embankment Walk', note: 'ตู้สาขา PBX • เคาน์เตอร์ผู้จัดการกะดึก Ext. 101' },
  { number: '042-5302', subscriber: 'Vanderbilt-Ashford Private Bank', address: '7 Vault Street', note: 'บริการลูกค้าเฉพาะนัดหมาย' },
  { number: '042-6109', subscriber: 'Exchange Club, The — Members’ Fax', address: '2 Exchange Street', note: 'เฉพาะสมาชิก • ปิดรับเอกสาร 20:00 น.' },
  { number: '042-6118', subscriber: 'Exchange Row Stationers', address: '4 Exchange Row (ซอยหลังตลาดหลักทรัพย์)', note: 'ถ่ายเอกสาร/แฟกซ์ เปิด 24 ชั่วโมง' },
  { number: '042-6150', subscriber: 'Ashford Telecom — Public Fax Bureau', address: '12 Exchange Street', note: 'ศูนย์โทรสารสาธารณะ จันทร์–เสาร์ 08:00–19:00 • ปิดวันอาทิตย์' },
  { number: '042-6177', subscriber: 'Ledger & Quill Copy Centre', address: '31 Exchange Street', note: 'ร้านถ่ายเอกสารและโทรสาร เปิดทุกวัน 07:00–23:00 (รวมวันอาทิตย์)' },
  { number: '042-6630', subscriber: 'Harrow & Pell, Solicitors', address: '18 Exchange Street', note: 'ทนายนอมินีบริษัทเดินเรือ' },
  { number: '042-7012', subscriber: 'Ashford University — Chemistry', address: 'College Green', note: 'ห้องแล็บเคมีวิเคราะห์ ต่อ 44' },
  { number: '042-7700', subscriber: 'Royal Theatre — Board Box Office (VIP)', address: '1 Theatre Lane', note: 'สายตรงคณะกรรมการ' },
  { number: '042-7721', subscriber: 'Penrose, Mrs. A.', address: '6 Orchard Close, Westbridge' },
  { number: '042-8100', subscriber: 'Ashford Museum', address: 'Founders’ Square', note: 'ฝ่ายรักษาความปลอดภัย ต่อ 9' },
  { number: '042-8819', subscriber: 'Vance, Miss C.', address: 'Flat 3, 11 Harbour View', note: 'ไม่ประสงค์รับโทรศัพท์ขายสินค้า' },
  { number: '042-9010', subscriber: 'Northern Rail — Telegraph & Night Dispatch', address: 'Old Railway Station, Platform 1', note: 'รับโทรเลขส่งต่อพนักงานตามหมายเลขประจำตัว' },
  { number: '042-9188', subscriber: 'Ashford Black Cab Co. — Dispatch', address: 'Station Approach', note: '24 ชั่วโมง' },
  { number: '042-9365', subscriber: 'St. Mary’s Parish Office', address: 'Church Row' },
  { number: '042-9477', subscriber: 'Holloway Shipping Ltd', address: 'The Quay House, Harbour Road' },
  { number: '042-9502', subscriber: 'East Works Chemical Supply', address: 'Unit 9, Eastern Industrial Estate', note: 'ขายเฉพาะผู้ถือใบอนุญาต' },
];

// ─── Railway (Vol. 3 + Dossier 03) — Case 03 ─────────────────────────────────
export interface TimetableRow {
  service: string;
  name: string;
  direction: 'down' | 'up';
  calls: { place: string; km: string; time: string; mode: 'dep' | 'pass' | 'arr' }[];
}
export const NORTHERN_LINE_TIMETABLE: TimetableRow[] = [
  {
    service: '2154',
    name: 'Millbrook Stopping Service',
    direction: 'down',
    calls: [
      { place: 'Ashford Central', km: '00', time: '21:54', mode: 'dep' },
      { place: 'Millbrook', km: '12', time: '22:10', mode: 'arr' },
    ],
  },
  {
    service: '2210',
    name: 'Northern Night Express',
    direction: 'down',
    calls: [
      { place: 'Ashford Central', km: '00', time: '22:10', mode: 'dep' },
      { place: 'Millbrook', km: '12', time: '22:22', mode: 'pass' },
      { place: 'Halden Road LC', km: '31', time: '22:41', mode: 'pass' },
      { place: 'Redmire Siding', km: '38', time: '22:48', mode: 'pass' },
      { place: 'Ravenbridge Junction', km: '—', time: '23:30', mode: 'arr' },
    ],
  },
  {
    service: '2237',
    name: 'Halden Late Local',
    direction: 'up',
    calls: [
      { place: 'Halden Halt (ข้าง Halden Road LC)', km: '31', time: '23:01', mode: 'dep' },
      { place: 'Millbrook', km: '12', time: '23:22', mode: 'pass' },
      { place: 'Ashford Central', km: '00', time: '23:36', mode: 'arr' },
    ],
  },
  {
    service: 'F417',
    name: 'Ravenbridge Goods',
    direction: 'down',
    calls: [
      { place: 'Ashford Goods Yard', km: '01', time: '22:50', mode: 'dep' },
      { place: 'Halden Road LC', km: '31', time: '23:23', mode: 'pass' },
      { place: 'Redmire Siding', km: '38', time: '23:31', mode: 'pass' },
    ],
  },
];

/** Dossier 03 — published gate-closure windows, Halden Road level crossing (KM 31). */
export const HALDEN_LC_CLOSURES: { window: string; service: string; reason: string }[] = [
  { window: '22:38–22:44', service: '2210', reason: 'Night Express ผ่านโดยไม่หยุด (22:41)' },
  { window: '22:57–23:05', service: '2237', reason: 'Late Local ออกจาก Halden Halt (23:01) — ปิดไม้กั้นก่อนออก 4 นาที' },
  { window: '23:20–23:26', service: 'F417', reason: 'ขบวนสินค้าผ่านโดยไม่หยุด (23:23)' },
];

// ─── City Atlas (Vol. 8) ─────────────────────────────────────────────────────
export const ROAD_LINKS: { from: string; to: string; distance: string; nightTime: string; note: string }[] = [
  { from: 'Redmire Siding Lane (KM 38)', to: 'Halden Road LC (KM 31)', distance: '7 กม.', nightTime: '8 นาที', note: 'ถนนเส้นเดียวจากรางแยก Redmire กลับเข้าเมือง ต้องข้ามทางรถไฟที่ Halden Road LC' },
  { from: 'Halden Road LC (KM 31)', to: 'Ashford (ย่าน Westbridge)', distance: '29 กม.', nightTime: '30 นาที', note: 'ถนน A-road ตลอดสาย' },
  { from: 'Old Harbor (Dockside)', to: 'Blackwood Mansion', distance: '18.2 กม.', nightTime: '25–30 นาที (ฝนตกหนัก)', note: 'ตรงกับบันทึกการเดินทางคดีที่ 01' },
  { from: 'Westbridge Toll Gate', to: 'Blackwood Mansion', distance: '9 กม.', nightTime: '12 นาที', note: 'ผ่านสะพาน Westbridge' },
];

export const ATLAS_FEATURES: MapFeature[] = [
  { grid: 'B2', label: 'Blackwood Mansion', kind: 'landmark' },
  { grid: 'C2', label: 'Northside Residential', kind: 'district' },
  { grid: 'D4', label: 'City Hall & Archive Annex', kind: 'landmark' },
  { grid: 'D5', label: 'Ashford Museum', kind: 'landmark' },
  { grid: 'E5', label: 'Royal Theatre (Hatch M-44)', kind: 'landmark' },
  { grid: 'E6', label: 'Vault Street Banks', kind: 'district' },
  { grid: 'F6', label: 'Exchange Street', kind: 'district' },
  { grid: 'F7', label: 'Shelter Exit S-4', kind: 'exit' },
  { grid: 'G7', label: 'Old Railway Station', kind: 'station' },
  { grid: 'C6', label: 'Shelter Exit S-2', kind: 'exit' },
  { grid: 'E3', label: 'Shelter Exit S-1', kind: 'exit' },
  { grid: 'H5', label: 'Shelter Exit S-6', kind: 'exit' },
  { grid: 'G9', label: 'Old Harbor / Warehouse 7', kind: 'water' },
  { grid: 'H8', label: 'Riverside Hotel', kind: 'landmark' },
  { grid: 'C8', label: 'Ashford Cemetery', kind: 'landmark' },
  { grid: 'B5', label: 'Ashford University', kind: 'landmark' },
  { grid: 'J6', label: 'Eastern Industrial Estate', kind: 'district' },
  { grid: 'D8', label: 'St. Mary’s Church', kind: 'landmark' },
];

/** Vol. 8 — 1943 civil-defence shelter tunnels measured from Hatch M-44. */
export const SHELTER_TUNNELS: { exit: string; grid: string; surface: string; fromM44: string; status1994: string }[] = [
  { exit: 'S-1', grid: 'E3', surface: 'ลานโบสถ์เก่า Kingsway', fromM44: '910 ม.', status1994: 'ก่อปิดถาวร 1971' },
  { exit: 'S-2', grid: 'C6', surface: 'สวน Founders’ Green', fromM44: '760 ม.', status1994: 'ปิด — น้ำท่วมขัง' },
  { exit: 'S-3', grid: 'E5', surface: 'ลานบริการหลังโรงละคร (Theatre Lane)', fromM44: '120 ม.', status1994: 'ปิด — ประตูเชื่อมตาย' },
  { exit: 'S-4', grid: 'F7', surface: 'ทางเชื่อมสถานีใต้ดิน Midtown / สถานีรถไฟเก่า', fromM44: '540 ม.', status1994: 'ใช้งานได้ (ประตูบำรุงรักษา)' },
  { exit: 'S-6', grid: 'H5', surface: 'ลานตลาดผ้า Draper’s Yard', fromM44: '1,320 ม.', status1994: 'ก่อปิด 1958' },
];

/** Dossier 09 — licensed night taxi ranks. */
export const TAXI_RANKS: { rank: string; grid: string; place: string; hours: string }[] = [
  { rank: 'R-03', grid: 'D4', place: 'Civic Square', hours: '07:00–24:00' },
  { rank: 'R-07', grid: 'E5', place: 'Theatre Lane (หน้าโรงละคร)', hours: '18:00–02:00' },
  { rank: 'R-12', grid: 'F7', place: 'Midtown Link Gate (ทางเชื่อมสถานีใต้ดิน)', hours: '24 ชั่วโมง' },
  { rank: 'R-15', grid: 'G7', place: 'Old Railway Station Forecourt', hours: '24 ชั่วโมง' },
  { rank: 'R-21', grid: 'C2', place: 'Northside Oak Avenue', hours: '06:00–23:00' },
];

// ─── Transportation Records (Vol. 16) — Case 04 & general ────────────────────
export const VEHICLE_REGISTER: { plate: string; vehicle: string; keeper: string; address: string; since: string }[] = [
  { plate: 'ASF-441J', vehicle: 'BMW 325i (สีกรมท่า)', keeper: 'Julian Blackwood', address: 'Blackwood Mansion, Northside', since: '1991' },
  { plate: 'APD-002', vehicle: 'Rover 827 (รถราชการ)', keeper: 'Ashford Police Department — Office of the Deputy Commissioner', address: '9 Kingsway', since: '1993' },
  { plate: 'ASH-09', vehicle: 'Rolls-Royce Silver Spirit (ดำ)', keeper: 'Sebastian Crow (Transport Commissioner)', address: 'Oak Avenue, Northside', since: '1990' },
  { plate: 'VDB-001', vehicle: 'Mercedes-Benz 560 SEL (ดำ)', keeper: 'Vanderbilt-Ashford Private Bank', address: '7 Vault Street', since: '1988' },
  { plate: 'VAPB-ARM-2', vehicle: 'Ford Cargo Armoured Van (เทา)', keeper: 'Vanderbilt-Ashford Private Bank', address: '7 Vault Street', since: '1986' },
  { plate: 'VHL-904', vehicle: 'Ford Sierra (ขาว)', keeper: 'Vincent Holloway', address: '58 Tanner’s Row, Westbridge', since: '1990' },
  { plate: 'VHL-940', vehicle: 'Mercedes-Benz 300E (ดำ)', keeper: 'Victor Holloway', address: 'The Quay House, Harbour Road', since: '1992' },
  { plate: 'VLH-940', vehicle: 'Austin Maestro (แดง)', keeper: 'Valerie L. Hart', address: '3 Mill Lane, Millbrook', since: '1987' },
  { plate: 'CAB-418', vehicle: 'Austin FX4 Black Cab (รถคิวหมายเลข #418)', keeper: 'Ashford Black Cab Co. (คนขับประจำ: R. Kettering)', address: 'Station Approach', since: '1984' },
];

/** Dossier 04 — Ashford driving-licence register (extract, letter H). */
export const LICENCE_REGISTER: { licence: string; name: string; dob: string; address: string; issued: string; basis: string }[] = [
  { licence: 'HL-71-0098', name: 'Victor Holloway', dob: '21/09/1938', address: '9 Gull Street, Old Harbor', issued: '02/03/1971', basis: 'ใบเกิดแอชฟอร์ด ASH-BTH-38-0921 • หมดอายุ: ผู้ถือเสียชีวิต 1990' },
  { licence: 'HL-80-0217', name: 'Victor Holloway', dob: '14/03/1950', address: 'The Quay House, Harbour Road', issued: '11/02/1980', basis: 'สำเนาใบเกิดเมืองบริสตอล BRS-BTH-50-0314 (ยื่นโดยผู้ขอด้วยตนเอง)' },
  { licence: 'HL-83-1172', name: 'Vincent Holloway', dob: '02/07/1961', address: '58 Tanner’s Row, Westbridge', issued: '19/08/1983', basis: 'ใบเกิดแอชฟอร์ด ASH-BTH-61-0702' },
  { licence: 'HL-88-0450', name: 'Valerie L. Hart', dob: '30/01/1966', address: '3 Mill Lane, Millbrook', issued: '05/05/1988', basis: 'ใบเกิดแอชฟอร์ด ASH-BTH-66-0130' },
];

// ─── Historical Newspaper Supplement (Dossier 05) — Case 05 ──────────────────
export const SHIPPING_INTELLIGENCE: { date: string; vessel: string; flag: string; callSign: string; berth: string; movement: string; agent: string }[] = [
  { date: '12 พ.ย. 1979', vessel: 'SS Northwind', flag: 'UK', callSign: 'GBNW', berth: 'Berth 3', movement: 'เข้า 14:10 • ฝ้ายดิบ', agent: 'Ashford Cotton Exchange' },
  { date: '12 พ.ย. 1979', vessel: 'MV Vesper', flag: 'UK (Cardiff)', callSign: 'GVSP', berth: 'Berth 2', movement: 'เข้า 09:40 • ถ่านหิน', agent: 'Cardiff Coal Lines' },
  { date: '12 พ.ย. 1979', vessel: 'MV Vespera', flag: 'Panama', callSign: 'HP-7731', berth: 'Berth 7', movement: 'เข้า 18:30 • สินค้าทั่วไป (ตู้ #42) • ออก 20:50', agent: 'S.G. Harbor Trust' },
  { date: '14 พ.ย. 1979', vessel: 'MV Vespera II', flag: 'Panama', callSign: 'HP-7790', berth: 'Berth 5', movement: 'เข้า 07:15 • ไม้แปรรูป', agent: 'Harrow & Pell (นอมินี)' },
  { date: '16 พ.ย. 1979', vessel: 'MV Vespera', flag: 'Panama', callSign: 'HP-7731', berth: '—', movement: 'รายงานผ่านช่องแคบ Dover มุ่งหน้า Antwerp', agent: '—' },
];

/** Vol. 6 — foreign vessel registrations recorded by the Port of Ashford. */
export const VESSEL_REGISTRATIONS: { callSign: string; vessel: string; owner: string; localAgent: string }[] = [
  { callSign: 'GVSP', vessel: 'MV Vesper', owner: 'Cardiff Coal Lines Ltd', localAgent: 'Cardiff Coal Lines Ltd' },
  { callSign: 'HP-7731', vessel: 'MV Vespera', owner: 'Vespera Shipping S.A. (Panama City)', localAgent: 'S.G. Harbor Trust' },
  { callSign: 'HP-7790', vessel: 'MV Vespera II', owner: 'Vespera Shipping S.A. (Panama City)', localAgent: 'Harrow & Pell, Solicitors' },
];

// ─── Weather Records (Vol. 9) ────────────────────────────────────────────────
export const WEATHER_LOG: { date: string; summary: string; precipitation: string; temp: string; note: string }[] = [
  { date: 'จันทร์ 12 พ.ย. 1979', summary: 'ครึ้ม ลมสงบ', precipitation: 'ไม่มี', temp: '9°C', note: 'หมอกเป็นหย่อมเหนืออ่าวตั้งแต่ 22:30 น. ทัศนวิสัย 300–600 ม.' },
  { date: 'พฤหัสบดี 10 พ.ย. 1994', summary: 'พายุฝนฟ้าคะนอง ลมตะวันตกเฉียงใต้ 40 กม./ชม.', precipitation: 'ฝนตกหนัก 20:30–00:15 น. (สูงสุด 28 มม./ชม.)', temp: '11°C', note: 'ฟ้าผ่าสถานีไฟฟ้าย่อย Northside — ไฟดับ 21:50:12–21:50:52 น.' },
  { date: 'อาทิตย์ 13 พ.ย. 1994', summary: 'ฟ้าโปร่ง อากาศแห้งและหนาว', precipitation: 'ไม่มี', temp: '4°C (กลางคืน)', note: 'อาคารราชการเปิดเครื่องทำความร้อนช่วงเย็น' },
  { date: 'พฤหัสบดี 17 พ.ย. 1994', summary: 'ฟ้าโปร่ง หนาวจัด', precipitation: 'ไม่มี', temp: '3°C', note: 'น้ำค้างจัดหลัง 22:00 น. ตามแนวรางสายเหนือ' },
  { date: 'จันทร์ 21 พ.ย. 1994', summary: 'ฝนปรอยช่วงบ่าย', precipitation: 'ฝนปรอย 16:00–19:00 น.', temp: '7°C', note: 'พื้นดินเปียก • หมอกเช้าวันที่ 22' },
  { date: 'อังคาร 29 พ.ย. 1994', summary: 'ฝนโปรยช่วงหัวค่ำ', precipitation: '19:00–21:00 น.', temp: '6°C', note: 'ถนนและตรอกริมน้ำเปียกตลอดคืน' },
  { date: 'เสาร์ 3 ธ.ค. 1994', summary: 'ครึ้ม แห้ง', precipitation: 'ไม่มี', temp: '5°C', note: '—' },
  { date: 'พุธ 7 ธ.ค. 1994', summary: 'ฝนตกช่วงบ่าย ดินอุ้มน้ำ', precipitation: '14:00–18:30 น.', temp: '5°C', note: 'พื้นสุสานและแปลงดอกไม้แฉะทั้งคืน' },
  { date: 'อาทิตย์ 11 ธ.ค. 1994', summary: 'ฝนปานกลาง มีหมอกบาง', precipitation: '19:30–21:40 น.', temp: '4°C', note: 'ทัศนวิสัยย่าน Northside ลดลงเหลือ 800 ม.' },
  { date: 'พฤหัสบดี 15 ธ.ค. 1994', summary: 'หนาว แห้ง', precipitation: 'ไม่มี', temp: '2°C', note: '—' },
  { date: 'จันทร์ 19 ธ.ค. 1994', summary: 'ฝนเป็นระยะช่วงดึก', precipitation: '23:00–03:00 น. (ต่อเนื่องถึงเช้ามืด 20 ธ.ค.)', temp: '3°C', note: 'หมอกควันโรงหลอมฝั่งตะวันออก' },
  { date: 'เสาร์ 24 ธ.ค. 1994', summary: 'หิมะแรกของฤดูหนาว', precipitation: 'หิมะตั้งแต่ 20:40 น.', temp: '-1°C', note: 'สะสม 3 ซม. ภายในเที่ยงคืน' },
];

/** Vol. 9 — Radio Ashford weather broadcasts (weekdays). */
export const FORECAST_SCHEDULE: { programme: string; time: string; note: string }[] = [
  { programme: 'Morning Harbour Forecast', time: '06:05', note: 'จันทร์–ศุกร์' },
  { programme: 'Midday Weather', time: '12:05', note: 'ทุกวัน' },
  { programme: 'Evening Harbour Forecast', time: '18:05', note: 'ทุกวัน' },
  { programme: 'Late Harbour Forecast', time: '22:18', note: 'จันทร์–ศุกร์ • ต่อท้ายข่าวค่ำ 22:00 น.' },
  { programme: 'Late Harbour Forecast (เสาร์–อาทิตย์)', time: '22:40', note: 'เสาร์–อาทิตย์' },
];

// ─── Witness Archive (Dossier 06) — Case 06 ──────────────────────────────────
export const RIVERSIDE_WITNESSES: { room: string; guest: string; heard: string; anchor: string }[] = [
  { room: '501', guest: 'Mrs. E. Penhallow', heard: 'เสียงโทรทัศน์จากห้องข้าง ๆ เปิดดังจนต้องเคาะผนัง', anchor: 'ตอนเปิดวิทยุฟังข่าวค่ำ 22:00 น. ของ Radio Ashford พอดี' },
  { room: '503', guest: 'Mr. T. Okafor', heard: 'เสียงกระแทกหนัก ๆ ผนังสั่น แล้วตามด้วยเสียงร้องสั้น ๆ', anchor: 'ตอนผู้ประกาศเริ่มอ่าน Late Harbour Forecast' },
  { room: '506', guest: 'Miss J. Ferrand', heard: 'เสียงพนักงานโรงแรมวิ่งผ่านหน้าห้องไปทางห้องสวีท', anchor: 'หลังระฆังหอนาฬิกาตีบอกครึ่งชั่วโมง' },
  { room: '508', guest: 'Mr. & Mrs. Dunmore', heard: 'ไม่ได้ยินอะไรผิดปกติ — หลับตั้งแต่สามทุ่ม', anchor: '—' },
];

// ─── Building Archive (Vol. 7) — Case 07 ─────────────────────────────────────
export const BANK_FLOOR4_DOORS: { door: string; location: string; leadsTo: string; spec: string }[] = [
  { door: 'D4-01', location: 'โถงลิฟต์โดยสาร', leadsTo: 'ลิฟต์โดยสาร → ล็อบบี้หลัก (ผ่านเครื่องสแกน)', spec: 'กว้าง 1.0 ม.' },
  { door: 'D4-03', location: 'ปลายทางเดินฝั่งตะวันตก', leadsTo: 'บันไดหนีไฟ → ประตูล็อบบี้ (สัญญาณเตือนเมื่อเปิด)', spec: 'กว้าง 0.9 ม. • ประตูกันไฟ' },
  { door: 'D4-05', location: 'ช่องผนังหลังตู้เอกสาร Records Bay ข้างห้อง 4B', leadsTo: 'ลิฟต์ส่งเอกสาร (Dumbwaiter) → ห้องธุรการชั้น 1', spec: 'ช่อง 45 × 45 ซม. • รับน้ำหนักสูงสุด 25 กก.' },
  { door: 'D4-07', location: 'ประตูเหล็กหลังตู้เอกสาร Records Bay ข้างห้อง 4B (ถูกบังด้วยตู้ตั้งแต่ปรับปรุงปี 1961)', leadsTo: 'Bullion Service Lift → โรงรถหุ้มเกราะชั้นใต้ดิน', spec: 'กว้าง 1.2 ม. • รับน้ำหนัก 400 กก. • เปิดด้วยบัตรผู้อำนวยการเท่านั้น' },
  { door: 'D4-09', location: 'ห้องนิรภัย Vault #07', leadsTo: 'ห้องนิรภัย (ทางตัน)', spec: 'ประตูเหล็กกล้า 6 หลัก' },
];

// ─── Blackwood Family Archive (Dossier 08) — Case 08 ─────────────────────────
export const BFA_CATALOGUE: { shelfmark: string; title: string; date: string; conservation: string }[] = [
  { shelfmark: 'BFA-1-03', title: 'สมุดบัญชีที่ดินตระกูล (Estate Ledger)', date: '1891–1910', conservation: 'CI-79 (Iron-gall รีทัช) — 14 มี.ค. 1988 — ผู้ซ่อม: A. Vane' },
  { shelfmark: 'BFA-1-07', title: 'กฎบัตรผู้ก่อตั้ง 1924 — ฉบับจัดแสดงคฤหาสน์ แผ่นที่ 2', date: '1924', conservation: 'CR-92 (Archival Carbon-Resin) — 5 ธ.ค. 1994 — ผู้ซ่อม: A. Vane' },
  { shelfmark: 'BFA-2-11', title: 'จดหมายส่วนตัว อาเธอร์ แบล็กวูด', date: '1924–1932', conservation: 'CR-92 (Archival Carbon-Resin) — 9 ก.ค. 1993 — ผู้ซ่อม: A. Vane' },
  { shelfmark: 'BFA-3-02', title: 'บันทึกพิธีเปิดหอสมุด (ตัดจากหนังสือพิมพ์)', date: '1924', conservation: 'PVA-85 (กาวซ่อมสัน) — 2 ธ.ค. 1994 — ผู้ซ่อม: A. Vane' },
  { shelfmark: 'BFA-4-12', title: 'แผนผังสุสานตระกูล (Mausoleum plan)', date: '1902', conservation: 'CR-88 (Carbon-Resin สูตร 1988) — 6 ธ.ค. 1994 — ผู้ซ่อม: A. Vane' },
  { shelfmark: 'BFA-5-01', title: 'ทะเบียนแขกคฤหาสน์', date: '1950–1994', conservation: '—' },
];

export const CONSERVATION_MATERIALS: { code: string; name: string; introduced: string }[] = [
  { code: 'CI-79', name: 'Iron-gall Retouching Ink', introduced: '1979' },
  { code: 'CR-88', name: 'Archival Carbon-Resin (1988 formula)', introduced: '1988' },
  { code: 'CR-92', name: 'Archival Carbon-Resin (1992 formula)', introduced: '1992' },
  { code: 'PVA-85', name: 'Polyvinyl Acetate Binding Adhesive', introduced: '1985' },
];

// ─── Document Authentication Manual (Dossier 10) — Case 10 ───────────────────
export const FORGERY_CLASSES: { code: string; name: string; indicators: string }[] = [
  { code: 'F-1', name: 'Reproduction', indicators: 'สำเนาถ่าย/พิมพ์ทั้งฉบับ • ไม่มีหมึกจริงบนกระดาษ • ตราประทับเป็นภาพพิมพ์' },
  { code: 'F-2', name: 'Erasure Alteration', indicators: 'แผ่นเดิมแท้ทั้งหมด • มีรอยขูด/ลบเฉพาะจุด แล้วเขียนทับบางบรรทัด • ตราประทับเดิมไม่ถูกแตะต้อง' },
  { code: 'F-3', name: 'Substituted Leaf', indicators: 'แผ่นอื่นของเอกสารยังเป็นของแท้ • แผ่นหนึ่งถูกเขียนใหม่ทั้งแผ่นด้วยหมึกเลียนแบบยุคสมัย • กระดาษถูกเร่งอายุ • ตราประทับถูกหล่อใหม่' },
  { code: 'F-4', name: 'Wholesale Fabrication', indicators: 'ทุกแผ่นสร้างขึ้นใหม่ทั้งฉบับ • ไม่มีแผ่นใดผ่านการตรวจอายุหมึก' },
];

// ─── Cipher Supplement (Dossier 11) — Case 11 ────────────────────────────────
export const OPERATION_KEYWORDS: { operation: string; period: string; keyword: string; method: string }[] = [
  { operation: 'HARBOUR LIGHT', period: '1979–1983', keyword: 'BEACON', method: 'Vigenère (ตารางมาตรฐาน)' },
  { operation: 'LANTERN', period: '1984–1990', keyword: 'KEEPER', method: 'Vigenère (ตารางมาตรฐาน)' },
  { operation: 'SENTINEL', period: '1980–1994', keyword: 'WARDEN', method: 'Vigenère (ตารางมาตรฐาน)' },
  { operation: 'TIDEWATER', period: '1991–1994', keyword: 'ANCHOR', method: 'Caesar +7' },
];

// ─── Final Historical Archive (Dossier 12) — Case 12 ─────────────────────────
export const MUSEUM_BOARD_REGISTER: { card: string; holder: string; seat: string; appointed: string }[] = [
  { card: 'BOARD-01', holder: 'Lord A. Ashworth (ประธาน)', seat: '01', appointed: '1979' },
  { card: 'BOARD-02', holder: 'Dame H. Calloway', seat: '02', appointed: '1986' },
  { card: 'BOARD-03', holder: 'Mr. G. Porter (ผู้แทนนายกเทศมนตรี)', seat: '03', appointed: '1991' },
  { card: 'BOARD-04', holder: 'Prof. B. Sinclair', seat: '04', appointed: '1988' },
  { card: 'BOARD-05', holder: '(ว่าง)', seat: '05', appointed: '—' },
];

export const OVERRIDE_PROTOCOL =
  'รหัสยืนยันคันโยกล็อกดาวน์ด้วยมือ (Manual Lockdown Confirmation) = [หมายเลขที่นั่งกรรมการ 2 หลัก] + [2 หลักท้ายของปีที่ได้รับแต่งตั้ง] ของผู้ถือบัตรที่รูดเข้าห้องควบคุม';
