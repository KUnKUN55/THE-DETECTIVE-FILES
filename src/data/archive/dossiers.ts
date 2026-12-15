/**
 * CASE DOSSIERS (one per case) and SEALED DOCUMENTS.
 *
 * Dossiers open when their case is reachable in the campaign; the access code
 * then appears in-game so a second device (or the encrypted PDF) can open them.
 * Sealed documents are optional bonus material and are never needed by a puzzle.
 */
import type { ArchiveDocument, ArchivePage, DocumentAccess } from '../../types/archive';
import { fields, h, info, list, p, page, stamp, table, warn } from './blocks';
import {
  BFA_CATALOGUE,
  FORGERY_CLASSES,
  HALDEN_LC_CLOSURES,
  LICENCE_REGISTER,
  MUSEUM_BOARD_REGISTER,
  OPERATION_KEYWORDS,
  OVERRIDE_PROTOCOL,
  RIVERSIDE_WITNESSES,
  SHIPPING_INTELLIGENCE,
  SUTURE_DISTRIBUTION,
  TAXI_RANKS,
} from './records';

export const CASE_IDS = {
  c01: 'case-01-locked-room',
  c02: 'case-02-missing-letter',
  c03: 'case-03-last-passenger',
  c04: 'case-04-false-identity',
  c05: 'case-05-forgotten-evidence',
  c06: 'case-06-silent-witness',
  c07: 'case-07-empty-office',
  c08: 'case-08-blackwood-legacy',
  c09: 'case-09-false-alibi',
  c10: 'case-10-archive',
  c11: 'case-11-connection',
  c12: 'case-12-final-truth',
} as const;

const CASE_ORDER = Object.values(CASE_IDS);

/** Access codes are fixed so printed PDFs keep working across releases. */
const DOSSIER_CODES = [
  'ASH-01-KQ7M', 'ASH-02-TR4P', 'ASH-03-HL9W', 'ASH-04-VX2D', 'ASH-05-BN6S', 'ASH-06-FC3J',
  'ASH-07-ZU8E', 'ASH-08-GM5R', 'ASH-09-PW1K', 'ASH-10-YD7H', 'ASH-11-QS4N', 'ASH-12-LE9T',
];

function dossier(
  n: number,
  meta: Pick<ArchiveDocument, 'title' | 'titleEn' | 'publisher' | 'publishedDate' | 'summary' | 'keywords' | 'classification'>,
  pages: ArchivePage[]
): ArchiveDocument {
  const nn = String(n).padStart(2, '0');
  const caseId = CASE_ORDER[n - 1];
  const access: DocumentAccess = {
    type: 'conditional',
    condition: { type: 'case-unlocked', caseId },
    accessCode: DOSSIER_CODES[n - 1],
    hint: `เปิดได้เมื่อแฟ้มคดีที่ ${nn} ถูกปลดผนึกในแคมเปญ`,
  };
  return { id: `DOS-${nn}`, reference: `ACD/DOS-${nn}`, collection: 'dossier', number: n, caseId, access, ...meta, pages };
}

