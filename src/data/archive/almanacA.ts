/**
 * ASHFORD ALMANAC — Volumes 1–10.
 * Realistic in-world reference books: some rows matter to a case, many do not,
 * and some only matter later. Nothing here states a case solution.
 */
import type { ArchiveDocument } from '../../types/archive';
import { almanacVolume, fields, h, info, list, p, page, table, warn } from './blocks';
import {
  ATLAS_FEATURES,
  BANK_FLOOR4_DOORS,
  FORECAST_SCHEDULE,
  NORTHERN_LINE_TIMETABLE,
  PHONE_DIRECTORY,
  ROAD_LINKS,
  SHELTER_TUNNELS,
  VESSEL_REGISTRATIONS,
  WEATHER_LOG,
} from './records';

const DIRECTORY_ROWS: string[][] = [
  ['Ashford City Hall & Archive Annex', '1 Civic Square', 'Civic Centre', 'ราชการ', '1899'],
  ['Ashford Police Department (HQ)', '9 Kingsway', 'Civic Centre', 'ราชการ', '1902'],
  ['Ashford Museum', 'Founders’ Square', 'Civic Centre', 'วัฒนธรรม', '1898'],
  ['Royal Theatre', '1 Theatre Lane', 'Midtown', 'วัฒนธรรม', '1911'],
  ['Vanderbilt-Ashford Private Bank', '7 Vault Street', 'Financial District', 'การเงิน', '1897'],
  ['Exchange Club, The', '2 Exchange Street', 'Financial District', 'สโมสรสมาชิก', '1920'],
  ['Ledger & Quill Copy Centre', '31 Exchange Street', 'Financial District', 'ถ่ายเอกสาร/โทรสาร', '1986'],
  ['Exchange Row Stationers', '4 Exchange Row', 'Financial District', 'เครื่องเขียน/โทรสาร', '1979'],
  ['Harrow & Pell, Solicitors', '18 Exchange Street', 'Financial District', 'กฎหมาย', '1948'],
  ['Riverside Hotel', '2 Embankment Walk', 'Riverside', 'โรงแรม', '1962'],
  ['Brass Anchor Pub, The', '14 Dockside', 'Old Harbor', 'ผับ', '1871'],
  ['Ashford Harbor Authority', 'Harbour Road', 'Old Harbor', 'ท่าเรือ', '1898'],
  ['Holloway Shipping Ltd', 'The Quay House, Harbour Road', 'Old Harbor', 'เดินเรือ', '1981'],
  ['Ashford Central Hospital', 'Infirmary Road', 'Westbridge', 'การแพทย์', '1905'],
  ['Ashford Medical Research Laboratory', '3 Foundry Hill', 'Westbridge', 'การแพทย์/วิจัย', '1981'],
  ['Northside Specialist Clinic', '40 Oak Avenue', 'Northside', 'การแพทย์', '1976'],
  ['Ashford University', 'College Green', 'University Quarter', 'การศึกษา', '1889'],
  ['Ashford Public Library', 'Library Walk', 'Civic Centre', 'ห้องสมุด', '1924'],
  ['St. Mary’s Church & Parish Office', 'Church Row', 'Old Town', 'ศาสนสถาน', '1788'],
  ['Ashford Cemetery (West Hollow Gate)', 'Cemetery Road', 'Old Town', 'สุสาน', '1840'],
  ['Old Railway Station (Northern Line)', 'Station Approach', 'Midtown', 'คมนาคม', '1868'],
  ['Ashford Black Cab Co.', 'Station Approach', 'Midtown', 'คมนาคม', '1931'],
  ['The Ashford Chronicle', '40 Printer’s Lane', 'Midtown', 'สื่อสิ่งพิมพ์', '1872'],
  ['East Works Chemical Supply', 'Unit 9, Eastern Industrial Estate', 'East Side', 'เคมีภัณฑ์', '1969'],
  ['Draper’s Yard Market', 'Draper’s Yard', 'East Side', 'ตลาด', '1903'],
  ['Kittiwake Bakery', '5 Gull Street', 'Old Harbor', 'ร้านเบเกอรี', '1958'],
  ['Marigold Florist', '12 Library Walk', 'Civic Centre', 'ร้านดอกไม้', '1990'],
  ['Fenwick & Sons Clockmakers', '3 Church Row', 'Old Town', 'ช่างนาฬิกา', '1912'],
];