export const CASE_DOSSIERS: ArchiveDocument[] = [
  dossier(
    1,
    {
      title: 'ภาคผนวกนิติเวช',
      titleEn: 'Forensic Supplement',
      publisher: 'Ashford Coroner’s Office',
      publishedDate: '11 พ.ย. 1994',
      classification: 'RESTRICTED',
      summary: 'ใบกระจายสินค้าเวชภัณฑ์ไตรมาส 4 ปี 1994 ค่าอ้างอิงพิษวิทยา และขนาดห้องทำงานคฤหาสน์แบล็กวูด',
      keywords: ['forensic', 'suture', 'distribution', 'Chloral Hydrate', 'นิติเวช', 'ไหมเย็บ'],
    },
    [
      page(
        'ใบกระจายสินค้า Ashford Surgical Supply (ต.ค.–พ.ย. 1994)',
        p('คัดจากสมุดส่งของของผู้จำหน่ายเวชภัณฑ์รายเดียวในแอชฟอร์ด ระบุเพียงหมายเลขแคตตาล็อกผู้ผลิต — ไม่ระบุรหัสพัสดุภายในของผู้รับ'),
        table(
          ['Cat. No.', 'ผู้รับสินค้า', 'วันที่ส่ง', 'จำนวน'],
          SUTURE_DISTRIBUTION.map((d) => [d.catalogueNo, d.consignee, d.date, d.qty]),
          'Distribution Ledger — Sutures'
        ),
        info('หมายเลขแคตตาล็อกดูได้จาก Laboratory Reference (Almanac เล่ม 13)')
      ),
      page(
        'ค่าอ้างอิงและการวัดสถานที่',
        table(
          ['ความเข้มข้น Chloral Hydrate ในเลือด', 'การตีความ'],
          [
            ['5–10 mg/L', 'ขนาดรักษา (ยานอนหลับ)'],
            ['20–30 mg/L', 'ง่วงซึมหนัก เดินเซ'],
            ['40 mg/L ขึ้นไป', 'หมดสติภายใน 10–15 นาทีหลังดื่ม'],
          ],
          'Toxicology reference'
        ),
        fields([
          ['ช่องว่างใต้ประตูห้องทำงาน', '1.4 ซม.'],
          ['ระยะลูกบิดถึงขอบประตู', '7 ซม.'],
          ['อุณหภูมิห้องเมื่อตำรวจมาถึง', '19.0°C'],
          ['หน้าต่าง', 'ลงกลอนจากด้านใน ไม่มีรอยงัด'],
        ], 'การวัดห้องทำงาน ชั้น 2 คฤหาสน์แบล็กวูด')
      ),
    ]
  ),

  dossier(
    2,
    {
      title: 'จดหมายเหตุโต้ตอบย้อนหลัง',
      titleEn: 'Historical Correspondence',
      publisher: 'Ashford City Archives',
      publishedDate: '14 พ.ย. 1994',
      classification: 'RESTRICTED',
      summary: 'จดหมายราชการปี 1979 เรื่องโกดัง 7 และบันทึกเทคนิคเรื่องหัวกระดาษโทรสาร',
      keywords: ['correspondence', 'letter', 'fax', 'จดหมาย', 'แฟกซ์', 'Warehouse 7', '1979'],
    },
    [
      page(
        'จดหมายปี 1979',
        {
          kind: 'letter',
          from: 'ฝ่ายตรวจความปลอดภัยท่าเรือ (Harbour Safety Inspectorate)',
          to: 'สำนักสารบรรณ ศาลาว่าการแอชฟอร์ด',
          date: '6 พฤศจิกายน 1979',
          body: [
            'ตามที่ตรวจพบถังโลหะปิดผนึกไม่ทราบชนิดจำนวนมากในโกดังหมายเลข 7 ซึ่งได้รับอนุญาตเป็นคลังสินค้าทั่วไปเท่านั้น ฝ่ายตรวจขอให้สำนักสารบรรณออกคำสั่งปิดโกดังชั่วคราวจนกว่าจะพิสูจน์ชนิดสินค้าได้',
            'ขอให้แนบคำสั่งนี้ในแฟ้มงบประมาณเทศบาลประจำปี 1979 เพื่อการตรวจสอบภายหลัง',
          ],
          signature: 'H. Marsh — หัวหน้าผู้ตรวจ',
        },
        {
          kind: 'letter',
          from: 'สำนักสารบรรณ ศาลาว่าการแอชฟอร์ด',
          to: 'Harbour Safety Inspectorate',
          date: '9 พฤศจิกายน 1979',
          body: ['รับเรื่องไว้แล้ว และได้ลงทะเบียนคำสั่งปิดโกดัง 7 ในสมุดคำสั่ง เลขที่ HO-79-117 เรียบร้อย'],
          signature: 'ฝ่ายสารบรรณ (ลายเซ็นอ่านไม่ออก)',
        }
      ),
      page(
        'บันทึกเทคนิค: หัวกระดาษโทรสาร',
        p('เครื่องโทรสารในแอชฟอร์ดพิมพ์หัวกระดาษอัตโนมัติประกอบด้วย เวลาส่ง จำนวนหน้า และ "รหัสสถานี" ของผู้ส่ง ร้านถ่ายเอกสารเชิงพาณิชย์มักตั้งรหัสสถานีเป็นชื่อร้าน ส่วนศูนย์โทรสารของ Ashford Telecom ใช้รหัส ATEL-PUB'),
        list(
          'สำเนาที่ถูกฉีกหัวกระดาษออกยังตรวจย้อนได้จากบันทึกฝั่งผู้รับ (เวลาเข้า + ชื่อย่าน)',
          'ตรวจวันเปิดทำการของผู้ส่งเสมอ — ศูนย์ของรัฐหลายแห่งปิดวันอาทิตย์',
          'ร้านในย่านการเงินบางร้านเปิดถึง 23:00 น. ทุกวัน'
        ),
        info('ที่อยู่และเวลาทำการของร้าน/ศูนย์โทรสารดูได้จาก Telephone Directory (Almanac เล่ม 4)')
      ),
    ]
  ),

  dossier(
    3,
    {
      title: 'ภาคผนวกตารางเดินรถไฟ',
      titleEn: 'Railway Timetable Supplement',
      publisher: 'Northern Rail — Operations',
      publishedDate: '17 พ.ย. 1994',
      classification: 'RESTRICTED',
      summary: 'ตารางปิดไม้กั้น Halden Road LC คืน 17 พ.ย. 1994 ตารางลูกเรือขบวน 2210 และระเบียบรายงานสัญญาณแดง',
      keywords: ['railway', 'level crossing', 'Halden', 'crew', 'ไม้กั้น', 'ตารางเวร', '2210', '2237'],
    },
    [
      page(
        'ตารางปิดไม้กั้น Halden Road LC (KM 31) — คืนวันพฤหัสบดี 17 พ.ย. 1994',
        table(['ช่วงเวลาปิด', 'ขบวน', 'เหตุผล'], HALDEN_LC_CLOSURES.map((c) => [c.window, c.service, c.reason]), 'Gate Closure Schedule'),
        warn('ระหว่างไม้กั้นปิด รถยนต์ทุกคันต้องหยุดรอหน้าทางข้าม พนักงานเฝ้าทางข้ามบันทึกยานพาหนะที่รอในสมุดประจำจุด')
      ),
      page(
        'ตารางลูกเรือและระเบียบ',
        table(
          ['ตำแหน่ง', 'ชื่อ', 'หมายเลข', 'ประจำจุด'],
          [
            ['พนักงานขับ', 'Joseph Graham', '#22', 'ห้องขับหัวรถจักร'],
            ['พนักงานตรวจตั๋ว', 'Walter Finch', '#07', 'ตู้นอน 3–4 และตู้ Guard Van'],
            ['พนักงานตู้เสบียง', '(ประจำตู้เสบียง)', '#31', 'ตู้เสบียง'],
          ],
          'ขบวน 2210 — ตารางลูกเรือคืน 17 พ.ย. 1994'
        ),
        list(
          'การหยุดขบวนเพราะสัญญาณแดงทุกครั้งต้องลงสมุดเดินรถพร้อมเวลา',
          'การเปิดประตูตู้ Guard Van ระหว่างทางต้องแจ้งพนักงานขับทางวิทยุ',
          'โบนัสตรงเวลาจะถูกตัดหากมีการหยุดนอกตารางโดยไม่มีเหตุสุดวิสัย'
        )
      ),
    ]
  ),

  dossier(
    4,
    {
      title: 'ทะเบียนอัตลักษณ์บุคคล',
      titleEn: 'Identity Registry',
      publisher: 'Ashford Register Office & Vehicle Licensing',
      publishedDate: '22 พ.ย. 1994',
      classification: 'CONFIDENTIAL',
      summary: 'ทะเบียนใบขับขี่ (อักษร H) และทะเบียนหนังสือเดินทางที่ออกในแอชฟอร์ด',
      keywords: ['identity', 'licence', 'passport', 'Holloway', 'ใบขับขี่', 'อัตลักษณ์'],
    },
    [
      page(
        'ทะเบียนใบขับขี่ (ตัดตอน: อักษร H)',
        table(
          ['เลขใบขับขี่', 'ชื่อ', 'วันเกิด', 'ที่อยู่', 'วันออก', 'เอกสารประกอบคำขอ'],
          LICENCE_REGISTER.map((l) => [l.licence, l.name, l.dob, l.address, l.issued, l.basis]),
          'Driving Licence Register'
        ),
        warn('ชื่อซ้ำเป็นเรื่องปกติ — ยืนยันตัวบุคคลด้วยที่อยู่ปัจจุบันและวันเกิดเสมอ')
      ),
      page(
        'ทะเบียนหนังสือเดินทาง (ตัดตอน)',
        table(
          ['เลขที่', 'ชื่อ', 'วันเกิด', 'ออกเมื่อ', 'หมายเหตุ'],
          [
            ['ASH-P-80-3391', 'Victor Holloway', '14/03/1950', 'มีนาคม 1980', 'ใช้ใบเกิดชุดเดียวกับคำขอใบขับขี่'],
            ['ASH-P-86-1204', 'Martha Green', '02/11/1951', 'พฤษภาคม 1986', '—'],
            ['ASH-P-91-0871', 'Robert Langford', '17/06/1955', 'กันยายน 1991', '—'],
          ]
        )
      ),
    ]
  ),

  dossier(
    5,
    {
      title: 'ภาคผนวกหนังสือพิมพ์ย้อนหลัง',
      titleEn: 'Historical Newspaper Supplement',
      publisher: 'The Ashford Chronicle — Morgue Department',
      publishedDate: '26 พ.ย. 1994',
      classification: 'RESTRICTED',
      summary: 'คอลัมน์ข่าวเรือเข้า-ออก (Shipping Intelligence) พฤศจิกายน 1979 และข่าวการพิจารณาคดีปี 1980',
      keywords: ['shipping', 'newspaper', 'call sign', 'Vespera', 'เรือ', '1979', 'Berth 7'],
    },
    [
      page(
        'SHIPPING INTELLIGENCE — พฤศจิกายน 1979',
        p('คอลัมน์ประจำหน้า 11 ของ The Ashford Chronicle รวบรวมจากรายงานการท่าเรือ ระบุ call sign ของเรือทุกลำ'),
        table(
          ['วันที่', 'เรือ', 'ธง', 'Call sign', 'ท่า', 'ความเคลื่อนไหว', 'ตัวแทน'],
          SHIPPING_INTELLIGENCE.map((s) => [s.date, s.vessel, s.flag, s.callSign, s.berth, s.movement, s.agent]),
          'The Ashford Chronicle, p.11'
        ),
        info('ชื่อเรือคล้ายกันหลายลำ — ต้องจับคู่ด้วยวันที่ เวลา และหมายเลขท่าเทียบเรือ')
      ),
      page(
        'ข่าวศาล 1980',
        {
          kind: 'article',
          masthead: 'THE ASHFORD CHRONICLE',
          dateline: '22 มิถุนายน 1980',
          headline: 'จำคุก 20 ปี หัวหน้าคนงานโกดัง 7 — ศาลชี้ประแจทองเหลืองคือหลักฐานสำคัญ',
          body: [
            'ศาลอาญาแอชฟอร์ดพิพากษาจำคุกนายอาเธอร์ แวนซ์ หัวหน้าคนงานโกดัง 7 เป็นเวลา 20 ปี จากคำให้การของเจ้าท่าและประแจทองเหลืองที่พบข้างตู้ไฟหลัก',
            'ทนายจำเลยร้องขอให้ตรวจบัญชีของกลางฉบับต้นทางของตำรวจเวรคืนเกิดเหตุ แต่ศาลไม่อนุญาตเนื่องจาก "ไม่พบต้นฉบับในระบบ"',
          ],
        }
      ),
    ]
  ),

  dossier(
    6,
    {
      title: 'คลังคำให้การพยาน',
      titleEn: 'Witness Archive',
      publisher: 'Ashford Police Department — Riverside Canvass Team',
      publishedDate: '30 พ.ย. 1994',
      classification: 'CONFIDENTIAL',
      summary: 'คำให้การแขกชั้น 5 โรงแรมริเวอร์ไซด์ คืน 29 พ.ย. 1994 บันทึกคำต่อคำ',
      keywords: ['witness', 'statement', 'Riverside', 'คำให้การ', 'พยาน', 'radio', 'ชั้น 5'],
    },
    [
      page(
        'คำให้การแขกชั้น 5 (คืนวันอังคาร 29 พ.ย. 1994)',
        p('ตำรวจตระเวนเคาะประตูทุกห้องชั้น 5 ในเช้าวันที่ 30 พ.ย. แขกส่วนใหญ่ไม่ได้ดูนาฬิกา เจ้าหน้าที่จึงบันทึก "จุดอ้างอิงเวลา" ตามคำพูดของพยานโดยไม่แปลงเป็นเวลา'),
        table(
          ['ห้อง', 'ผู้ให้การ', 'สิ่งที่ได้ยิน/เห็น', 'จุดอ้างอิงเวลา (คำต่อคำ)'],
          RIVERSIDE_WITNESSES.map((w) => [w.room, w.guest, w.heard, w.anchor]),
          'Canvass Sheet — Floor 5'
        ),
        warn('นาฬิกาเซิร์ฟเวอร์คีย์การ์ดของโรงแรมยังอยู่ระหว่างตรวจสอบ — ห้ามใช้เวลาจากระบบคีย์การ์ดเทียบกับคำให้การโดยตรง'),
        info('เวลาออกอากาศรายการวิทยุดูได้จาก Historical Weather Records (Almanac เล่ม 9)')
      ),
    ]
  ),

  dossier(
    7,
    {
      title: 'ทะเบียนนิติบุคคลเชิงลึก',
      titleEn: 'Corporate Registry',
      publisher: 'Ashford Companies Office — Investigations Desk',
      publishedDate: '4 ธ.ค. 1994',
      classification: 'CONFIDENTIAL',
      summary: 'โครงสร้างบริษัทในเครือธนาคารแวนเดอร์บิลต์-แอชฟอร์ด สัญญาบำรุงรักษา และสิทธิ์การใช้อุปกรณ์พิเศษ',
      keywords: ['corporate', 'bank', 'Vanderbilt', 'subsidiary', 'ธนาคาร', 'lift', 'maintenance'],
    },
    [
      page(
        'โครงสร้างกลุ่มธนาคาร',
        table(
          ['นิติบุคคล', 'สัดส่วน', 'บทบาท'],
          [
            ['Vanderbilt-Ashford Private Bank', '—', 'บริษัทแม่'],
            ['Harbour Bullion Services Ltd', '100%', 'ขนส่งเงินสดและทองคำ (รถตู้หุ้มเกราะ VAPB-ARM-1/-2)'],
            ['Vault Street Property Co.', '100%', 'เจ้าของอาคาร 7 Vault Street'],
            ['Ashford Custodial Nominees', '51%', 'ผู้ถือหุ้นแทน (Nominee) ของลูกค้าตู้นิรภัยพิเศษ'],
          ]
        ),
        table(
          ['อุปกรณ์', 'ผู้รับเหมาบำรุงรักษา', 'รอบล่าสุด', 'สิทธิ์ใช้งาน'],
          [
            ['ลิฟต์โดยสาร 2 ชุด', 'Ashford Lift Co.', '14 พ.ย. 1994', 'พนักงานทุกคน'],
            ['Bullion Service Lift', 'Ashford Lift Co.', '28 พ.ย. 1994', 'บัตรผู้อำนวยการเท่านั้น'],
            ['Dumbwaiter ชั้น 1–4', 'ภายใน', '1993', 'เจ้าหน้าที่ธุรการ'],
          ],
          'สัญญาบำรุงรักษา'
        ),
        info('ตารางประตูแต่ละชั้นอยู่ใน Building Archive (Almanac เล่ม 7)')
      ),
    ]
  ),

  dossier(
    8,
    {
      title: 'หอจดหมายเหตุตระกูลแบล็กวูด',
      titleEn: 'Blackwood Family Archive',
      publisher: 'Blackwood Estate — Archive Wing',
      publishedDate: '8 ธ.ค. 1994',
      classification: 'CONFIDENTIAL',
      summary: 'บัญชีรายการเอกสารตระกูล (Shelf Catalogue) พร้อมประวัติการซ่อมอนุรักษ์',
      keywords: ['catalogue', 'shelfmark', 'conservation', 'Blackwood', 'แค็ตตาล็อก', 'อนุรักษ์', 'CR-92'],
    },
    [
      page(
        'Shelf Catalogue — ปีกจดหมายเหตุ',
        p('ทุกครั้งที่ซ่อมเอกสาร ผู้ซ่อมต้องลงรหัสวัสดุ วันที่ และชื่อในบัญชีนี้ รหัสวัสดุดูได้จาก Laboratory Reference (Almanac เล่ม 13)'),
        table(
          ['Shelfmark', 'รายการ', 'ปีของเอกสาร', 'ประวัติการซ่อม (วัสดุ — วันที่ — ผู้ซ่อม)'],
          BFA_CATALOGUE.map((b) => [b.shelfmark, b.title, b.date, b.conservation]),
          'Blackwood Family Archive — Shelf Catalogue'
        ),
        warn('เอกสารที่ถูกนำออกจัดแสดงต้องลงชื่อยืมคืนในสมุดยืมแยกต่างหาก (เก็บไว้ที่โต๊ะผู้ดูแลหอเอกสาร)')
      ),
    ]
  ),

  dossier(
    9,
    {
      title: 'บันทึกสภาพอากาศและการคมนาคม',
      titleEn: 'Weather & Transportation Records',
      publisher: 'Ashford Transit Authority',
      publishedDate: '12 ธ.ค. 1994',
      classification: 'RESTRICTED',
      summary: 'จุดคิวแท็กซี่ที่ได้รับอนุญาต ประตูบำรุงรักษาของการขนส่ง และสภาพการจราจรคืน 11 ธ.ค. 1994',
      keywords: ['taxi rank', 'transit', 'gate', 'แท็กซี่', 'คิวรถ', 'grid', 'Midtown'],
    },
    [
      page(
        'จุดคิวแท็กซี่กลางคืน',
        table(['รหัสคิว', 'กริด', 'สถานที่', 'เวลาให้บริการ'], TAXI_RANKS.map((r) => [r.rank, r.grid, r.place, r.hours]), 'Licensed Night Ranks'),
        info('ตำแหน่งกริดใช้ระบบเดียวกับ City Atlas (Almanac เล่ม 8)')
      ),
      page(
        'ประตูบำรุงรักษาและการจราจร',
        table(
          ['ประตู', 'ลักษณะ', 'การบันทึก'],
          [
            ['Hatch M-44', 'ฝาท่อเหล็กใต้โรงละคร แป้นรหัส 6 หลัก', 'เซนเซอร์แรงดันลม'],
            ['Exit Gate S-4', 'ประตูบำรุงรักษาฝั่งสถานี เปิดจากด้านในได้เสมอ', 'เซนเซอร์แรงดันลม + เครื่องนับผ่าน'],
            ['Exit Gate S-3', 'ประตูเชื่อมตาย', '—'],
          ],
          'Transit maintenance doors (Midtown sector)'
        ),
        fields([
          ['สภาพถนนคืน 11 ธ.ค. 1994', 'ฝนตก 19:30–21:40 น. รถติดหนาแน่นย่าน Theatre Lane หลังม่านปิดองก์แรก'],
          ['ทางเลี่ยง', 'ถนน Northside ใช้เวลาขับ 26–28 นาทีในสภาพฝนตก'],
        ])
      ),
    ]
  ),

  dossier(
    10,
    {
      title: 'คู่มือพิสูจน์เอกสาร — ภาคผนวกจัดประเภท',
      titleEn: 'Document Authentication Manual',
      publisher: 'Ashford Police Department — Questioned Documents Unit',
      publishedDate: '16 ธ.ค. 1994',
      classification: 'CONFIDENTIAL',
      summary: 'ตารางจัดประเภทการปลอมแปลงเอกสาร (F-1 ถึง F-4) ที่ใช้ยื่นต่อสภาเทศบาล',
      keywords: ['forgery', 'classification', 'authentication', 'ปลอมแปลง', 'F-3', 'charter'],
    },
    [
      page(
        'ตารางจัดประเภทการปลอมแปลง',
        p('ผู้ตรวจต้องเลือกประเภทเดียวที่ตรงกับ "ทุกข้อบ่งชี้" ที่พบ หากมีข้อบ่งชี้ใดขัดกับคำอธิบายประเภท ให้ตัดประเภทนั้นทิ้ง'),
        table(['รหัส', 'ประเภท', 'ข้อบ่งชี้ที่ต้องพบครบ'], FORGERY_CLASSES.map((f) => [f.code, f.name, f.indicators]), 'Forgery Classification Matrix'),
        warn('รายงานต่อสภาต้องอ้างรหัสประเภทเสมอ เอกสารที่ไม่มีรหัสประเภทจะไม่ถูกรับฟัง')
      ),
    ]
  ),

  dossier(
    11,
    {
      title: 'ภาคผนวกรหัสลับ — ทะเบียนคำกุญแจที่ดักฟังได้',
      titleEn: 'Cipher Supplement — Intercepted Keyword Register',
      publisher: 'Ashford Police Department — Signals Interception Desk (แฟ้มลับ)',
      publishedDate: '19 ธ.ค. 1994',
      classification: 'CONFIDENTIAL',
      summary: 'ทะเบียนคำกุญแจที่หน่วยดักฟังถอดได้จากเครือข่ายเถื่อน 1979–1994 (ไม่ใช่ปฏิบัติการของตำรวจ)',
      keywords: ['cipher', 'keyword', 'intercept', 'Vigenère', 'รหัส', 'คำกุญแจ', 'SENTINEL'],
    },
    [
      page(
        'ทะเบียนคำกุญแจที่ถอดได้จากการดักฟัง (Intercepted Keyword Register)',
        p('หน่วยดักฟังสัญญาณ (Signals Interception Desk) รวบรวมรหัสเรียกขานและคำกุญแจที่ใช้ในเครือข่ายผิดกฎหมายและช่องทางเทเล็กซ์เถื่อนตั้งแต่ปี 1979 — รหัส "SENTINEL" เป็นนามแฝงของหนอนบ่อนไส้ฝั่ง Syndicate ตั้งแต่ปี 1980 ไม่ใช่ปฏิบัติการทางการของตำรวจ'),
        table(
          ['สายสื่อสาร / นามแฝง', 'ช่วงเวลา', 'คำกุญแจ', 'วิธีเข้ารหัส'],
          OPERATION_KEYWORDS.map((o) => [o.operation, o.period, o.keyword, o.method]),
          'Intercepted Keyword Register (1979–1994)'
        ),
        info('วิธีใช้ตาราง Vigenère ดู Cipher Reference (Almanac เล่ม 11)')
      ),
    ]
  ),

  dossier(
    12,
    {
      title: 'คลังจดหมายเหตุประวัติศาสตร์ฉบับสุดท้าย',
      titleEn: 'Final Historical Archive',
      publisher: 'Ashford Museum — Board Secretariat',
      publishedDate: '24 ธ.ค. 1994',
      classification: 'CONFIDENTIAL',
      summary: 'ทะเบียนคณะกรรมการพิพิธภัณฑ์ ระเบียบล็อกดาวน์ห้องนิรภัย 1898 และประวัติห้องนิรภัย',
      keywords: ['museum', 'board', 'protocol', 'lockdown', 'พิพิธภัณฑ์', 'กรรมการ', '1898 vault'],
    },
    [
      page(
        'ทะเบียนคณะกรรมการและระเบียบความปลอดภัย',
        table(['บัตร', 'ผู้ถือ', 'ที่นั่ง', 'ปีที่แต่งตั้ง'], MUSEUM_BOARD_REGISTER.map((b) => [b.card, b.holder, b.seat, b.appointed]), 'Board of Trustees Register'),
        h('Security Protocol §7 — Manual Lockdown'),
        p(OVERRIDE_PROTOCOL),
        list(
          'ระบบบันทึกรหัสยืนยันลงสมุดตรวจสอบ (Audit Trail) พร้อมเวลา',
          'คันโยกล็อกดาวน์ทำงานได้ก็ต่อเมื่อรหัสยืนยันตรงกับบัตรที่รูดเข้าห้องควบคุมล่าสุด',
          'ไฟสำรองจะกระชากตามหลังการดึงคันโยกเสมอ (ดูคู่มือวิศวกรรม)'
        )
      ),
    ]
  ),
];