export const ALMANAC_A: ArchiveDocument[] = [
  almanacVolume(
    1,
    {
      title: 'สมุดรายนามเมืองแอชฟอร์ด',
      titleEn: 'City Directory',
      publisher: 'Ashford Civic Press',
      publishedDate: 'มกราคม 1994',
      summary: 'รายชื่อหน่วยงาน ห้างร้าน และสถาบันสำคัญจัดเรียงตามย่าน พร้อมปีก่อตั้ง',
      keywords: ['directory', 'address', 'ที่อยู่', 'ย่าน', 'district', 'Exchange Street'],
    },
    [
      page(
        'รายนามหน่วยงานและสถานประกอบการ',
        p('สมุดรายนามฉบับปีงบประมาณ 1994 รวบรวมจากทะเบียนการค้าและทะเบียนอาคาร ใช้คู่กับสมุดโทรศัพท์ (เล่ม 4) และแผนที่เมือง (เล่ม 8)'),
        table(['ชื่อ', 'ที่อยู่', 'ย่าน', 'ประเภท', 'ก่อตั้ง'], DIRECTORY_ROWS, 'เรียงตามย่านและประเภท'),
        info('ย่าน Financial District มีทั้ง "Exchange Street" (ถนนสายหลัก) และ "Exchange Row" (ซอยหลังตลาดหลักทรัพย์) — ระวังสับสนเวลาค้นที่อยู่')
      ),
    ]
  ),

  almanacVolume(
    2,
    {
      title: 'คลังหนังสือพิมพ์ย้อนหลัง',
      titleEn: 'Historical Newspaper Archive',
      publisher: 'The Ashford Chronicle — Morgue Department',
      publishedDate: 'ฉบับรวมเล่ม 1994',
      summary: 'ดัชนีพาดหัวข่าว 1898–1994 และบทความตัวอย่างที่ถูกขอค้นบ่อย',
      keywords: ['newspaper', 'Chronicle', 'ข่าว', 'headline', '1924', '1943', '1979'],
    },
    [
      page(
        'ดัชนีพาดหัวข่าว',
        table(
          ['วันที่', 'หน้า', 'พาดหัว'],
          [
            ['19 ต.ค. 1898', '1', 'เจ็ดตระกูลลงนามพันธสัญญาก่อตั้งเมือง ท่าเรือเก่าเป็นสมบัติสาธารณะ'],
            ['16 พ.ค. 1924', '1', 'พิธีเปิดหอสมุดและกองทุนผู้ก่อตั้ง — ตระกูลแบล็กวูดรับมอบกุญแจ 1924'],
            ['14 พ.ค. 1943', '3', 'กรมขนส่งเปิดอุโมงค์หลบภัยใต้ Midtown ความยาวรวมกว่า 3 กม.'],
            ['02 ก.พ. 1948', '1', 'ภาพหายาก: กฎบัตร 1898 ฉบับแท้ออกแสดงครั้งแรกหลังสงคราม'],
            ['11 ส.ค. 1961', '6', 'ธนาคารแวนเดอร์บิลต์ปรับปรุงชั้น 4 ครั้งใหญ่ ปิดปีกเก็บเอกสารเก่า'],
            ['13 พ.ย. 1979', '1', 'เพลิงไหม้โกดัง 7 ท่าเรือเก่า คนงานเสียชีวิต 4 ราย'],
            ['14 พ.ย. 1979', '2', 'เจ้าท่าแถลง "ไฟฟ้าลัดวงจร" — หัวหน้าคนงานถูกควบคุมตัว'],
            ['22 มิ.ย. 1980', '4', 'ศาลอาญาพิพากษาจำคุกหัวหน้าคนงานโกดัง 7 เป็นเวลา 20 ปี'],
            ['03 ม.ค. 1980', '9', 'จดทะเบียนกองทุนเดินเรือแห่งใหม่ในย่านการเงิน'],
            ['09 ก.ย. 1988', '12', 'คอลัมน์ธุรกิจ: ผู้ดูแลตู้นิรภัยพิเศษชั้น 4 ธนาคารเก่าแก่ที่สุดของเมือง'],
            ['30 มี.ค. 1992', '5', 'ร้านนาฬิกา Fenwick ฉลองครบ 80 ปี'],
            ['11 พ.ย. 1994', '1', 'มหาเศรษฐีเอ็ดเวิร์ด แบล็กวูด เสียชีวิตในห้องทำงานที่ล็อกจากด้านใน'],
          ],
          'The Ashford Chronicle — Front & Inside Pages'
        )
      ),
      page(
        'บทความพิมพ์ซ้ำ',
        {
          kind: 'article',
          masthead: 'THE ASHFORD CHRONICLE',
          dateline: 'วันอาทิตย์ 14 พฤษภาคม 1943',
          headline: 'อุโมงค์หลบภัย Midtown เปิดใช้งาน — ทางออกฉุกเฉินหกจุดทั่วใจกลางเมือง',
          byline: 'ผู้สื่อข่าวประจำศาลาว่าการ',
          body: [
            'กรมขนส่งแอชฟอร์ดเปิดเครือข่ายอุโมงค์หลบภัยทางอากาศใต้ย่าน Midtown อย่างเป็นทางการ โดยมีฝาท่อทางลงหมายเลข M-41 ถึง M-46 ใต้อาคารสาธารณะ และทางออกผิวดิน S-1 ถึง S-6',
            'วิศวกรระบุว่าพื้นอุโมงค์เป็นดินเหนียวสีเทาผสมเขม่าถ่านหินที่ขุดผ่านชั้นดินเดิมของเมือง ประชาชนควรเดินตามป้ายลูกศรสีขาวและไม่ใช้อุโมงค์นอกเวลาฉุกเฉิน',
          ],
        }
      ),
    ]
  ),

  almanacVolume(
    3,
    {
      title: 'คลังตารางเดินรถไฟ',
      titleEn: 'Railway Timetable Archive',
      publisher: 'Northern Rail — Timetable Office',
      publishedDate: 'ตารางฤดูหนาว 1994 (มีผล 2 ต.ค. 1994)',
      summary: 'ตารางเดินรถสายเหนือฤดูหนาว 1994 หลักกิโลเมตร และกฎการปิดไม้กั้นทางรถไฟ',
      keywords: ['railway', 'timetable', 'Northern Line', 'Redmire', 'Halden', 'รถไฟ', 'level crossing'],
    },
    [
      page(
        'ตารางเดินรถสายเหนือ — ช่วงค่ำ',
        p('ตารางนี้แสดงเวลาออก (dep) เวลาผ่านโดยไม่หยุด (pass) และเวลาถึง (arr) ของขบวนช่วงค่ำ ขบวนด่วนวิ่ง 60 กม./ชม. ระหว่าง KM 00 ถึง KM 38'),
        ...NORTHERN_LINE_TIMETABLE.map((s) =>
          table(
            ['จุด', 'KM', 'เวลา', 'ประเภท'],
            s.calls.map((c) => [c.place, c.km, c.time, c.mode]),
            `ขบวน ${s.service} — ${s.name} (${s.direction === 'down' ? 'ขาออกจากแอชฟอร์ด' : 'ขาเข้าแอชฟอร์ด'})`
          )
        )
      ),
      page(
        'จุดตัดทางรถไฟและข้อปฏิบัติ',
        table(
          ['KM', 'ชื่อจุด', 'ประเภท'],
          [
            ['00', 'Ashford Central', 'สถานีหลัก'],
            ['12', 'Millbrook', 'สถานี'],
            ['31', 'Halden Road LC / Halden Halt', 'ทางข้ามระดับมีไม้กั้น + ชานชาลาเล็ก'],
            ['38', 'Redmire Siding', 'รางแยก + ตู้สัญญาณ (ไม่มีชานชาลาผู้โดยสาร)'],
          ]
        ),
        warn('กฎไม้กั้น: ขบวนผ่านโดยไม่หยุด — ปิดก่อนขบวนถึง 3 นาที เปิดหลังผ่าน 3 นาที • ขบวนออกจากชานชาลาข้างทางข้าม — ปิดก่อนเวลาออก 4 นาที และเปิดหลังออก 4 นาที'),
        info('ตารางปิดไม้กั้นรายคืนฉบับทางการอยู่ในภาคผนวกตารางเดินรถ (Dossier 03)')
      ),
    ]
  ),

  almanacVolume(
    4,
    {
      title: 'สมุดโทรศัพท์แอชฟอร์ด',
      titleEn: 'Telephone Directory',
      publisher: 'Ashford Telecom',
      publishedDate: 'ฉบับปี 1994–95',
      summary: 'หมายเลขโทรศัพท์และโทรสารของหน่วยงาน ร้านค้า และผู้เช่าสายในชุมสาย 042',
      keywords: ['telephone', 'phone', 'fax', 'โทรศัพท์', 'แฟกซ์', '042', 'Exchange Street'],
    },
    [
      page(
        'ชุมสาย 042 — เรียงตามหมายเลข',
        table(
          ['หมายเลข', 'ผู้เช่าสาย', 'ที่อยู่', 'หมายเหตุ'],
          PHONE_DIRECTORY.map((r) => [r.number, r.subscriber, r.address, r.note ?? '']),
          'ชุมสายกลางแอชฟอร์ด (Area Code 042)',
          'หมายเลขที่ผู้เช่าขอไม่เปิดเผย (Ex-directory) จะไม่ปรากฏในสมุดเล่มนี้'
        )
      ),
    ]
  ),

  almanacVolume(
    5,
    {
      title: 'ทะเบียนราษฎร์',
      titleEn: 'Civil Registry',
      publisher: 'Ashford Register Office',
      publishedDate: 'ดัชนีสะสมถึงธันวาคม 1994',
      summary: 'ดัชนีการเกิด การตาย และการสมรส พร้อมรายการแจ้งข้ามเขตจากสำนักทะเบียนเมืองอื่น',
      keywords: ['civil registry', 'birth', 'death', 'เกิด', 'ตาย', 'Holloway', 'Green', 'Bristol'],
    },
    [
      page(
        'ดัชนีการตาย (คัดเฉพาะ)',
        table(
          ['เลขทะเบียน', 'ชื่อ', 'อายุ', 'วันที่ตาย', 'สถานที่/สาเหตุที่จดแจ้ง', 'ผู้รับรอง'],
          [
            ['ASH-DTH-79-1113A', 'Albert Green', '29', '12 พ.ย. 1979', 'โกดัง 7 ท่าเรือเก่า — สำลักควันไฟ', 'Dr. M. Crane'],
            ['ASH-DTH-79-1113B', 'Thomas Walsh', '48', '12 พ.ย. 1979', 'โกดัง 7 ท่าเรือเก่า — สำลักควันไฟ', 'Dr. M. Crane'],
            ['ASH-DTH-79-1113C', 'Peter Cole', '—', '12 พ.ย. 1979', 'โกดัง 7 ท่าเรือเก่า — สำลักควันไฟ', 'Dr. M. Crane'],
            ['ASH-DTH-79-1113D', 'Richard Bell', '—', '12 พ.ย. 1979', 'โกดัง 7 ท่าเรือเก่า — สำลักควันไฟ', 'Dr. M. Crane'],
            ['ASH-DTH-90-0412', 'Victor Holloway', '51', '12 เม.ย. 1990', 'บ้านพัก 9 Gull Street — หัวใจล้มเหลว', 'Dr. A. Simpson'],
            ['ASH-DTH-94-1110', 'Edward Blackwood', '64', '10 พ.ย. 1994', 'คฤหาสน์แบล็กวูด — อยู่ระหว่างสอบสวน', 'Coroner (pending)'],
          ],
          'Register of Deaths — Ashford District'
        ),
        table(
          ['เลขอ้างอิง', 'ชื่อ', 'วันเกิด', 'บิดา', 'รายการแจ้ง'],
          [['BRS-DTH-74-0409', 'Victor Holloway', '14 มี.ค. 1950', 'Arthur Holloway', 'สำนักทะเบียนบริสตอลแจ้งการตาย 9 เม.ย. 1974 (โรคเยื่อหุ้มสมองอักเสบ)']],
          'รายการแจ้งข้ามเขต (Inter-district notifications)',
          'ชื่อซ้ำกันในทะเบียนเป็นเรื่องปกติ — ต้องเทียบวันเกิดและชื่อบิดาทุกครั้ง'
        )
      ),
    ]
  ),

  almanacVolume(
    6,
    {
      title: 'ทะเบียนการค้าและนิติบุคคล',
      titleEn: 'Business Registry',
      publisher: 'Ashford Companies Office',
      publishedDate: 'ข้อมูล ณ 30 ก.ย. 1994',
      summary: 'บริษัท กองทุน และทะเบียนเรือต่างชาติที่จดแจ้งกับการท่าเรือแอชฟอร์ด',
      keywords: ['business', 'company', 'trust', 'Vespera', 'บริษัท', 'กองทุน', 'call sign', 'vessel'],
    },
    [
      page(
        'นิติบุคคลจดทะเบียน (คัดเฉพาะ)',
        table(
          ['ชื่อนิติบุคคล', 'เลขทะเบียน', 'จดทะเบียน', 'กรรมการ/ผู้แทนที่เปิดเผย', 'ที่ตั้ง'],
          [
            ['S.G. Harbor Trust', 'ACO-1976-114', '1976', 'Capt. S. Grayson', 'Harbour Road'],
            ['Vespera Maritime Trust', 'ACO-1980-003', '3 ม.ค. 1980', 'Harrow & Pell, Solicitors (นอมินี)', '18 Exchange Street'],
            ['Vespera Relief Trust', 'ACO-1988-207', '1988', 'Harrow & Pell, Solicitors (นอมินี)', '18 Exchange Street'],
            ['Holloway Shipping Ltd', 'ACO-1981-061', '1981', 'Victor Holloway', 'The Quay House, Harbour Road'],
            ['Ashford Surgical Supply Ltd', 'ACO-1965-022', '1965', 'D. Marsh', 'Unit 2, Foundry Hill'],
            ['East Works Chemical Supply', 'ACO-1969-140', '1969', 'R. Pruett', 'Unit 9, Eastern Industrial Estate'],
            ['Ledger & Quill Ltd', 'ACO-1986-310', '1986', 'P. Quill', '31 Exchange Street'],
            ['Riverside Hotel Ltd', 'ACO-1962-018', '1962', 'คณะกรรมการบริหาร', '2 Embankment Walk'],
          ],
          'Register of Companies & Trusts'
        ),
        info('"กองทุน" ที่จดผ่านนอมินีจะไม่เปิดเผยผู้รับผลประโยชน์ที่แท้จริงในทะเบียนสาธารณะ')
      ),
      page(
        'ทะเบียนเรือต่างชาติ (Port of Ashford)',
        table(
          ['Call sign', 'ชื่อเรือ', 'เจ้าของตามทะเบียน', 'ตัวแทนท้องถิ่น'],
          VESSEL_REGISTRATIONS.map((v) => [v.callSign, v.vessel, v.owner, v.localAgent]),
          'Foreign Vessel Registrations recorded at Ashford'
        )
      ),
    ]
  ),

  almanacVolume(
    7,
    {
      title: 'คลังแบบอาคารและใบอนุญาต',
      titleEn: 'Building Archive',
      publisher: 'Ashford City Hall — Architectural Permits Section',
      publishedDate: 'ดัชนีสะสม 1890–1994',
      summary: 'ทะเบียนใบอนุญาตก่อสร้าง การปรับปรุงอาคาร และตารางประตูของอาคารสำคัญ',
      keywords: ['building', 'permit', 'floor plan', 'แบบอาคาร', 'Vanderbilt', 'lift', 'door schedule'],
    },
    [
      page(
        'ทะเบียนใบอนุญาต (คัดเฉพาะ)',
        table(
          ['เลขที่', 'อาคาร', 'ปี', 'รายการ'],
          [
            ['ACH-PERM-1891', 'คฤหาสน์แบล็กวูด', '1891', 'อาคารพักอาศัย 3 ชั้น ห้องทำงานชั้น 2 ประตูไม้โอ๊ค'],
            ['ACH-PERM-1898-M', 'พิพิธภัณฑ์แอชฟอร์ด', '1898', 'ห้องนิรภัยผู้ก่อตั้ง ประตูเหล็กกล้าแป้นหมุน 6 หลัก'],
            ['ACH-PERM-1924', 'ธนาคารแวนเดอร์บิลต์-แอชฟอร์ด', '1924', 'Bullion Service Lift เชื่อมโรงรถหุ้มเกราะชั้นใต้ดินกับห้องนิรภัยชั้น 04'],
            ['ATA-1943-M44', 'อุโมงค์หลบภัย Midtown', '1943', 'ฝาท่อ M-41–M-46 ทางออก S-1–S-6'],
            ['ACH-ALT-1961-07', 'ธนาคารแวนเดอร์บิลต์-แอชฟอร์ด', '1961', 'ปรับปรุงชั้น 4: Records Bay ใหม่ ตั้งตู้เอกสารบังผนังเดิม'],
            ['ACH-PERM-1962-RH', 'โรงแรมริเวอร์ไซด์', '1962', 'ลิฟต์บริการแยกจากลิฟต์โดยสาร ลงถึงชั้นใต้ดิน'],
          ]
        )
      ),
      page(
        'ตารางประตูชั้น 4 — ธนาคารแวนเดอร์บิลต์-แอชฟอร์ด',
        p('คัดจากแบบ ACH-PERM-1924 แผ่น 4/9 และแบบแก้ไข ACH-ALT-1961-07 (ตำแหน่งตู้เอกสารหลังปรับปรุง)'),
        table(
          ['รหัสประตู', 'ตำแหน่ง', 'เชื่อมไปยัง', 'ข้อกำหนด'],
          BANK_FLOOR4_DOORS.map((d) => [d.door, d.location, d.leadsTo, d.spec]),
          'Door Schedule — Floor 4'
        ),
      ),
    ]
  ),

  almanacVolume(
    8,
    {
      title: 'แผนที่เมืองแอชฟอร์ด',
      titleEn: 'City Atlas',
      publisher: 'Ashford Survey Office',
      publishedDate: 'ฉบับพิมพ์ครั้งที่ 9 (1993)',
      summary: 'แผนที่กริด A–J × 1–10 ดัชนีสถานที่ ระยะทางถนน และเครือข่ายอุโมงค์หลบภัย 1943',
      keywords: ['atlas', 'map', 'grid', 'แผนที่', 'กริด', 'tunnel', 'shelter', 'S-4', 'Halden', 'Redmire'],
    },
    [
      page(
        'แผนที่กริดใจกลางเมือง',
        { kind: 'map', title: 'ASHFORD — CENTRAL GRID (1 ช่อง ≈ 600 ม.)', features: ATLAS_FEATURES, note: 'ตำแหน่งในกริดเป็นจุดศูนย์กลางของสถานที่' },
        table(
          ['กริด', 'สถานที่', 'ประเภท'],
          [...ATLAS_FEATURES].sort((a, b) => a.label.localeCompare(b.label)).map((f) => [f.grid, f.label, f.kind]),
          'ดัชนีสถานที่ (Gazetteer)'
        )
      ),
      page(
        'ระยะทางและเครือข่ายใต้ดิน',
        table(
          ['จาก', 'ถึง', 'ระยะทาง', 'เวลากลางคืน', 'หมายเหตุ'],
          ROAD_LINKS.map((r) => [r.from, r.to, r.distance, r.nightTime, r.note]),
          'ระยะทางถนน (นอกเมืองและทางหลวง)'
        ),
        table(
          ['ทางออก', 'กริด', 'จุดโผล่ผิวดิน', 'ระยะเดินจากฝาท่อ M-44', 'สถานะ 1994'],
          SHELTER_TUNNELS.map((s) => [s.exit, s.grid, s.surface, s.fromM44, s.status1994]),
          'อุโมงค์หลบภัย 1943 — วัดจากฝาท่อ M-44 (ใต้โรงละครหลวง)',
          'ความเร็วเดินเร็วในอุโมงค์ประมาณ 90 ม./นาที'
        )
      ),
    ]
  ),

  almanacVolume(
    9,
    {
      title: 'บันทึกสภาพอากาศย้อนหลัง',
      titleEn: 'Historical Weather Records',
      publisher: 'Ashford Harbour Meteorological Station',
      publishedDate: 'สมุดสถิติรายวัน 1979 / 1994',
      summary: 'สภาพอากาศรายวันในวันที่ถูกขอค้นบ่อย และตารางออกอากาศพยากรณ์อากาศทางวิทยุ',
      keywords: ['weather', 'rain', 'fog', 'snow', 'อากาศ', 'ฝน', 'หมอก', 'Radio Ashford', 'forecast', '22:18'],
    },
    [
      page(
        'บันทึกรายวัน (คัดเฉพาะ)',
        table(
          ['วันที่', 'สภาพทั่วไป', 'หยาดน้ำฟ้า', 'อุณหภูมิ', 'หมายเหตุ'],
          WEATHER_LOG.map((w) => [w.date, w.summary, w.precipitation, w.temp, w.note]),
          'Daily Observations — Harbour Station'
        )
      ),
      page(
        'ตารางออกอากาศพยากรณ์อากาศ',
        table(
          ['รายการ', 'เวลา', 'วันออกอากาศ'],
          FORECAST_SCHEDULE.map((f) => [f.programme, f.time, f.note]),
          'Radio Ashford — Weather Broadcasts (ตารางปี 1994)'
        ),
        info('ผู้ฟังจำนวนมากใช้เวลาออกอากาศของรายการเป็น "นาฬิกา" — การสอบสวนจึงมักอ้างอิงตารางนี้')
      ),
    ]
  ),

  almanacVolume(
    10,
    {
      title: 'คู่มืออ้างอิงลายมือและลายเซ็น',
      titleEn: 'Handwriting Reference',
      publisher: 'Ashford Police Department — Questioned Documents Unit',
      publishedDate: 'ฉบับปรับปรุง 1993',
      summary: 'หลักการเปรียบเทียบลายมือ ตัวอย่างลักษณะเฉพาะของเครื่องพิมพ์ดีด และหมึกที่พบบ่อย',
      keywords: ['handwriting', 'signature', 'typewriter', 'ลายมือ', 'ลายเซ็น', 'เครื่องพิมพ์ดีด', 'Courier'],
    },
    [
      page(
        'การเปรียบเทียบลายมือ',
        list(
          'เปรียบเทียบอย่างน้อย 3 ตัวอย่างที่เขียนในช่วงเวลาใกล้กัน',
          'ดูแรงกด จุดเริ่ม-จบเส้น ความเอียง และการเชื่อมตัวอักษร มากกว่ารูปทรงโดยรวม',
          'ลายเซ็นที่ "ลอกทับ" มักมีเส้นสั่น หยุดกลางเส้น และแรงกดสม่ำเสมอผิดธรรมชาติ',
          'ลายมือเดียวกันอาจเปลี่ยนตามอายุ ความเจ็บป่วย และพื้นผิวที่เขียน — ห้ามสรุปจากตัวอย่างเดียว'
        ),
        table(
          ['เครื่องพิมพ์ดีด', 'ฟอนต์มาตรฐาน', 'ตำหนิที่พบบ่อยเมื่อใช้งานนาน'],
          [
            ['Olympia SG3', 'Pica 10 pitch', 'ก้านตัวอักษรบิดทำให้ตัวพิมพ์ยกสูง/ต่ำ'],
            ['Olympia Mechanical (รุ่นเก่า)', 'Courier 12pt', 'แกนตัวอักษรเอียงจากการกระแทกซ้ำ'],
            ['IBM Selectric', 'ลูกกอล์ฟเปลี่ยนฟอนต์ได้', 'ตำหนิอยู่ที่ลูกกอล์ฟ ไม่ใช่ตัวเครื่อง'],
            ['Remington Standard', 'Elite 12 pitch', 'ริบบอนซ้อนทำให้หมึกสองสี'],
          ],
          'ลักษณะเครื่องพิมพ์ดีดที่ใช้ในหน่วยงานแอชฟอร์ด'
        ),
        fields([
          ['หมึกเขียวมรกต', 'หมึกประทับตรา/แก้ไขเอกสารของฝ่ายสารบรรณศาลาว่าการ (ใช้เฉพาะเจ้าหน้าที่ระดับหัวหน้า)'],
          ['หมึกน้ำเงิน-ดำ', 'หมึกปากกาทั่วไป'],
          ['หมึก Iron-gall', 'หมึกโบราณ เปลี่ยนเป็นสีน้ำตาลตามอายุ'],
        ], 'สีหมึกในเอกสารราชการ')
      ),
    ]
  ),
];