// ─── Sealed documents (optional bonus) ───────────────────────────────────────
function sealed(
  id: string,
  caseId: string,
  access: DocumentAccess,
  meta: Pick<ArchiveDocument, 'title' | 'titleEn' | 'publisher' | 'publishedDate' | 'summary' | 'keywords'>,
  pages: ArchivePage[]
): ArchiveDocument {
  const n = Number(id.slice(-2));
  return { id, reference: `ACD/SEALED-${id.slice(-2)}`, collection: 'sealed', number: n, caseId, classification: 'SEALED', optional: true, access, ...meta, pages };
}

export const SEALED_DOCUMENTS: ArchiveDocument[] = [
  sealed(
    'SEAL-01',
    CASE_IDS.c01,
    { type: 'conditional', condition: { type: 'case-closed', caseId: CASE_IDS.c01 }, accessCode: 'SEAL-01-WX3F', hint: 'ปิดคดีที่ 01 เพื่อเปิดผนึก' },
    {
      title: 'บันทึกแนบลับของห้องชันสูตร 1979',
      titleEn: 'Coroner’s Sealed Annex (1979)',
      publisher: 'Ashford Coroner’s Office',
      publishedDate: 'ผนึก 15 พ.ย. 1979 • เปิด 1994',
      summary: 'สมุดจดส่วนตัวของผู้ช่วยห้องชันสูตรคืนเกิดเพลิงไหม้โกดัง 7',
      keywords: ['coroner', '1979', 'sealed', 'ชันสูตร', 'bonus'],
    },
    [
      page(
        'สมุดผู้ช่วยห้องชันสูตร',
        stamp('SEALED BY ORDER — 15 NOV 1979'),
        {
          kind: 'letter',
          from: 'ผู้ช่วยห้องชันสูตร (ไม่ลงชื่อ)',
          to: 'บันทึกส่วนตัว',
          date: '13 พฤศจิกายน 1979 • 04:40 น.',
          body: [
            'ศพทั้งสี่ไม่มีคราบเขม่าในทางเดินหายใจ แต่ผู้ใหญ่สั่งให้เขียนว่าสำลักควัน ฉันจดสิ่งที่เห็นไว้ที่นี่ เผื่อวันหนึ่งจะมีคนถาม',
            'หมอหนุ่มเซ็นใบมรณบัตรเสร็จก่อนรุ่งสาง แล้วสั่งปิดโลงทั้งหมด',
          ],
          signature: '—',
        }
      ),
    ]
  ),
  sealed(
    'SEAL-03',
    CASE_IDS.c03,
    { type: 'conditional', condition: { type: 'evidence', caseId: CASE_IDS.c03, evidenceIds: ['EV-03-19'] }, accessCode: 'SEAL-03-RD8B', hint: 'ได้รับคำสารภาพของพนักงานขับรถไฟ (EV-03-19)' },
    {
      title: 'รายงานสอบสวนภายในการรถไฟสายเหนือ',
      titleEn: 'Northern Rail Internal Inquiry',
      publisher: 'Northern Rail — Inspectorate',
      publishedDate: '20 พ.ย. 1994',
      summary: 'ผลสอบวินัยกรณีไม่ลงบันทึกการหยุดขบวนที่ Redmire',
      keywords: ['inquiry', 'railway', 'discipline', 'สอบวินัย', 'bonus'],
    },
    [
      page(
        'ผลการสอบสวน',
        fields([
          ['ประเด็น', 'การหยุดขบวน 2210 ที่ KM 38 ไม่ถูกบันทึกในสมุดเดินรถ'],
          ['ข้อค้นพบ', 'พนักงานขับรับว่าถูกขอให้ไม่บันทึกเพื่อรักษาโบนัสตรงเวลา'],
          ['มาตรการ', 'ติดตั้งเครื่องบันทึกความเร็วแบบปิดผนึกในหัวรถจักรทุกคันภายในปี 1995'],
        ])
      ),
    ]
  ),
  sealed(
    'SEAL-05',
    CASE_IDS.c05,
    { type: 'conditional', condition: { type: 'puzzle', caseId: CASE_IDS.c05, puzzleId: 'xref-05-vessel' }, accessCode: 'SEAL-05-HM2Y', hint: 'ไขปริศนาไขว้คดีที่ 05 (ระบุเรือ)' },
    {
      title: 'รายงานการประชุมคณะกรรมการท่าเรือ พ.ย. 1979',
      titleEn: 'Harbour Board Minutes, November 1979',
      publisher: 'Ashford Harbor Authority',
      publishedDate: '15 พ.ย. 1979',
      summary: 'บันทึกการประชุมหลังเพลิงไหม้ — มติเร่งปิดคดี',
      keywords: ['harbour board', 'minutes', '1979', 'การประชุม', 'bonus'],
    },
    [
      page(
        'วาระที่ 3: เหตุเพลิงไหม้โกดัง 7',
        list(
          'ที่ประชุมรับทราบรายงานเจ้าท่าว่าเหตุเกิดจากไฟฟ้าลัดวงจร',
          'กรรมการหนึ่งท่านขอให้ตรวจสินค้าที่ขนลงจากเรือต่างชาติคืนวันเกิดเหตุ — ประธานสั่งให้ "บันทึกเป็นความเห็นส่วนตัว"',
          'มติ: ส่งเรื่องให้ตำรวจโดยไม่ตั้งกรรมการสอบสวนของการท่าเรือ'
        )
      ),
    ]
  ),
  sealed(
    'SEAL-08',
    CASE_IDS.c08,
    {
      type: 'conditional',
      condition: {
        type: 'all',
        conditions: [
          { type: 'evidence', caseId: CASE_IDS.c08, evidenceIds: ['EV-08-13'] },
          { type: 'puzzle', caseId: CASE_IDS.c08, puzzleId: 'puzzle-08-safe' },
        ],
      },
      accessCode: 'SEAL-08-NV6Q',
      hint: 'หลายขั้น: พบทะเบียนศีลจุ่ม (EV-08-13) และเปิดตู้เซฟมรดก',
    },
    {
      title: 'จดหมายส่วนตัวของบาทหลวง 1932',
      titleEn: 'The Parish Priest’s Letter, 1932',
      publisher: 'St. Mary’s Parish',
      publishedDate: '12 พ.ย. 1932',
      summary: 'จดหมายที่บาทหลวงแนบไว้กับทะเบียนศีลจุ่มแต่ไม่เคยส่ง',
      keywords: ['letter', '1932', 'baptism', 'บาทหลวง', 'bonus'],
    },
    [
      page(
        'จดหมายที่ไม่เคยถูกส่ง',
        {
          kind: 'letter',
          from: 'บาทหลวงประจำโบสถ์เซนต์แมรี',
          to: 'ผู้ที่จะเปิดอ่านในวันหน้า',
          date: '12 พฤศจิกายน 1932',
          body: [
            'เด็กชายที่ข้าพเจ้าทำพิธีให้วันนี้จะไม่ได้ใช้นามสกุลของบิดา ตามคำขอของผู้มีอำนาจที่ข้าพเจ้าไม่อาจปฏิเสธ',
            'ข้าพเจ้าบันทึกความจริงไว้ในหมายเหตุของทะเบียน และขอให้พระเจ้าอภัยแก่ทุกคนที่เงียบ',
          ],
          signature: 'บาทหลวงประจำตำบล',
        }
      ),
    ]
  ),
  sealed(
    'SEAL-11',
    CASE_IDS.c11,
    { type: 'password', caseId: CASE_IDS.c11, password: 'SENTINEL', hint: 'รหัสผ่านคือนามแฝงของหนอนบ่อนไส้ฝั่ง Syndicate ที่ถอดได้จากเทเล็กซ์ในคดีที่ 11' },
    {
      title: 'แฟ้มดักฟังสายลับ SENTINEL',
      titleEn: 'Intercepted Mole File: SENTINEL',
      publisher: 'Ashford Police Department — Internal Affairs / Signals Desk',
      publishedDate: '1980–1994',
      summary: 'สรุปไทม์ไลน์การรั่วไหลของข้อมูลจากหนอนบ่อนไส้ฝั่ง Syndicate ตลอด 15 ปี',
      keywords: ['SENTINEL', 'mole', 'intercept', 'หนอนบ่อนไส้', 'bonus'],
    },
    [
      page(
        'บันทึกการติดตามสายลับ SENTINEL',
        stamp('INTERNAL AFFAIRS — EYES ONLY'),
        p('หน่วยตรวจสอบภายในสรุปร่องรอยของหนอนบ่อนไส้ในเครื่องแบบที่ใช้รหัสเรียกขาน "SENTINEL" รับคำสั่งจากเครือข่าย Syndicate ตั้งแต่หลังเหตุไฟไหม้โกดัง 7 ปี 1979'),
        table(
          ['ปี', 'เหตุการณ์ที่ดักฟังและแกะรอยได้'],
          [
            ['1980', 'เปิดบัญชีลับรับเงินรายเดือนรหัส VB-79-SENTINEL หลังช่วยปิดสำนวนโกดัง 7'],
            ['1984', 'เปลี่ยนช่องทางรายงานเป็นเทเล็กซ์เข้ารหัส Vigenère ผ่านสายโรงงานร้าง'],
            ['1994', 'ได้รับคำสั่งจากปลายทางระดับสูงให้เคลียร์ห้องวัตถุพยานก่อนคริสต์มาส'],
          ]
        )
      ),
    ]
  ),
  sealed(
    'SEAL-12',
    CASE_IDS.c12,
    { type: 'conditional', condition: { type: 'case-closed', caseId: CASE_IDS.c12 }, accessCode: 'SEAL-12-OK5U', hint: 'ปิดคดีที่ 12 เพื่อเปิดผนึก' },
    {
      title: 'ปัจฉิมบท: หอจดหมายเหตุแอชฟอร์ดหลังปี 1994',
      titleEn: 'Epilogue: The Ashford Archive after 1994',
      publisher: 'Ashford Historical Society',
      publishedDate: 'มกราคม 1995',
      summary: 'บันทึกของสมาคมประวัติศาสตร์หลังคดีทั้งสิบสองถูกปิด',
      keywords: ['epilogue', '1995', 'ปัจฉิมบท', 'bonus'],
    },
    [
      page(
        'จดหมายถึงสมาชิกสมาคม',
        {
          kind: 'letter',
          from: 'Ashford Historical Society',
          to: 'สมาชิกทุกท่าน',
          date: '10 มกราคม 1995',
          body: [
            'ปีนี้สมาคมจะเปิดหอจดหมายเหตุให้ประชาชนเข้าตรวจเอกสารต้นฉบับได้ทุกวันเสาร์ เอกสารที่เคยถูกผนึกจะทยอยออกแสดงพร้อมคำอธิบาย',
            'เราขอขอบคุณนักสืบทั้งสองที่ทำให้เมืองนี้ได้อ่านประวัติศาสตร์ของตัวเองอีกครั้ง',
          ],
          signature: 'เลขาธิการสมาคม',
        }
      ),
    ]
  ),
];
