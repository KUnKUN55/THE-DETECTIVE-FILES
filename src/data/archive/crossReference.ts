/**
 * 12 ASYMMETRIC CROSS-REFERENCE PUZZLES + 12 UNLOCKED EVIDENCE ITEMS + 12 CULPRIT REACTIONS.
 *
 * Each puzzle requires combining live field evidence (Player A / in-game) with external
 * reference records from the Ashford Almanac & Case Dossiers (Player B / Archive).
 * Answers are derived programmatically from `records.ts` via `solvers.ts`.
 */
import type {
  EvidenceItem,
  EvidencePresentationRule,
  PuzzleDefinition,
} from '../../types/game';
import { CASE_IDS } from './dossiers';
import {
  solveXref01Suture,
  solveXref02Fax,
  solveXref03Crossing,
  solveXref04Licence,
  solveXref05Vessel,
  solveXref06Witness,
  solveXref07Door,
  solveXref08Shelfmark,
  solveXref09Exit,
  solveXref10Forgery,
  solveXref11Sentinel,
  solveXref12Override,
} from './solvers';

export interface CaseCrossReferenceBundle {
  caseId: string;
  culpritId: string;
  puzzle: PuzzleDefinition;
  unlockedEvidence: EvidenceItem;
  culpritReaction: EvidencePresentationRule;
}

export const CROSS_REFERENCE_BUNDLES: CaseCrossReferenceBundle[] = [
  // ─── CASE 01 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c01,
    culpritId: 'crane',
    puzzle: {
      id: 'xref-01-suture',
      title: 'แกะรอยรหัสแคตตาล็อกไหมเย็บแผล (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'ใบเบิกเวชภัณฑ์ในเกม (EV-01-12) ระบุไหม Prolene 2-0 Blue Monofilament ยาว 90 ซม. ด้วยรหัสภายใน "SUT-20B" แต่สมุดส่งของบริษัทจำหน่ายเวชภัณฑ์ในหอจดหมายเหตุบันทึกเฉพาะหมายเลขแคตตาล็อกผู้ผลิต!',
      prompt: 'ระบุหมายเลขแคตตาล็อกผู้ผลิต (4 หลัก) ของไหม Prolene 2-0 สีน้ำเงิน ยาว 90 ซม.:',
      requiredEvidenceIds: ['EV-01-12'],
      correctAnswer: solveXref01Suture(),
      acceptedAliases: ['CAT 8833', 'NO 8833'],
      explanationOnSolve:
        'หมายเลขแคตตาล็อก 8833 คือ Prolene 2-0 สีน้ำเงิน ยาว 90 ซม. แบบไม่มีเข็ม — ซึ่งสมุดกระจายสินค้าของ Ashford Surgical Supply (Dossier 01) ระบุชัดว่าในไตรมาส 4 ปี 1994 จัดส่งให้เฉพาะ AMRL ของ ดร.เครน แห่งเดียวในเมือง!',
      unlocksEvidenceIds: ['EV-01-29'],
      hintSteps: [
        'ให้ผู้วิเคราะห์หอจดหมายเหตุเปิด Almanac เล่ม 13 (Laboratory Reference) เทียบตารางไหมเย็บแผล',
        'กรองแถวที่เป็น Prolene • USP 2-0 • สี Blue • ยาว 90 ซม. (อย่าสับสนกับ 8523 ที่ยาว 75 ซม. หรือ 8832 ที่เป็น 3-0)',
      ],
      crossReference: {
        kind: 'reference-table',
        fieldBriefing: [
          'ตรวจสอบใบเบิกเวชภัณฑ์ EV-01-12 เพื่ออ่านรายละเอียดสเปกไหมเย็บแผลที่ ดร.เครน เบิกไป',
          'แจ้งยี่ห้อ ขนาด USP สี และความยาว (ซม.) ให้ผู้วิเคราะห์หอจดหมายเหตุทราบ',
        ],
        fieldFacts: ['Prolene 2-0 Blue Monofilament Suture (ยาว 90 ซม.)'],
        analystBriefing: [
          'เปิด Almanac เล่ม 13 (Laboratory Reference — ตารางไหมเย็บแผล) เพื่อหาหมายเลขแคตตาล็อกผู้ผลิต',
          'นำหมายเลขที่ได้ไปตรวจต่อใน Dossier 01 (ใบกระจายสินค้า Q4 1994) เพื่อดูว่าส่งให้หน่วยงานใดบ้าง',
        ],
        communication: [
          'ฝั่งภาคสนามบอกคุณสมบัติครบ 4 ข้อ: Prolene / 2-0 / สีน้ำเงิน / ยาว 90 ซม.',
          'ฝั่งหอจดหมายเหตุคัดแยกจากรายการคล้ายกันแล้วแจ้งรหัส 4 หลักพร้อมชื่อผู้รับปลายทางกลับไป',
        ],
        referenceDocumentIds: ['ALM-13', 'DOS-01'],
        archiveFacts: ['8833', 'Ashford Medical Research Laboratory (AMRL)'],
        reasoning: [
          'EV-01-12 ระบุ "Prolene 2-0 Blue Monofilament Suture (ยาว 90 ซม.)"',
          'ตาราง Almanac เล่ม 13 มี Prolene สีน้ำเงิน 3 รุ่น: 8832 (3-0, 90 ซม.), 8833 (2-0, 90 ซม.), 8523 (2-0, 75 ซม.)',
          'รุ่นเดียวที่ตรงครบทุกเงื่อนไขคือหมายเลขแคตตาล็อก 8833 ซึ่ง Dossier 01 ยืนยันว่าส่งให้ AMRL เท่านั้น',
        ],
        validAnswer: solveXref01Suture(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-01-29 ใบกระจายสินค้า Ashford Surgical Supply พิสูจน์ความจำเพาะของไหม 8833!',
        evidenceUnlocked: ['EV-01-29'],
        hints: [
          'เช็กคุณสมบัติไหมทั้ง 4 อย่างใน EV-01-12 แล้วเปิดตารางใน Almanac เล่ม 13',
          'ระวังรหัส 8523 (ยาวแค่ 75 ซม.) และ 8832 (ขนาด 3-0) — ต้องตรงทั้งขนาด 2-0 และความยาว 90 ซม.',
          'รหัสแคตตาล็อกคือ 8833 ซึ่งเป็นล็อตเดียวที่ส่งให้สถาบันวิจัยการแพทย์ AMRL ใน Dossier 01',
        ],
        commonMistakes: [
          { answer: '8523', why: 'เป็น Prolene 2-0 สีน้ำเงินเหมือนกัน แต่ยาว 75 ซม. และส่งให้โรงพยาบาลกลาง ไม่ใช่ 90 ซม.' },
          { answer: '8832', why: 'ยาว 90 ซม. สีน้ำเงินเหมือนกัน แต่ขนาดเป็น 3-0 ไม่ใช่ 2-0' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-01-29',
      code: 'EV-01-29',
      title: 'ใบกระจายสินค้า Ashford Surgical Supply — ล็อต Cat. 8833',
      englishTitle: 'Ashford Surgical Supply Distribution Record (Cat. No. 8833)',
      category: 'documentary',
      template: 'receipt',
      discoveredDate: '11 พ.ย. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'medical-lab',
      locationLabel: 'ฝ่ายคลังเวชภัณฑ์ Ashford Surgical Supply (Cross-Reference)',
      summary: 'ยืนยันว่าไหม Prolene 2-0 สีน้ำเงิน ยาว 90 ซม. (Cat. 8833) ในไตรมาส 4 ปี 1994 ถูกจัดส่งให้ AMRL ของ ดร.เครน เพียงแห่งเดียวในเมืองแอชฟอร์ด!',
      description:
        'เอกสารใบส่งของที่คัดจาก Dossier 01 หลังจับคู่รหัสแคตตาล็อก 8833 กับสเปกในใบเบิก EV-01-12 หักล้างข้ออ้างของ ดร.เครน ที่บอกว่าโรงพยาบาลไหน ๆ ก็ใช้ไหมรุ่นนี้',
      document: {
        headerTitle: 'ASHFORD SURGICAL SUPPLY — DISTRIBUTION VERIFICATION',
        headerSubtitle: 'การตรวจสอบเส้นทางจัดจำหน่ายสินค้า Cat. No. 8833 (Q4 1994)',
        stampText: 'ARCHIVE VERIFIED',
        documentDate: '02 พฤศจิกายน 1994',
        referenceCode: 'ASS-DIST-8833',
        fields: [
          { label: 'หมายเลขแคตตาล็อก', value: '8833 — Prolene 2-0 Blue Monofilament (90 ซม. Ligature Reel)', highlight: true },
          { label: 'ผู้รับสินค้าเพียงรายเดียวในเมือง', value: 'Ashford Medical Research Laboratory (AMRL) — 6 ซอง', suspicious: true },
          { label: 'หมายเหตุหักล้างคำให้การ', value: 'โรงพยาบาลกลางแอชฟอร์ดสั่งเฉพาะรุ่น 8523 (75 ซม. มีเข็ม) และ 8832 (3-0) — ไม่มีโรงพยาบาลอื่นในเมืองมีรุ่น 8833!', suspicious: true },
        ],
      },
      confirmedFacts: [
        'ไหม Prolene 2-0 สีน้ำเงิน ยาว 90 ซม. (Cat. 8833) ถูกส่งให้เฉพาะ AMRL ของ ดร.เครน เพียงแห่งเดียวในเมืองแอชฟอร์ด',
      ],
      uncertainLeads: ['นำใบกระจายสินค้านี้ไปเผชิญหน้ากับ ดร.เครน ในห้องสอบปากคำเพื่อหักล้างข้ออ้างเรื่อง "โรงพยาบาลไหนก็มี"!'],
      relatedCharacterIds: ['crane'],
      relatedLocationIds: ['medical-lab', 'blackwood-mansion'],
      relatedEvidenceIds: ['EV-01-05', 'EV-01-12'],
      internalImportance: 'critical',
      audioCue: 'paper',
    },
    culpritReaction: {
      evidenceId: 'EV-01-29',
      reaction:
        'ใบส่งของรหัส 8833 จาก Ashford Surgical Supply?! ...เดี๋ยวก่อน ผมไม่ได้ตรวจเลขแคตตาล็อกตอนสั่งเบิกนี่ครับ! ถึง AMRL จะเป็นเจ้าเดียวที่สั่งรุ่น 90 ซม. แต่ใครสักคนอาจจะมาหยิบจากคลังสถาบันผมก็ได้... หยุดถามได้แล้ว!',
      demeanorShift: 'นิ่งงัน ใบหน้าตึงเครียดเมื่อข้ออ้างเรื่องไหมเย็บแผลถูกตีตกอย่างสิ้นเชิง',
      exposesContradiction: true,
      contradictionSummary: 'ใบกระจายสินค้า Cat. 8833 พิสูจน์ว่ามีเพียงสถาบันของ ดร.เครน แห่งเดียวที่ถือครองไหมรุ่นเดียวกับที่พบใต้ประตู!',
    },
  },

  // ─── CASE 02 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c02,
    culpritId: 'cole',
    puzzle: {
      id: 'xref-02-fax',
      title: 'แกะรอยเบอร์เครื่องแฟกซ์คืนวันอาทิตย์ (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'บันทึกเครื่องรับแฟกซ์โรงพิมพ์ (EV-02-11) ระบุว่าสำเนาฉบับ B ถูกแฟกซ์จากถนน Exchange เวลา 20:52:33 น. คืนวันอาทิตย์ที่ 13 พ.ย. 1994 — ตรวจสอบสมุดโทรศัพท์หอจดหมายเหตุว่าหมายเลขใดเปิดให้บริการแฟกซ์ในคืนวันอาทิตย์!',
      prompt: 'ระบุหมายเลขโทรศัพท์/โทรสาร (รูปแบบ 042-XXXX) ของร้านบนถนน Exchange Street ที่เปิดส่งแฟกซ์คืนวันอาทิตย์เวลา 20:52 น.:',
      requiredEvidenceIds: ['EV-02-11'],
      correctAnswer: solveXref02Fax(),
      acceptedAliases: ['0426177'],
      explanationOnSolve:
        '042-6177 (Ledger & Quill Copy Centre, 31 Exchange Street) คือร้านแฟกซ์แห่งเดียวบน Exchange Street ที่เปิดวันอาทิตย์ถึง 23:00 น.! ส่วนศูนย์ Ashford Telecom (042-6150) ปิดวันอาทิตย์ และ Exchange Club (042-6109) ปิดรับ 20:00 น.',
      unlocksEvidenceIds: ['EV-02-22'],
      hintSteps: [
        'เช็กวันและเวลาใน EV-02-11 (คืนวันอาทิตย์ 13 พ.ย. 1994 เวลา 20:52:33 น. ถนน Exchange)',
        'เปิดสมุดโทรศัพท์ Almanac เล่ม 4 กรองเฉพาะที่อยู่ "Exchange Street" ที่เปิดบริการโทรสารในคืนวันอาทิตย์หลัง 20:00 น.',
      ],
      crossReference: {
        kind: 'phone-lookup',
        fieldBriefing: [
          'อ่านเวลาและสถานที่ต้นทางแฟกซ์ใน EV-02-11 พร้อมตรวจสอบวันในสัปดาห์ของวันที่ 13 พ.ย. 1994 (วันอาทิตย์)',
          'แจ้งเงื่อนไข "ถนน Exchange Street • คืนวันอาทิตย์ • เวลา 20:52 น." ให้ผู้วิเคราะห์หอจดหมายเหตุ',
        ],
        fieldFacts: ['20:52:33', 'ถนน Exchange'],
        analystBriefing: [
          'เปิด Almanac เล่ม 4 (Telephone Directory) ดูรายชื่อเลขหมายย่าน Exchange Street และอ่านบันทึกเทคนิคใน Dossier 02',
          'คัดออกทั้งศูนย์ที่ปิดวันอาทิตย์, สโมสรที่ปิดรับ 20:00 น. และซอย Exchange Row ที่ไม่ใช่ถนนใหญ่ Exchange Street',
        ],
        communication: [
          'ฝั่งภาคสนามแจ้งวัน-เวลา (อาทิตย์ 20:52) และชื่อถนน (Exchange)',
          'ฝั่งหอจดหมายเหตุตรวจสอบเวลาเปิดทำการในสมุดโทรศัพท์แล้วส่งเบอร์ที่ตรงเงื่อนไขเพียงเบอร์เดียวกลับไป',
        ],
        referenceDocumentIds: ['ALM-04', 'DOS-02'],
        archiveFacts: ['042-6177', 'Ledger & Quill Copy Centre', 'ปิดวันอาทิตย์'],
        reasoning: [
          'EV-02-11 ยืนยันการส่งแฟกซ์เวลา 20:52:33 น. วันอาทิตย์ที่ 13 พ.ย. จากถนน Exchange',
          'Almanac เล่ม 4 มีเบอร์แฟกซ์บน Exchange Street 3 แห่ง: 042-6109 (ปิด 20:00), 042-6150 (ปิดวันอาทิตย์), 042-6177 (เปิดทุกวัน 07:00–23:00 รวมวันอาทิตย์)',
          'ดังนั้นต้นทางแฟกซ์คือ 042-6177 (Ledger & Quill Copy Centre)',
        ],
        validAnswer: solveXref02Fax(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-02-22 สมุดลงทะเบียนส่งแฟกซ์ของร้าน Ledger & Quill!',
        evidenceUnlocked: ['EV-02-22'],
        hints: [
          'เช็กวันในสัปดาห์ของคืนเกิดเหตุ 13 พ.ย. 1994 (วันอาทิตย์) และเวลา 20:52 น.',
          'เปิด Almanac เล่ม 4 ตรวจดูหมายเหตุเวลาทำการของเบอร์ 042-6109, 042-6150 และ 042-6177',
          'คำตอบคือ 042-6177 (Ledger & Quill Copy Centre) แห่งเดียวที่เปิดรับแฟกซ์คืนวันอาทิตย์ตอน 20:52 น.',
        ],
        commonMistakes: [
          { answer: '042-6150', why: 'Ashford Telecom Public Fax Bureau ปิดทำการทุกวันอาทิตย์' },
          { answer: '042-6109', why: 'Exchange Club ปิดรับเอกสารตั้งแต่ 20:00 น.' },
          { answer: '042-6118', why: 'อยู่ซอย Exchange Row ไม่ใช่ถนนใหญ่ Exchange Street' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-02-22',
      code: 'EV-02-22',
      title: 'สมุดลงทะเบียนส่งแฟกซ์ร้าน Ledger & Quill (042-6177)',
      englishTitle: 'Ledger & Quill Copy Centre Fax Dispatch Log (042-6177)',
      category: 'documentary',
      template: 'receipt',
      discoveredDate: '14 พ.ย. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'financial-district',
      locationLabel: '31 Exchange Street — Ledger & Quill Copy Centre',
      summary: 'บันทึกการส่งแฟกซ์คืนวันอาทิตย์เวลา 20:52 น. ระบุลูกค้าสวมผ้าพันคอสีเทาจ่ายเงินสด ส่ง 2 หน้าไปโรงพิมพ์ Ashford Chronicle โดยไม่ลงชื่อ และมีรอยตราประทับศาลาว่าการเปื้อนมุมใบเสร็จ!',
      description:
        'รายการเคาน์เตอร์ของร้าน Ledger & Quill ที่ตามรอยได้จากเบอร์ 042-6177 พิสูจน์ว่าการส่งสำเนาฉบับ B เกิดขึ้นก่อนที่มาร์กาเร็ต โคล จะเข้าตึกศาลาว่าการตอน 21:12 น. เพียง 20 นาที',
      document: {
        headerTitle: 'LEDGER & QUILL COPY CENTRE — NIGHT DISPATCH LOG',
        headerSubtitle: '31 Exchange Street • Tel/Fax 042-6177',
        stampText: 'ARCHIVE VERIFIED',
        documentDate: '13 พฤศจิกายน 1994',
        referenceCode: 'LQ-FAX-941113',
        fields: [
          { label: 'เวลาส่งออก', value: '20:52:30 น. → ปลายทาง 042-4456 (Ashford Chronicle, 2 หน้า)', highlight: true },
          { label: 'ลักษณะผู้ส่ง', value: 'สุภาพสตรีวัยกลางคน สวมโค้ตเข้มและผ้าพันคอเทา จ่ายเงินสด £2.40 ไม่ระบุชื่อ' },
          { label: 'ข้อสังเกตพนักงาน', value: 'ซองเอกสารที่นำมาวางบนเคาน์เตอร์มีคราบหมึกตราประทับ "ASHFORD CITY HALL" ติดอยู่มุมกระดาษ', suspicious: true },
        ],
      },
      confirmedFacts: [
        'แฟกซ์ฉบับ B ถูกส่งจากร้าน 042-6177 เวลา 20:52 น. โดยผู้ส่งที่ถือซองเอกสารจากศาลาว่าการ ก่อนมาร์กาเร็ต โคล เดินเข้าศาลาว่าการตอน 21:12 น. พอดี',
      ],
      uncertainLeads: ['นำสมุดส่งแฟกซ์นี้ไปจี้ถามมาร์กาเร็ต โคล เพื่อยืนยันเส้นทางคืนวันที่ 13 พ.ย.'],
      relatedCharacterIds: ['cole', 'alice'],
      relatedLocationIds: ['financial-district', 'city-hall'],
      relatedEvidenceIds: ['EV-02-11'],
      internalImportance: 'supporting',
      audioCue: 'paper',
    },
    culpritReaction: {
      evidenceId: 'EV-02-22',
      reaction:
        'ร้าน Ledger & Quill ถนน Exchange?! ใคร ๆ ในศาลาว่าการก็มีซองเอกสารของศาลาว่าการทั้งนั้นแหละค่ะ! คุณจะมากล่าวหาว่าสุภาพสตรีผ้าพันคอเทาคนนั้นคือดิฉันเพียงเพราะเวลาห่างกันยี่สิบนาทีไม่ได้นะ!',
      demeanorShift: 'ชะงักและรีบจัดปกเสื้อ น้ำเสียงแหลมขึ้นอย่างควบคุมอารมณ์ลำบาก',
      exposesContradiction: true,
      contradictionSummary: 'บันทึกส่งแฟกซ์ร้าน Ledger & Quill เชื่อมเวลา 20:52 น. เข้ากับการเดินกลับเข้าศาลาว่าการเวลา 21:12 น. ของมาร์กาเร็ต โคล!',
    },
  },

  // ─── CASE 03 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c03,
    culpritId: 'finch',
    puzzle: {
      id: 'xref-03-crossing',
      title: 'หาขบวนรถไฟที่กั้นรถคนร้าย ณ ทางข้าม Halden (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'คำให้การนายสถานีเวร Redmire (EV-03-17) ระบุว่ารถเก๋งสีดำออกจาก Redmire (KM 38) มุ่งหน้ากลับเข้าเมืองแอชฟอร์ดเวลา 22:52 น. — ใช้แผนที่ระยะทาง (Almanac เล่ม 8) และตารางไม้กั้นทางข้าม Halden Road LC (Dossier 03) หาว่าขบวนรถไฟหมายเลขใดที่ปิดไม้กั้นดักรถคันนี้ไว้!',
      prompt: 'ระบุหมายเลขขบวนรถไฟ (4 หลัก/รหัสขบวน) ที่ปิดไม้กั้นทางข้าม Halden Road LC ขณะรถเก๋งขับมาถึง:',
      requiredEvidenceIds: ['EV-03-17'],
      correctAnswer: solveXref03Crossing(),
      acceptedAliases: ['ขบวน 2237', 'SERVICE 2237'],
      explanationOnSolve:
        'จาก Redmire (KM 38) ถึงทางข้าม Halden Road LC (KM 31) ใช้เวลาขับกลางคืน 8 นาที (22:52 + 8 นาที = 23:00 น.) ซึ่งติดช่วงไม้กั้นปิด 22:57–23:05 น. สำหรับขบวน 2237 (Halden Late Local)! ทำให้คนเฝ้าทางข้ามจดบันทึกเหตุการณ์รถเก๋งสีดำไว้ได้!',
      unlocksEvidenceIds: ['EV-03-23'],
      hintSteps: [
        'เปิด Almanac เล่ม 8 (City Atlas) ดูเวลาขับรถกลางคืนจาก Redmire Siding Lane ไป Halden Road LC แล้วบวกเข้ากับ 22:52 น.',
        'นำเวลาที่มาถึงทางข้าม (23:00 น.) ไปเทียบตารางปิดไม้กั้นใน Dossier 03 เพื่อดูหมายเลขขบวนรถไฟ',
      ],
      crossReference: {
        kind: 'railway-schedule',
        fieldBriefing: [
          'ตรวจสอบเวลาที่รถเก๋งสีดำขับออกจาก Redmire Crossing (KM 38) มุ่งหน้าเข้าเมืองใน EV-03-17',
          'แจ้งเวลาออกเดินทาง (22:52 น.) และเส้นทางกลับเมืองให้ผู้วิเคราะห์หอจดหมายเหตุคำนวณจุดติดไม้กั้น',
        ],
        fieldFacts: ['22:52 น.', 'กลับเข้าเขตเมืองแอชฟอร์ด'],
        analystBriefing: [
          'เปิด Almanac เล่ม 8 ดูระยะเวลาขับรถกลางคืนจาก Redmire Siding Lane (KM 38) ถึง Halden Road LC (KM 31)',
          'นำเวลามาถึงไปเช็กใน Dossier 03 (ตารางปิดไม้กั้น Halden Road LC) เพื่อระบุหมายเลขขบวนรถไฟ',
        ],
        communication: [
          'ฝั่งภาคสนามบอกเวลาออกจาก Redmire (22:52 น.)',
          'ฝั่งหอจดหมายเหตุบวกเวลาเดินทาง 8 นาที (ถึง 23:00 น.) แล้วเทียบช่วงไม้กั้น 22:57–23:05 น. เพื่อส่งเลขขบวนกลับไป',
        ],
        referenceDocumentIds: ['ALM-08', 'DOS-03'],
        archiveFacts: ['8 นาที', '22:57–23:05', '2237'],
        reasoning: [
          'EV-03-17 ยืนยันรถเก๋งออกเดินทางจาก Redmire (KM 38) เวลา 22:52 น.',
          'Almanac เล่ม 8 ระบุถนนเส้นเดียวกลับเมืองต้องข้าม Halden Road LC (KM 31) ใช้เวลาขับกลางคืน 8 นาที → ถึงเวลา 23:00 น.',
          'Dossier 03 ระบุช่วง 22:57–23:05 น. ปิดไม้กั้นให้ขบวน 2237 (Halden Late Local)',
        ],
        validAnswer: solveXref03Crossing(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-03-23 สมุดบันทึกคนเฝ้าทางข้าม Halden Road LC เวลา 23:00–23:05 น.!',
        evidenceUnlocked: ['EV-03-23'],
        hints: [
          'หาเวลาขับรถกลางคืนจาก Redmire ถึง Halden Road LC ใน Almanac เล่ม 8',
          '22:52 น. + 8 นาที = 23:00 น. จากนั้นเช็กตารางไม้กั้นใน Dossier 03',
          'ช่วง 22:57–23:05 น. ไม้กั้นปิดสำหรับขบวน 2237',
        ],
        commonMistakes: [
          { answer: '2210', why: 'ขบวน 2210 ผ่าน Halden ตั้งแต่ 22:41 น. (ก่อนรถออกจาก Redmire)' },
          { answer: 'F417', why: 'ขบวนสินค้าผ่านช่วง 23:20–23:26 น. ซึ่งรถเก๋งขับผ่านไปนานแล้ว' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-03-23',
      code: 'EV-03-23',
      title: 'สมุดจดคนเฝ้าทางข้าม Halden Road LC (23:00–23:05 น.)',
      englishTitle: 'Halden Road Level Crossing Keeper’s Log (23:00–23:05)',
      category: 'testimonial',
      template: 'police-report',
      discoveredDate: '18 พ.ย. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'old-railway-station',
      locationLabel: 'ซุ้มยามทางข้าม Halden Road LC (KM 31)',
      summary: 'พนักงานเฝ้าทางข้ามบันทึกรถเก๋งสีดำไม่มีป้ายทะเบียนหยุดรอไม้กั้นขบวน 2237 เวลา 23:00 น. พร้อมกลิ่นคลอโรฟอร์มและสติกเกอร์อู่รถของพนักงานการรถไฟสายเหนือที่กระจกหลัง!',
      description:
        'สมุดบันทึกประจำจุดทางข้าม KM 31 ที่ขอตรวจย้อนหลังได้เมื่อระบุรอบไม้กั้นขบวน 2237 ยืนยันว่ารถรับตัวบรูคส์มีความเชื่อมโยงภายในกับการรถไฟ',
      document: {
        headerTitle: 'NORTHERN RAIL — HALDEN ROAD LC KEEPER LOG',
        headerSubtitle: 'บันทึกยามทางข้าม KM 31 • รอบไม้กั้นขบวน 2237 (22:57–23:05 น.)',
        stampText: 'ARCHIVE VERIFIED',
        documentDate: '17 พฤศจิกายน 1994',
        referenceCode: 'NR-HLC-2237',
        fields: [
          { label: 'เวลาที่รถมาหยุดรอ', value: '23:00 น. (ติดไม้กั้นขบวน 2237 Halden Late Local นาน 5 นาที)', highlight: true },
          { label: 'ลักษณะรถ', value: 'รถเก๋งซีดานสีดำ ถอดแผ่นป้ายทะเบียนหลัง มีห่อผ้าใบยาววางพาดเบาะหลัง' },
          { label: 'ข้อสังเกตสำคัญ', value: 'มุมกระจกหน้ามีสติกเกอร์ผ่านลานจอดพนักงาน Northern Rail และคนขับตะโกนถามว่า "ขบวน 2210 ของฟินช์วิ่งเลยไปหรือยัง!"', suspicious: true },
        ],
      },
      confirmedFacts: [
        'รถเก๋งที่รับตัวแดเนียล บรูคส์ ติดไม้กั้นขบวน 2237 ตอน 23:00 น. และคนขับรู้จักวอลเตอร์ ฟินช์ โดยตรง!',
      ],
      uncertainLeads: ['นำบันทึกยามทางข้าม Halden ไปซักค้านวอลเตอร์ ฟินช์ ในห้องสอบปากคำ'],
      relatedCharacterIds: ['finch', 'brooks'],
      relatedLocationIds: ['old-railway-station'],
      relatedEvidenceIds: ['EV-03-17'],
      internalImportance: 'critical',
      audioCue: 'paper',
    },
    culpritReaction: {
      evidenceId: 'EV-03-23',
      reaction:
        'สมุดยามทางข้าม Halden ตอนห้าทุ่ม?! คนขับรถบ้านั่นเอ่ยชื่อผมตอนติดไม้กั้นขบวน 2237 งั้นเรอะ?! ...บ้าเอ๊ย! พวกมันสัญญาว่าจะไม่ให้ใครเห็นหน้าแท้ ๆ!',
      demeanorShift: 'เสียอาการอย่างหนัก หลุดปากยอมรับความเชื่อมโยงกับทีมรถเก๋งสีดำ',
      exposesContradiction: true,
      contradictionSummary: 'สมุดยามทางข้าม Halden รอบขบวน 2237 มัดตัววอลเตอร์ ฟินช์ ว่ารู้เห็นเป็นใจกับรถเก๋งลักพาตัว!',
    },
  },

  // ─── CASE 04 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c04,
    culpritId: 'holloway',
    puzzle: {
      id: 'xref-04-licence',
      title: 'ตรวจทะเบียนใบขับขี่ตัวตนปลอม (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'กล้องประตูรั้วสุสาน (EV-04-13) จับรถทะเบียน VHL-940 และใบมรณบัตรเมืองบริสตอล (EV-04-10) ระบุวันเกิดของวิกเตอร์ ฮอลโลเวย์ ตัวจริงคือ 14 มีนาคม 1950 — เทียบทะเบียนรถ (Almanac เล่ม 16) กับทะเบียนใบขับขี่ (Dossier 04) เพื่อระบุเลขใบขับขี่ปลอมของคนร้าย!',
      prompt: 'ระบุหมายเลขใบขับขี่ (รูปแบบ HL-XX-XXXX) ที่ออกให้ผู้สวมรอยชื่อ Victor Holloway:',
      requiredEvidenceIds: ['EV-04-13', 'EV-04-10'],
      correctAnswer: solveXref04Licence(),
      acceptedAliases: ['HL800217'],
      explanationOnSolve:
        'ทะเบียนรถ VHL-940 ใน Almanac เล่ม 16 ระบุที่อยู่ The Quay House, Harbour Road ซึ่งในทะเบียนใบขับขี่ Dossier 04 ตรงกับเลขใบขับขี่ HL-80-0217 (เกิด 14/03/1950 ออกวันที่ 11 ก.พ. 1980 — หลังเหตุไฟไหม้โกดัง 7 เพียง 3 เดือน!)',
      unlocksEvidenceIds: ['EV-04-22'],
      hintSteps: [
        'ค้นป้ายทะเบียน VHL-940 ใน Almanac เล่ม 16 (ระวังอย่าสับสนกับ VHL-904 หรือ VLH-940!) เพื่อดูที่อยู่จริง',
        'นำชื่อ + ที่อยู่ + วันเกิด 14/03/1950 ไปจับคู่ในทะเบียนใบขับขี่ของ Dossier 04',
      ],
      crossReference: {
        kind: 'identity-verification',
        fieldBriefing: [
          'ตรวจสอบทะเบียนรถของฮอลโลเวย์จากกล้องสุสาน (EV-04-13: VHL-940) และวันเกิดผู้ตายตัวจริงจากบริสตอล (EV-04-10: 14 มี.ค. 1950)',
          'แจ้งป้ายทะเบียนและวันเกิดให้ผู้วิเคราะห์หอจดหมายเหตุตรวจเทียบทะเบียนขนส่ง',
        ],
        fieldFacts: ['VHL-940', '14 มีนาคม 1950'],
        analystBriefing: [
          'เปิด Almanac เล่ม 16 (Transportation Records) หาเจ้าของและที่อยู่ของรถทะเบียน VHL-940',
          'เปิด Dossier 04 (Identity Registry) คัดแยกจากชื่อซ้ำ Victor Holloway ปี 1938 เพื่อดึงเลขใบขับขี่ที่ตรงทั้งที่อยู่และวันเกิด',
        ],
        communication: [
          'ฝั่งภาคสนามยืนยันทะเบียน VHL-940 และวันเกิด 14/03/1950',
          'ฝั่งหอจดหมายเหตุแยก Victor Holloway สองคนด้วยที่อยู่ The Quay House และส่งเลขใบขับขี่ HL-80-0217 กลับไป',
        ],
        referenceDocumentIds: ['ALM-16', 'DOS-04'],
        archiveFacts: ['The Quay House, Harbour Road', 'HL-80-0217', '14/03/1950'],
        reasoning: [
          'EV-04-13 ระบุทะเบียน VHL-940 → Almanac เล่ม 16 ระบุผู้ครอบครอง Victor Holloway, The Quay House, Harbour Road',
          'Dossier 04 มี Victor Holloway 2 รายการ: HL-71-0098 (เกิด 1938, เสียชีวิต 1990) กับ HL-80-0217 (เกิด 14/03/1950, ที่อยู่ The Quay House)',
          'ใบขับขี่ของคนร้ายคือ HL-80-0217 ออกเมื่อกุมภาพันธ์ 1980 โดยใช้ใบเกิดของคนตายเมืองบริสตอล',
        ],
        validAnswer: solveXref04Licence(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-04-22 แบบคำขอใบขับขี่ปี 1980 เผยร่องรอยการสร้างตัวตนปลอมหลังไฟไหม้โกดัง 7!',
        evidenceUnlocked: ['EV-04-22'],
        hints: [
          'ตรวจทะเบียนรถ VHL-940 ใน Almanac เล่ม 16 (อย่าอ่านสลับเป็น VHL-904)',
          'นำที่อยู่ The Quay House และวันเกิด 14/03/1950 ไปจับคู่ใน Dossier 04',
          'เลขใบขับขี่ที่ตรงคือ HL-80-0217 (ออกเมื่อ 11 ก.พ. 1980)',
        ],
        commonMistakes: [
          { answer: 'HL-71-0098', why: 'เป็นคนละคน (เกิดปี 1938 และเสียชีวิตปี 1990) ไม่ตรงกับวันเกิด 14/03/1950' },
          { answer: 'HL-83-1172', why: 'เป็นของ Vincent Holloway รถทะเบียน VHL-904 ไม่ใช่ VHL-940' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-04-22',
      code: 'EV-04-22',
      title: 'แบบคำขอออกใบขับขี่ปี 1980 (เลขที่ HL-80-0217)',
      englishTitle: '1980 Driving Licence Application File (HL-80-0217)',
      category: 'documentary',
      template: 'legal-codicil',
      discoveredDate: '22 พ.ย. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'city-archives',
      locationLabel: 'ฝ่ายทะเบียนยานพาหนะแอชฟอร์ด (Cross-Reference)',
      summary: 'คำขอออกใบขับขี่ลงวันที่ 11 ก.พ. 1980 (หลังไฟไหม้โกดัง 7 เพียง 3 เดือน!) ใช้สำเนาใบเกิดของคนตายเมืองบริสตอล และมีทนายนอมินี Harrow & Pell เป็นผู้รับรองลายมือชื่อ!',
      description:
        'แฟ้มคำขอต้นฉบับที่ดึงออกมาได้ด้วยเลขทะเบียน HL-80-0217 แสดงให้เห็นช่วงเวลาการถือกำเนิดตัวตนปลอมหลังคืนวันที่ 12 พ.ย. 1979 อย่างชัดเจน',
      document: {
        headerTitle: 'ASHFORD VEHICLE LICENSING — APPLICATION ARCHIVE',
        headerSubtitle: 'คำขอออกใบขับขี่ครั้งแรก เลขที่ HL-80-0217',
        stampText: 'ARCHIVE VERIFIED',
        documentDate: '11 กุมภาพันธ์ 1980',
        referenceCode: 'AVL-APP-800217',
        fields: [
          { label: 'ผู้ยื่นคำขอ', value: 'Victor Holloway (อ้างวันเกิด 14/03/1950)' },
          { label: 'เอกสารแสดงตนที่ยื่น', value: 'สำเนาใบเกิดเมืองบริสตอล BRS-BTH-50-0314 (เจ้าของตัวจริงตายตั้งแต่ปี 1974!)', suspicious: true },
          { label: 'ผู้รับรองตัวตน', value: 'สำนักงานทนายความ Harrow & Pell (นอมินีกลุ่ม Vespera) — ยื่นคำขอเพียง 91 วันหลังไฟไหม้โกดัง 7!', suspicious: true },
        ],
      },
      confirmedFacts: [
        'ตัวตน "วิกเตอร์ ฮอลโลเวย์" ถูกสร้างขึ้นอย่างเร่งด่วนในเดือน ก.พ. 1980 หลังเหตุไฟไหม้โกดัง 7 เพียง 3 เดือน โดยทนายนอมินีของกลุ่ม Vespera',
      ],
      uncertainLeads: ['นำแฟ้มคำขอปี 1980 ไปเผชิญหน้ากับ วิกเตอร์ ฮอลโลเวย์ ในห้องสอบปากคำ'],
      relatedCharacterIds: ['holloway'],
      relatedLocationIds: ['city-archives', 'st-marys-church'],
      relatedEvidenceIds: ['EV-04-10', 'EV-04-13'],
      internalImportance: 'critical',
      audioCue: 'paper',
    },
    culpritReaction: {
      evidenceId: 'EV-04-22',
      reaction:
        'แฟ้มคำขอใบขับขี่ HL-80-0217... พวกคุณขุดไปถึงเดือนกุมภาพันธ์ปี 1980 เลยหรือ?! Harrow & Pell บอกว่าทำลายสำเนาคำขอพวกนั้นไปหมดแล้ว... พอได้แล้ว!',
      demeanorShift: 'นิ่งเงียบไปชั่วครู่ ดวงตาไหววูบเมื่อช่วงเวลาหลังไฟไหม้ปี 1979 ถูกเปิดโปง',
      exposesContradiction: true,
      contradictionSummary: 'แฟ้มคำขอใบขับขี่ HL-80-0217 พิสูจน์ว่าตัวตนปลอมถูกสร้างขึ้นหลังเหตุไฟไหม้โกดัง 7 เพียง 3 เดือนโดยทนายกลุ่ม Vespera!',
    },
  },

  // ─── CASE 05 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c05,
    culpritId: 'grayson',
    puzzle: {
      id: 'xref-05-vessel',
      title: 'ระบุ Call Sign เรือลักลอบขนสารพิษคืนปี 1979 (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'สมุดเทียบท่า Berth 7 (EV-05-08) ระบุเรือ MV Vespera ธงปานามาเข้าเทียบท่าเวลา 18:30 น. คืนวันที่ 12 พ.ย. 1979 โดยไม่ระบุเจ้าของ — ตรวจสอบคอลัมน์ข่าวเรือเข้า-ออกใน Dossier 05 และทะเบียนเรือต่างชาติ (Almanac เล่ม 6) เพื่อหา Call Sign ของเรือลำนี้!',
      prompt: 'ระบุรหัส Call Sign ของเรือ MV Vespera ที่เทียบท่า Berth 7 เวลา 18:30 น. วันที่ 12 พ.ย. 1979:',
      requiredEvidenceIds: ['EV-05-08'],
      correctAnswer: solveXref05Vessel(),
      acceptedAliases: ['HP7731'],
      explanationOnSolve:
        'HP-7731 คือ Call Sign ของเรือ MV Vespera ที่เข้าเทียบท่า Berth 7 เวลา 18:30 น. คืนวันที่ 12 พ.ย. 1979 ซึ่งทะเบียนเรือใน Almanac เล่ม 6 ระบุเจ้าของคือ Vespera Shipping S.A. และตัวแทนท้องถิ่นคือ "S.G. Harbor Trust" (อักษรย่อของ Silas Grayson!)',
      unlocksEvidenceIds: ['EV-05-23'],
      hintSteps: [
        'แจ้งชื่อเรือ วันที่ เวลาเข้า และท่าเทียบเรือจาก EV-05-08 (MV Vespera, 12 พ.ย. 1979, Berth 7, 18:30 น.) ให้ผู้วิเคราะห์หอจดหมายเหตุ',
        'ตรวจคอลัมน์ Shipping Intelligence ใน Dossier 05 (ระวังเรือชื่อคล้ายกัน: MV Vesper และ MV Vespera II)',
      ],
      crossReference: {
        kind: 'historical-cross-reference',
        fieldBriefing: [
          'ตรวจสอบบันทึกเทียบท่า EV-05-08 เพื่อดูชื่อเรือ วันที่ เวลาเข้า และหมายเลขท่าเทียบเรือ',
          'แจ้งข้อมูล MV Vespera / 12 พ.ย. 1979 / Berth 7 / 18:30 น. ให้ผู้วิเคราะห์หอจดหมายเหตุ',
        ],
        fieldFacts: ['MV Vespera', '18:30 น.', 'Berth 7'],
        analystBriefing: [
          'เปิด Dossier 05 (Shipping Intelligence พ.ย. 1979) หารหัส Call Sign ของเรือที่ตรงทั้งชื่อ วันที่ และ Berth 7',
          'นำ Call Sign ไปเปิดดูเจ้าของและตัวแทนท้องถิ่นใน Almanac เล่ม 6 (Port & Shipping Registry)',
        ],
        communication: [
          'ฝั่งภาคสนามแจ้งชื่อเรือ MV Vespera, Berth 7, เข้า 18:30 น. วันที่ 12 พ.ย. 1979',
          'ฝั่งหอจดหมายเหตุแยกออกจาก MV Vesper และ MV Vespera II แล้วส่ง Call Sign พร้อมชื่อตัวแทนกลับไป',
        ],
        referenceDocumentIds: ['DOS-05', 'ALM-06'],
        archiveFacts: ['HP-7731', 'Vespera Shipping S.A.', 'S.G. Harbor Trust'],
        reasoning: [
          'EV-05-08 ระบุ MV Vespera เข้า Berth 7 เวลา 18:30 น. วันที่ 12 พ.ย. 1979',
          'Dossier 05 มีเรือชื่อคล้ายกัน 3 ลำ: MV Vesper (GVSP, Berth 2), MV Vespera (HP-7731, Berth 7), MV Vespera II (HP-7790, 14 พ.ย.)',
          'Call Sign คือ HP-7731 และ Almanac เล่ม 6 เผยตัวแทนคือ S.G. Harbor Trust ของไซลาส เกรย์สัน',
        ],
        validAnswer: solveXref05Vessel(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-05-23 ทะเบียนเรือ HP-7731 เปิดโปง S.G. Harbor Trust!',
        evidenceUnlocked: ['EV-05-23'],
        hints: [
          'เปิดคอลัมน์ Shipping Intelligence ใน Dossier 05 เพื่อเทียบชื่อเรือและท่าเทียบเรือ',
          'อย่าสับสนกับ MV Vesper (GVSP ที่ Berth 2) หรือ MV Vespera II (HP-7790 ที่เข้าวันที่ 14 พ.ย.)',
          'Call Sign ของ MV Vespera คือ HP-7731',
        ],
        commonMistakes: [
          { answer: 'GVSP', why: 'เป็น Call Sign ของเรือถ่านหิน MV Vesper ที่เทียบ Berth 2 ตอน 09:40 น.' },
          { answer: 'HP-7790', why: 'เป็นเรือ MV Vespera II ที่เข้าท่าวันที่ 14 พ.ย. หลังเพลิงไหม้ไปแล้ว' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-05-23',
      code: 'EV-05-23',
      title: 'ทะเบียนเรือต่างชาติ Call Sign HP-7731 (S.G. Harbor Trust)',
      englishTitle: 'Port of Ashford Foreign Vessel Registration (HP-7731)',
      category: 'documentary',
      template: 'ledger',
      discoveredDate: '26 พ.ย. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'old-harbor',
      locationLabel: 'ทะเบียนการท่าเรือแอชฟอร์ด (Cross-Reference)',
      summary: 'ทะเบียนเรือ HP-7731 (MV Vespera) ระบุเจ้าของคือ Vespera Shipping S.A. (ปานามา) และตัวแทนท้องถิ่นผู้รับตู้สินค้าเคมี #42 คือ "S.G. Harbor Trust" — บริษัทนอมินีของกัปตันไซลาส เกรย์สัน!',
      description:
        'หลักฐานการเดินเรือที่พิสูจน์ว่ากัปตันเกรย์สันไม่ได้แค่ "ละเลยศุลกากร" แต่เป็นตัวแทนรับสินค้าเถื่อนของเรือ MV Vespera เองตั้งแต่แรก',
      document: {
        headerTitle: 'PORT OF ASHFORD — FOREIGN VESSEL REGISTRATION',
        headerSubtitle: 'Call Sign: HP-7731 • MV Vespera (Panama)',
        stampText: 'ARCHIVE VERIFIED',
        documentDate: 'พฤศจิกายน 1979',
        referenceCode: 'POA-REG-HP7731',
        fields: [
          { label: 'Call Sign / ชื่อเรือ', value: 'HP-7731 — MV Vespera (ธงปานามา)', highlight: true },
          { label: 'เจ้าของเรือจดทะเบียน', value: 'Vespera Shipping S.A. (Panama City) — ก่อนตั้ง Vespera Maritime Trust ในปี 1980' },
          { label: 'ตัวแทนรับสินค้าท้องถิ่น', value: 'S.G. Harbor Trust (ผู้ลงนามรับตู้ #42: Silas Grayson — เจ้าท่าแอชฟอร์ด!)', suspicious: true },
        ],
      },
      confirmedFacts: [
        'เรือ MV Vespera (HP-7731) เป็นของ Vespera Shipping S.A. โดยมี S.G. Harbor Trust ของกัปตันไซลาส เกรย์สัน เป็นตัวแทนรับตู้เคมี #42 เอง!',
      ],
      uncertainLeads: ['นำทะเบียนเรือ HP-7731 ไปเผชิญหน้ากัปตันเกรย์สัน และเปิดผนึก SEAL-05 ในหอจดหมายเหตุ!'],
      relatedCharacterIds: ['grayson', 'arthurVance'],
      relatedLocationIds: ['old-harbor', 'westbridge-prison'],
      relatedEvidenceIds: ['EV-05-08'],
      internalImportance: 'critical',
      audioCue: 'paper',
    },
    culpritReaction: {
      evidenceId: 'EV-05-23',
      reaction:
        'HP-7731 กับ S.G. Harbor Trust?! ไอ้เอกสารปานามานั่นมันควรจมไปพร้อมคดีปี 80 แล้วไม่ใช่เรอะ! ...ใช่ ฉันรับเงินขนตู้ #42 เข้าโกดัง 7 เอง เพราะพวกมันบอกว่าแค่สารทำละลายอุตสาหกรรม ใครจะไปรู้ว่าถังมันจะรั่วฆ่าคนงาน!',
      demeanorShift: 'ทุบโต๊ะอย่างเดือดดาลและสิ้นหวัง ยอมรับว่าตนคือตัวแทน S.G. Harbor Trust',
      exposesContradiction: true,
      contradictionSummary: 'ทะเบียนเรือ HP-7731 เปิดโปงว่ากัปตันเกรย์สันคือผู้รับสินค้าเถื่อน S.G. Harbor Trust เอง!',
    },
  },

  // ─── CASE 06 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c06,
    culpritId: 'redmond',
    puzzle: {
      id: 'xref-06-witness',
      title: 'ระบุห้องพยานที่ได้ยินเสียงทำร้ายเวลาจริง (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'บันทึกมอเตอร์ลิฟต์ (EV-06-06) และรายงาน ICU (EV-06-15) ยืนยันว่าเหตุทำร้ายในห้อง 504 เกิดขึ้นช่วงเวลา 22:15–22:22 น. คืนวันอังคารที่ 29 พ.ย. 1994 — แต่แขกชั้น 5 ใน Dossier 06 ต่างอ้างอิงเวลาด้วยรายการวิทยุหรือเสียงระฆัง! เทียบกับผังวิทยุ Radio Ashford (Almanac เล่ม 9) เพื่อหาว่าพยานห้องใดได้ยินวินาทีลงมือจริง!',
      prompt: 'ระบุหมายเลขห้องพักชั้น 5 (ตัวเลข 3 หลัก) ของพยานที่ได้ยินเสียงทำร้ายในช่วง 22:15–22:22 น.:',
      requiredEvidenceIds: ['EV-06-06', 'EV-06-15'],
      correctAnswer: solveXref06Witness(),
      acceptedAliases: ['ห้อง 503', 'ROOM 503'],
      explanationOnSolve:
        'คืนวันที่ 29 พ.ย. 1994 เป็นวันอังคาร (วันธรรมดา) — Almanac เล่ม 9 ระบุว่ารายการ Late Harbour Forecast วันจันทร์–ศุกร์ ออกอากาศเวลา 22:18 น. พอดีช่วงเหตุทำร้าย 22:15–22:22 น.! ซึ่งตรงกับคำให้การของแขกห้อง 503 (Mr. T. Okafor)!',
      unlocksEvidenceIds: ['EV-06-22'],
      hintSteps: [
        'ดูช่วงเวลาบาดเจ็บจริงจาก EV-06-06/EV-06-15 (22:15–22:22 น. คืนวันอังคารที่ 29 พ.ย. 1994)',
        'เปิด Dossier 06 อ่านจุดอ้างอิงเวลาของแขกแต่ละห้อง แล้วแปลงเป็นเวลาจริงด้วยผังออกอากาศ Radio Ashford ใน Almanac เล่ม 9',
      ],
      crossReference: {
        kind: 'timeline-reconstruction',
        fieldBriefing: [
          'ตรวจสอบช่วงเวลาเกิดเหตุจริงจากบันทึกกลไกลิฟต์ EV-06-06 (22:14–22:23 น.) และรายงาน ICU EV-06-15 (22:15–22:22 น.)',
          'แจ้งช่วงเวลา "22:15–22:22 น. คืนวันอังคาร" ให้ผู้วิเคราะห์หอจดหมายเหตุเทียบคำให้การแขกชั้น 5',
        ],
        fieldFacts: ['22:14 น.', '22:23 น.', '22:15–22:22 น.'],
        analystBriefing: [
          'เปิด Dossier 06 (Witness Archive — แขกชั้น 5) ดูจุดอ้างอิงเวลาที่พยานแต่ละห้องเล่า',
          'เปิด Almanac เล่ม 9 (Weather & Radio Ashford) แปลงรายการวิทยุ "Late Harbour Forecast (จันทร์–ศุกร์)" เป็นเวลา 22:18 น.',
        ],
        communication: [
          'ฝั่งภาคสนามยืนยันเหตุเกิดช่วง 22:15–22:22 น. ของคืนวันอังคาร',
          'ฝั่งหอจดหมายเหตุจับคู่เวลา 22:18 น. กับแขกห้อง 503 ที่ได้ยินเสียงกระแทกผนังและเสียงร้องสั้น ๆ',
        ],
        referenceDocumentIds: ['DOS-06', 'ALM-09'],
        archiveFacts: ['Late Harbour Forecast', '22:18', '503'],
        reasoning: [
          'EV-06-06 + EV-06-15 จำกัดเวลาลงมือจริงไว้ที่ 22:15–22:22 น. คืนวันอังคารที่ 29 พ.ย.',
          'Dossier 06: ห้อง 501 อ้างข่าว 22:00 น. (ก่อนเกิดเหตุ), ห้อง 506 อ้างเสียงระฆังครึ่งชั่วโมง 22:30 น. (หลังเกิดเหตุ), ห้อง 503 อ้าง Late Harbour Forecast',
          'Almanac เล่ม 9 ระบุ Late Harbour Forecast วันจันทร์–ศุกร์ออกอากาศ 22:18 น. → ตรงกับห้อง 503 เป๊ะ!',
        ],
        validAnswer: solveXref06Witness(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-06-22 คำให้การเพิ่มเติมของนายที. โอกาฟอร์ แขกห้อง 503!',
        evidenceUnlocked: ['EV-06-22'],
        hints: [
          'เช็กวันในสัปดาห์ของ 29 พ.ย. 1994 (วันอังคาร) และช่วงเวลาบาดเจ็บจริง 22:15–22:22 น.',
          'แปลงจุดอ้างอิงของห้อง 501, 503, 506 ด้วยตารางออกอากาศ Radio Ashford ใน Almanac เล่ม 9',
          'Late Harbour Forecast วันอังคารออกอากาศ 22:18 น. ตรงกับแขกห้อง 503',
        ],
        commonMistakes: [
          { answer: '501', why: 'แขกห้อง 501 ได้ยินตอนข่าวค่ำ 22:00 น. ก่อนคนร้ายขึ้นลิฟต์ตอน 22:14 น.' },
          { answer: '506', why: 'แขกห้อง 506 ได้ยินหลัง 22:30 น. ซึ่งเป็นช่วงที่มีคนพบร่างแล้ว' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-06-22',
      code: 'EV-06-22',
      title: 'คำให้การเพิ่มเติมของนายที. โอกาฟอร์ (ห้อง 503)',
      englishTitle: 'Supplementary Statement — Mr. T. Okafor (Room 503)',
      category: 'testimonial',
      template: 'police-report',
      discoveredDate: '30 พ.ย. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'riverside-hotel',
      locationLabel: 'ห้อง 503 โรงแรมริเวอร์ไซด์ (Cross-Reference)',
      summary: 'แขกห้อง 503 ที่อยู่ติดผนังห้อง 504 ยืนยันว่าตอน 22:18 น. (Late Harbour Forecast) ได้ยินเสียงกระแทกหนัก ตามด้วยเสียงผู้จัดการกะดึกสั่งขู่ และเห็นชายสูทกรมท่าเดินเข้าประตูบริการตอน 22:22 น.!',
      description:
        'คำให้การเจาะจงหลังระบุตัวพยานได้จากช่วงเวลา 22:18 น. ยืนยันทั้งเวลาเกิดเหตุจริงและตัวตนผู้ก่อเหตุอย่างชัดเจน',
      document: {
        headerTitle: 'WITNESS FOLLOW-UP STATEMENT — ROOM 503',
        headerSubtitle: 'Mr. T. Okafor • คืนวันอังคารที่ 29 พฤศจิกายน 1994',
        stampText: 'ARCHIVE VERIFIED',
        documentDate: '30 พฤศจิกายน 1994',
        referenceCode: 'RSH-W503-0622',
        fields: [
          { label: 'เวลาที่ยืนยันได้', value: '22:18 น. (ตรงกับสัญญาณเสียงรายการ Late Harbour Forecast ทาง Radio Ashford)', highlight: true },
          { label: 'เสียงที่ได้ยินผ่านผนังห้อง 504', value: 'เสียงร่างล้มกระแทกผนังดังสนั่น ตามด้วยเสียงชายทุ้มพูดว่า "ของพวกนี้ต้องกลับเข้าตู้เซฟเดี๋ยวนี้!"' },
          { label: 'ภาพจากช่องตาแมวเวลา 22:22 น.', value: 'เห็นชายสวมสูทผ้าขนสัตว์สีกรมท่าผูกเนกไทผู้จัดการกะดึก ถือกระเป๋าเอกสารหนังรีบเลี้ยวเข้าประตูลิฟต์บริการ!', suspicious: true },
        ],
      },
      confirmedFacts: [
        'แขกห้อง 503 ยืนยันเสียงทำร้ายเกิดขึ้นเวลา 22:18 น. และเห็นชายชุดสูทผู้จัดการกะดึกถือกระเป๋าเอกสารเดินเข้าลิฟต์บริการตอน 22:22 น.!',
      ],
      uncertainLeads: ['นำคำให้การห้อง 503 ไปเผชิญหน้านิโคลัส เรดมอนด์ ในห้องสอบปากคำ'],
      relatedCharacterIds: ['redmond', 'evelynShaw'],
      relatedLocationIds: ['riverside-hotel'],
      relatedEvidenceIds: ['EV-06-06', 'EV-06-15'],
      internalImportance: 'critical',
      audioCue: 'paper',
    },
    culpritReaction: {
      evidenceId: 'EV-06-22',
      reaction:
        'แขกห้อง 503 มองผ่านตาแมวตอน 22:22 น. งั้นหรือ?! เขาจำผิดคนแน่ ๆ! แสงไฟทางเดินชั้น 5 มันสลัวขนาดนั้นจะเห็นสีสูทได้ยังไง... ผมไม่ขอให้การเพิ่มแล้ว!',
      demeanorShift: 'เหงื่อซึมเต็มหน้าผาก ปฏิเสธด้วยน้ำเสียงสั่นเครือ',
      exposesContradiction: true,
      contradictionSummary: 'คำให้การห้อง 503 เวลา 22:18–22:22 น. ตรงกับบันทึกมอเตอร์ลิฟต์และมัดตัวนิโคลัส เรดมอนด์ ในที่เกิดเหตุ!',
    },
  },

  // ─── CASE 07 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c07,
    culpritId: 'vanderbilt',
    puzzle: {
      id: 'xref-07-door',
      title: 'ระบุรหัสประตูขนย้ายลับชั้น 4 ธนาคาร (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'รายงานร่องรอย (EV-07-07) พบรอยล้อยางรถเข็นรับน้ำหนัก ~85 กก. มุ่งเข้าประตูเหล็กซ่อนหลังตู้เอกสารชั้น 4 — ตรวจสอบตารางประตูชั้น 4 ใน Almanac เล่ม 7 และสัญญาบำรุงรักษาใน Dossier 07 เพื่อระบุรหัสประตูที่รองรับน้ำหนัก 85 กก. ได้!',
      prompt: 'ระบุรหัสประตูชั้น 4 (รูปแบบ D4-XX) ที่ซ่อนหลังตู้เอกสารและสามารถรับน้ำหนัก ~85 กก. ได้:',
      requiredEvidenceIds: ['EV-07-07'],
      correctAnswer: solveXref07Door(),
      acceptedAliases: ['D407'],
      explanationOnSolve:
        'ประตูหลังตู้เอกสารชั้น 4 มี 2 ช่อง: D4-05 เป็นช่องส่งเอกสาร Dumbwaiter กว้างแค่ 45 ซม. รับได้สูงสุด 25 กก. ส่วน D4-07 คือประตูเหล็ก Bullion Service Lift กว้าง 1.2 ม. รับน้ำหนัก 400 กก. เปิดด้วยบัตรผู้อำนวยการเท่านั้น — และ Dossier 07 ระบุว่าเพิ่งซ่อมบำรุงเมื่อ 28 พ.ย. 1994!',
      unlocksEvidenceIds: ['EV-07-23'],
      hintSteps: [
        'สังเกตน้ำหนักที่พบบนรอยล้อยางใน EV-07-07 (~85 กก.) และตำแหน่ง "หลังตู้เอกสารชั้น 4"',
        'เปิด Almanac เล่ม 7 (Building Archive) เปรียบเทียบประตู D4-05 กับ D4-07 ว่าบานใดรับน้ำหนัก 85 กก. ได้',
      ],
      crossReference: {
        kind: 'building-plan',
        fieldBriefing: [
          'ตรวจสอบรายงานร่องรอย EV-07-07 เพื่ออ่านตำแหน่งประตูซ่อนหลังตู้เอกสารชั้น 4 และน้ำหนักบรรทุกรถเข็น (~85 กก.)',
          'แจ้งตำแหน่งและน้ำหนักให้ผู้วิเคราะห์หอจดหมายเหตุเทียบแบบแปลนอาคารธนาคาร',
        ],
        fieldFacts: ['หลังตู้เอกสารชั้น 4', '~85 กก.'],
        analystBriefing: [
          'เปิด Almanac เล่ม 7 (Building Archive — ตารางประตูชั้น 4 ธนาคารแวนเดอร์บิลต์)',
          'เปรียบเทียบ D4-05 (รับได้ 25 กก.) กับ D4-07 (รับได้ 400 กก.) และเช็กรอบบำรุงรักษาใน Dossier 07',
        ],
        communication: [
          'ฝั่งภาคสนามระบุพิกัดหลังตู้เอกสารชั้น 4 และน้ำหนัก ~85 กก.',
          'ฝั่งหอจดหมายเหตุตัดช่อง Dumbwaiter (D4-05) ทิ้งและยืนยันรหัสประตู D4-07 พร้อมบันทึกบำรุงรักษา 28 พ.ย.',
        ],
        referenceDocumentIds: ['ALM-07', 'DOS-07'],
        archiveFacts: ['D4-07', '400 กก.', 'Bullion Service Lift'],
        reasoning: [
          'EV-07-07 ยืนยันประตูซ่อนหลังตู้เอกสารชั้น 4 และรถเข็นบรรทุกน้ำหนัก ~85 กก.',
          'Almanac เล่ม 7 ระบุประตูหลังตู้เอกสารมี 2 บาน: D4-05 (Dumbwaiter 25 กก.) และ D4-07 (Bullion Service Lift 400 กก.)',
          'มีเพียง D4-07 ที่ขนย้ายร่างคนหนัก ~85 กก. ลงโรงรถหุ้มเกราะใต้ดินได้ และ Dossier 07 ยืนยันว่ายังซ่อมบำรุงปกติเมื่อ 28 พ.ย. 1994',
        ],
        validAnswer: solveXref07Door(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-07-23 บันทึกปรับปรุงปี 1961 และใบตรวจบำรุงรักษาประตู D4-07!',
        evidenceUnlocked: ['EV-07-23'],
        hints: [
          'เปิดตารางประตูชั้น 4 ของธนาคารใน Almanac เล่ม 7',
          'เปรียบเทียบช่องหลังตู้เอกสาร D4-05 (รับได้ 25 กก.) กับ D4-07 (รับได้ 400 กก.)',
          'รหัสประตูคือ D4-07 ซึ่งเชื่อมต่อกับ Bullion Service Lift',
        ],
        commonMistakes: [
          { answer: 'D4-05', why: 'เป็นช่องลิฟต์ส่งเอกสารขนาด 45×45 ซม. รับน้ำหนักได้สูงสุดแค่ 25 กก. ใส่คนหนัก 85 กก. ไม่ได้' },
          { answer: 'D4-03', why: 'เป็นประตูบันไดหนีไฟปลายทางเดิน มีสัญญาณเตือนดังเมื่อเปิด ไม่ใช่ประตูหลังตู้เอกสาร' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-07-23',
      code: 'EV-07-23',
      title: 'บันทึกปรับปรุงปี 1961 และใบตรวจเช็กประตู D4-07 (28 พ.ย. 1994)',
      englishTitle: '1961 Renovation Plan & D4-07 Bullion Lift Maintenance Slip',
      category: 'documentary',
      template: 'forensic-report',
      discoveredDate: '4 ธ.ค. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'private-banking',
      locationLabel: 'ฝ่ายวิศวกรรมอาคาร 7 Vault Street (Cross-Reference)',
      summary: 'ใบตรวจเช็กจาก Ashford Lift Co. ลงวันที่ 28 พ.ย. 1994 ยืนยันว่าประตู D4-07 และ Bullion Service Lift ใช้งานได้เต็มระบบ โดยมี ออสวอลด์ แวนเดอร์บิลต์ เป็นผู้ลงนามรับงานเอง!',
      description:
        'หลักฐานหักล้างคำโกหกของแวนเดอร์บิลต์ที่อ้างว่าประตูลิฟต์ขนทองคำถูกปิดตายไปตั้งแต่ยุคสงครามโลก',
      document: {
        headerTitle: 'ASHFORD LIFT CO. — SERVICE CERTIFICATION (DOOR D4-07)',
        headerSubtitle: '7 Vault Street • Bullion Service Lift (400 kg)',
        stampText: 'ARCHIVE VERIFIED',
        documentDate: '28 พฤศจิกายน 1994',
        referenceCode: 'ALC-D407-941128',
        fields: [
          { label: 'รหัสประตู / เส้นทาง', value: 'D4-07 (หลังตู้เอกสาร Records Bay ชั้น 4 → โรงรถหุ้มเกราะชั้นใต้ดิน)', highlight: true },
          { label: 'บันทึกปรับปรุงปี 1961', value: 'ติดตั้งตู้เอกสารล้อเลื่อนบังหน้าประตู D4-07 เพื่อซ่อนเส้นทางขนทองคำจากสายตาพนักงานทั่วไป' },
          { label: 'การบำรุงรักษาล่าสุด', value: '28 พ.ย. 1994 (5 วันก่อนสเตอร์ลิงหายตัว!) — หล่อลื่นรางและทดสอบเครื่องอ่านบัตรผู้อำนวยการผ่าน 100% ลงนามรับงานโดย O. Vanderbilt', suspicious: true },
        ],
      },
      confirmedFacts: [
        'ออสวอลด์ แวนเดอร์บิลต์ ลงนามตรวจรับการบำรุงรักษาประตูลิฟต์ลับ D4-07 เมื่อวันที่ 28 พ.ย. 1994 (5 วันก่อนสเตอร์ลิงหายตัว) หักล้างคำอ้างว่าปิดตายมานาน!',
      ],
      uncertainLeads: ['นำใบตรวจเช็กประตู D4-07 ไปเผชิญหน้าแวนเดอร์บิลต์ในห้องสอบปากคำ'],
      relatedCharacterIds: ['vanderbilt', 'sterling'],
      relatedLocationIds: ['private-banking'],
      relatedEvidenceIds: ['EV-07-07'],
      internalImportance: 'critical',
      audioCue: 'paper',
    },
    culpritReaction: {
      evidenceId: 'EV-07-23',
      reaction:
        'ใบตรวจเช็กประตู D4-07 จาก Ashford Lift Co. วันที่ 28 พฤศจิกายน?! ...ผมแค่สั่งหล่อลื่นตามรอบสัญญาบำรุงรักษาอาคารเก่าเท่านั้นเอง! หยุดโยงเรื่องซ่อมลิฟต์มาใส่ร้ายผู้อำนวยการธนาคารเดี๋ยวนี้!',
      demeanorShift: 'ขบกรามแน่น ใบหน้าแดงก่ำเมื่อคำโกหกว่าลิฟต์ปิดตายพังทลายต่อหน้า',
      exposesContradiction: true,
      contradictionSummary: 'ใบตรวจเช็ก D4-07 วันที่ 28 พ.ย. 1994 หักล้างคำโกหกของแวนเดอร์บิลต์ที่อ้างว่าลิฟต์ขนทองคำปิดตายมานาน!',
    },
  },

  // ─── CASE 08 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c08,
    culpritId: 'vane',
    puzzle: {
      id: 'xref-08-shelfmark',
      title: 'แกะรอยรหัสชั้นเก็บเอกสารที่ถูกแก้ด้วยหมึก 1992 (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'รายงานตรวจหมึก UV (EV-08-19) ระบุว่าข้อ 7 ถูกปลอมด้วยหมึกอนุรักษ์สังเคราะห์สูตรปี 1992 (Archival Carbon-Resin) — เทียบรหัสวัสดุใน Almanac เล่ม 13 กับแค็ตตาล็อกหอจดหมายเหตุตระกูลแบล็กวูด (Dossier 08) เพื่อหา Shelfmark ของเอกสารที่ถูกซ่อมในเดือนธันวาคม 1994!',
      prompt: 'ระบุรหัส Shelfmark (รูปแบบ BFA-X-XX) ของเอกสารที่ถูกซ่อมด้วยหมึกสูตรปี 1992 ก่อนคืนเกิดเหตุ 7 ธ.ค. 1994:',
      requiredEvidenceIds: ['EV-08-19'],
      correctAnswer: solveXref08Shelfmark(),
      acceptedAliases: ['BFA107'],
      explanationOnSolve:
        'Almanac เล่ม 13 ระบุรหัสหมึก Archival Carbon-Resin สูตรปี 1992 คือ "CR-92" — เมื่อตรวจแค็ตตาล็อกใน Dossier 08 พบว่า BFA-1-07 (กฎบัตรผู้ก่อตั้ง 1924 แผ่นที่ 2) ถูก A. Vane ซ่อมด้วย CR-92 เมื่อวันที่ 5 ธ.ค. 1994 (2 วันก่อนเกิดเหตุ)!',
      unlocksEvidenceIds: ['EV-08-23'],
      hintSteps: [
        'หาโค้ดรหัสวัสดุของ "Archival Carbon-Resin (1992 formula)" ใน Almanac เล่ม 13 (รหัส CR-92)',
        'ค้นหารายการใน Dossier 08 ที่ใช้ CR-92 ในปี 1994 (อย่าสับสนกับ BFA-2-11 ที่ซ่อมปี 1993 หรือ BFA-4-12 ที่ใช้ CR-88)',
      ],
      crossReference: {
        kind: 'archive-catalog-search',
        fieldBriefing: [
          'อ่านชนิดหมึกปลอมแปลงจากรายงาน UV ของ ดร.โฮลต์ (EV-08-19: หมึกอนุรักษ์สังเคราะห์สูตร 1992 Archival Carbon-Resin)',
          'แจ้งชื่อหมึกและวันเกิดเหตุ (7 ธ.ค. 1994) ให้ผู้วิเคราะห์หอจดหมายเหตุค้นแค็ตตาล็อกตระกูล',
        ],
        fieldFacts: ['Archival Carbon-Resin', '1992'],
        analystBriefing: [
          'เปิด Almanac เล่ม 13 แปลงชื่อ "Archival Carbon-Resin (1992 formula)" เป็นรหัสวัสดุ (CR-92)',
          'เปิด Dossier 08 (Blackwood Family Archive Shelf Catalogue) หา Shelfmark ที่ลงบันทึกใช้ CR-92 ก่อน 7 ธ.ค. 1994',
        ],
        communication: [
          'ฝั่งภาคสนามระบุชนิดหมึก Archival Carbon-Resin สูตร 1992',
          'ฝั่งหอจดหมายเหตุหารหัส CR-92 ในเล่ม 13 แล้วจับคู่กับรายการซ่อมวันที่ 5 ธ.ค. 1994 ใน Dossier 08',
        ],
        referenceDocumentIds: ['ALM-13', 'DOS-08'],
        archiveFacts: ['CR-92', 'BFA-1-07', '5 ธ.ค. 1994'],
        reasoning: [
          'EV-08-19 ระบุหมึกปลอมแปลงคือ Archival Carbon-Resin สูตร 1992',
          'Almanac เล่ม 13 ระบุรหัสวัสดุคือ CR-92 (ต่างจาก CR-88 ของปี 1988)',
          'Dossier 08 มีรายการใช้ CR-92 2 รายการ: BFA-2-11 (ซ่อม ก.ค. 1993) และ BFA-1-07 (กฎบัตร 1924 แผ่นที่ 2 — ซ่อม 5 ธ.ค. 1994 โดย A. Vane)',
        ],
        validAnswer: solveXref08Shelfmark(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-08-23 ใบเบิกซ่อมเอกสาร BFA-1-07 ลงนาม A. Vane วันที่ 5 ธ.ค. 1994!',
        evidenceUnlocked: ['EV-08-23'],
        hints: [
          'แปลงชื่อหมึก Archival Carbon-Resin (1992) เป็นรหัสย่อใน Almanac เล่ม 13 (CR-92)',
          'เทียบรายการใน Dossier 08 ระหว่าง BFA-1-07 (CR-92, 5 ธ.ค. 1994), BFA-2-11 (CR-92, 1993) และ BFA-4-12 (CR-88)',
          'รหัส Shelfmark ที่ตรงคือ BFA-1-07',
        ],
        commonMistakes: [
          { answer: 'BFA-2-11', why: 'ใช้ CR-92 เหมือนกันแต่ซ่อมไปตั้งแต่ ก.ค. 1993 และเป็นจดหมายส่วนตัว ไม่ใช่กฎบัตร' },
          { answer: 'BFA-4-12', why: 'ซ่อมวันที่ 6 ธ.ค. 1994 แต่ใช้หมึกสูตรเก่า CR-88 ไม่ใช่ CR-92' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-08-23',
      code: 'EV-08-23',
      title: 'ใบเบิกอนุรักษ์เอกสาร BFA-1-07 ลงนาม A. Vane (5 ธ.ค. 1994)',
      englishTitle: 'Archival Conservation Slip — BFA-1-07 Signed by A. Vane',
      category: 'documentary',
      template: 'receipt',
      discoveredDate: '8 ธ.ค. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'blackwood-mansion',
      locationLabel: 'หอจดหมายเหตุตระกูลแบล็กวูด (Cross-Reference)',
      summary: 'ใบเบิกเอกสารออกจากตู้โชว์เพื่อซ่อมเป็นการส่วนตัวเพียงลำพังวันที่ 5 ธ.ค. 1994 ลงนาม อาร์ชิบัลด์ เวน พร้อมระบุเบิกหมึก CR-92 และมีดขูดหนังสัตว์!',
      description:
        'บันทึกยืมคืนเอกสารที่ยืนยันโอกาสและเวลาที่อาร์ชิบัลด์ เวน นำกฎบัตร 1924 แผ่นที่ 2 (BFA-1-07) ไปขูดแก้ข้อ 7 ก่อนคืนตู้โชว์',
      document: {
        headerTitle: 'BLACKWOOD FAMILY ARCHIVE — CONSERVATION WITHDRAWAL SLIP',
        headerSubtitle: 'Shelfmark: BFA-1-07 • กฎบัตรผู้ก่อตั้ง 1924 แผ่นที่ 2',
        stampText: 'ARCHIVE VERIFIED',
        documentDate: '5 ธันวาคม 1994',
        referenceCode: 'BFA-SLIP-107',
        fields: [
          { label: 'รหัสเอกสารที่เบิก', value: 'BFA-1-07 (กฎบัตรผู้ก่อตั้ง 1924 — ฉบับจัดแสดงคฤหาสน์ แผ่นที่ 2)', highlight: true },
          { label: 'วัสดุที่เบิกใช้งาน', value: 'หมึก CR-92 (Archival Carbon-Resin 1992) + มีดขูดผิวกระดาษหนัง (Parchment Scraper)', suspicious: true },
          { label: 'ผู้เบิกและผู้ซ่อม', value: 'Archibald Vane — เก็บงานในห้องพักส่วนตัว 18 ชั่วโมงก่อนนำกลับตู้โชว์วันที่ 6 ธ.ค.!', suspicious: true },
        ],
      },
      confirmedFacts: [
        'อาร์ชิบัลด์ เวน เบิกเอกสาร BFA-1-07 พร้อมหมึก CR-92 และมีดขูดหนังสัตว์ไปทำในห้องส่วนตัววันที่ 5 ธ.ค. 1994 (2 วันก่อนเกิดเหตุ)',
      ],
      uncertainLeads: ['นำใบเบิก BFA-1-07 ไปยื่นแย้งอาร์ชิบัลด์ เวน ในห้องสอบปากคำ'],
      relatedCharacterIds: ['vane', 'holt'],
      relatedLocationIds: ['blackwood-mansion', 'city-archives'],
      relatedEvidenceIds: ['EV-08-19'],
      internalImportance: 'critical',
      audioCue: 'paper',
    },
    culpritReaction: {
      evidenceId: 'EV-08-23',
      reaction:
        'ใบเบิก BFA-1-07 กับมีดขูดกระดาษหนังวันที่ 5 ธันวาคม?! ...ฉันแค่ซ่อมรอยหมึกจางตรงขอบกระดาษเท่านั้น! ใครจะไปยอมให้เอกสารปี 1924 ทำลายชื่อเสียงตระกูลทั้งเจ็ดได้ล่ะ!',
      demeanorShift: 'กำหมัดแน่นจนข้อนิ้วขาว หลุดปากเผยเจตนาปกปิดประวัติศาสตร์ปี 1924',
      exposesContradiction: true,
      contradictionSummary: 'ใบเบิกอนุรักษ์ BFA-1-07 พิสูจน์ว่าอาร์ชิบัลด์ เวน เบิกกฎบัตรแผ่นที่ 2 พร้อมหมึก CR-92 และมีดขูดหนังสัตว์ก่อนเกิดเหตุ 2 วัน!',
    },
  },

  // ─── CASE 09 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c09,
    culpritId: 'crow',
    puzzle: {
      id: 'xref-09-exit',
      title: 'ระบุพิกัดกริดทางออกอุโมงค์และคิวแท็กซี่ (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'บันทึกอุโมงค์ (EV-09-09) และเซนเซอร์ลม (EV-09-10) ระบุว่าคนร้ายเดินจากฝาท่อ M-44 ระยะทาง 540 เมตร ออกทาง Exit Gate S-4 เวลา 20:30 น. — ใช้แผนที่กริด City Atlas (Almanac เล่ม 8) และตารางคิวแท็กซี่กลางคืน (Dossier 09) เพื่อระบุช่องกริดของจุดหลบหนีและขึ้นรถ!',
      prompt: 'ระบุพิกัดกริดบนแผนที่เมือง (ตัวอักษร + ตัวเลข เช่น A1) ที่ Exit Gate S-4 โผล่ขึ้นสู่คิวแท็กซี่กลางคืน:',
      requiredEvidenceIds: ['EV-09-09', 'EV-09-10'],
      correctAnswer: solveXref09Exit(),
      acceptedAliases: ['GRID F7', 'F-7'],
      explanationOnSolve:
        'พิกัดกริด F7 คือตำแหน่งที่ Exit Gate S-4 (ระยะ 540 ม. จาก M-44) โผล่ขึ้นสู่ทางเชื่อมสถานีใต้ดิน Midtown และติดกับคิวแท็กซี่ 24 ชั่วโมงรหัส R-12 พอดี!',
      unlocksEvidenceIds: ['EV-09-23'],
      hintSteps: [
        'แจ้งชื่อประตูทางออก (Exit Gate S-4) และระยะทาง (540 เมตร) จาก EV-09-09 / EV-09-10 ให้ผู้วิเคราะห์หอจดหมายเหตุ',
        'เปิดตารางอุโมงค์หลบภัยปี 1943 ใน Almanac เล่ม 8 เทียบกับตารางคิวแท็กซี่กลางคืนใน Dossier 09',
      ],
      crossReference: {
        kind: 'geographic-matching',
        fieldBriefing: [
          'อ่านระยะทางอุโมงค์ (540 เมตร) จาก EV-09-09 และชื่อประตูออกฝั่งสถานี (Exit Gate S-4 เวลา 20:30 น.) จาก EV-09-10',
          'แจ้งข้อมูล Exit Gate S-4 และระยะ 540 ม. ให้ผู้วิเคราะห์หอจดหมายเหตุค้นพิกัดกริด',
        ],
        fieldFacts: ['540 เมตร', 'Exit Gate S-4', '20:30'],
        analystBriefing: [
          'เปิด Almanac เล่ม 8 (City Atlas — แผนที่กริดและตารางอุโมงค์หลบภัยปี 1943) หาพิกัดกริดของ Exit S-4',
          'ตรวจยืนยันกับ Dossier 09 (ตารางคิวแท็กซี่กลางคืน) ว่ามีคิวแท็กซี่ใดตั้งอยู่บนกริดเดียวกัน',
        ],
        communication: [
          'ฝั่งภาคสนามระบุประตู Exit Gate S-4 (ระยะ 540 ม. จาก M-44) เปิดตอน 20:30 น.',
          'ฝั่งหอจดหมายเหตุอ่านพิกัดกริด F7 และพบคิวแท็กซี่ R-12 ตั้งอยู่จุดเดียวกัน',
        ],
        referenceDocumentIds: ['ALM-08', 'DOS-09'],
        archiveFacts: ['S-4', 'F7', 'R-12'],
        reasoning: [
          'EV-09-09 + EV-09-10 ระบุผู้บุกรุกเดิน 540 ม. ออกจาก Exit Gate S-4 เวลา 20:30 น.',
          'Almanac เล่ม 8 ระบุ Shelter Exit S-4 (540 ม. จาก M-44, สถานะใช้งานได้) อยู่ที่พิกัดกริด F7',
          'Dossier 09 ยืนยันคิวแท็กซี่ R-12 (Midtown Link Gate, 24 ชม.) อยู่ที่กริด F7 ทำให้ดึงบันทึกผ่านประตูและรถคิว ณ จุดนั้นได้',
        ],
        validAnswer: solveXref09Exit(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-09-23 บันทึกประตูบำรุงรักษา S-4 และพยานคิวแท็กซี่ R-12 ณ กริด F7!',
        evidenceUnlocked: ['EV-09-23'],
        hints: [
          'หาตำแหน่งของทางออก S-4 ในตารางอุโมงค์หลบภัยปี 1943 ของ Almanac เล่ม 8',
          'ตรวจสอบกริดของ S-4 เทียบกับตารางคิวแท็กซี่ใน Dossier 09 (คิว R-12)',
          'พิกัดกริดคือ F7',
        ],
        commonMistakes: [
          { answer: 'E5', why: 'E5 คือตำแหน่งโรงละครหลวง (Hatch M-44 จุดเริ่มต้น) ไม่ใช่ทางออก S-4' },
          { answer: 'G7', why: 'G7 คือลานหน้าสถานีรถไฟเก่า (คิว R-15) อยู่ถัดจากจุดโผล่ของ S-4 ไปอีกหนึ่งช่องกริด' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-09-23',
      code: 'EV-09-23',
      title: 'บันทึกเครื่องนับผ่านประตู S-4 และพยานคิวแท็กซี่ R-12 (กริด F7)',
      englishTitle: 'Exit Gate S-4 Counter & Taxi Rank R-12 Witness Note (Grid F7)',
      category: 'digital',
      template: 'cctv-log',
      discoveredDate: '12 ธ.ค. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'underground-station',
      locationLabel: 'พิกัดกริด F7 — Midtown Link Gate / คิวแท็กซี่ R-12',
      summary: 'เครื่องนับประตู S-4 บันทึกการผ่านออก 1 ครั้งเวลา 20:30 น. และคนขับแท็กซี่คิว R-12 (รถ #418) ยืนยันเห็นชายชุดทักซิโดเปื้อนดินเหนียวเทาที่รองเท้าเดินออกมาขึ้นรถลีมูซีนป้าย ASH-09 ที่จอดรับตรงมุมถนน!',
      description:
        'หลักฐานชิ้นสุดท้ายที่เชื่อมอุโมงค์ปิดตายเข้ากับรถประจำตำแหน่งของ เซบาสเตียน โครว์ แบบไร้ช่องว่าง',
      document: {
        headerTitle: 'ASHFORD TRANSIT — GATE S-4 & RANK R-12 REPORT (GRID F7)',
        headerSubtitle: 'บันทึกประตูบำรุงรักษาและคำให้การคนขับแท็กซี่คิว R-12',
        stampText: 'ARCHIVE VERIFIED',
        documentDate: '11 ธันวาคม 1994',
        referenceCode: 'ATA-F7-0923',
        fields: [
          { label: 'เครื่องนับประตู Exit Gate S-4 (กริด F7)', value: 'เปิดจากด้านในเวลา 20:30:11 น. • จำนวนผู้ผ่าน: 1 ราย', highlight: true },
          { label: 'คำให้การคนขับรถ #418 (R. Kettering, คิว R-12)', value: 'เห็นสุภาพบุรุษชุดทักซิโดเต็มยศรองเท้าเปื้อนโคลนเทาเดินออกมาจากประตูเหล็กบำรุงรักษาแล้วรีบขึ้นรถ Rolls-Royce ดำทะเบียน ASH-09!', suspicious: true },
        ],
      },
      confirmedFacts: [
        'เวลา 20:30 น. เซบาสเตียน โครว์ เดินออกจากประตู S-4 ณ กริด F7 ขึ้นรถ Rolls-Royce ทะเบียน ASH-09 ต่อหน้าคนขับแท็กซี่คิว R-12!',
      ],
      uncertainLeads: ['นำรายงานกริด F7 นี้ไปยื่นแย้ง เซบาสเตียน โครว์ ในห้องสอบปากคำ'],
      relatedCharacterIds: ['crow', 'carter'],
      relatedLocationIds: ['underground-station', 'royal-theatre'],
      relatedEvidenceIds: ['EV-09-09', 'EV-09-10'],
      internalImportance: 'critical',
      audioCue: 'forensic',
    },
    culpritReaction: {
      evidenceId: 'EV-09-23',
      reaction:
        'คนขับแท็กซี่คิว R-12 ที่กริด F7 เห็นรถ ASH-09 ตอน 20:30 น. งั้นรึ?! ...รถ Rolls-Royce สีดำในแอชฟอร์ดมีตั้งหลายคัน คนขับคงตาฝาดกลางฝนแน่ ๆ! ไม่ต้องมาซักไซ้ผมอีก!',
      demeanorShift: 'เสียความสุขุมเป็นครั้งแรก พยายามโบ้ยเรื่องสภาพอากาศและทัศนวิสัย',
      exposesContradiction: true,
      contradictionSummary: 'บันทึกประตู S-4 และพยานคิวแท็กซี่ R-12 ณ กริด F7 ยืนยันว่า เซบาสเตียน โครว์ ออกจากอุโมงค์ขึ้นรถ ASH-09 เวลา 20:30 น.!',
    },
  },

  // ─── CASE 10 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c10,
    culpritId: 'cordwell',
    puzzle: {
      id: 'xref-10-forgery',
      title: 'จัดประเภทการปลอมแปลงกฎบัตรตามคู่มือสภา (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'รายงานตรวจหมึก UV (EV-10-03) พบว่าหน้า 1 แท้แต่หน้า 2 เขียนใหม่ด้วยหมึกสังเคราะห์และอบเร่งอายุ ขณะที่ EV-10-18 พบว่าตราครั่งถูกหล่อแก้ใหม่เป็น 6 แฉก — ตรวจสอบตารางจัดประเภทใน Dossier 10 เพื่อระบุรหัสประเภทการปลอมแปลงที่ยื่นต่อสภาเทศบาลได้!',
      prompt: 'ระบุรหัสประเภทการปลอมแปลงเอกสาร (รูปแบบ F-1 ถึง F-4) ที่ตรงกับข้อบ่งชี้ทั้งหมดของกฎบัตรปี 1898:',
      requiredEvidenceIds: ['EV-10-03', 'EV-10-18'],
      correctAnswer: solveXref10Forgery(),
      acceptedAliases: ['F3', 'SUBSTITUTED LEAF'],
      explanationOnSolve:
        'รหัส F-3 (Substituted Leaf): แผ่นอื่นของเอกสารยังเป็นของแท้ (หน้า 1 แท้) แต่แผ่นหนึ่งถูกเขียนใหม่ทั้งแผ่นด้วยหมึกเลียนแบบยุคสมัย กระดาษถูกเร่งอายุ และตราประทับถูกหล่อใหม่ — ตรงครบทุกข้อบ่งชี้ของกฎบัตรปลอม!',
      unlocksEvidenceIds: ['EV-10-22'],
      hintSteps: [
        'สรุปลักษณะความเสียหายจาก EV-10-03 (หน้า 1 แท้, หน้า 2 เขียนใหม่+อบเร่งอายุ) และ EV-10-18 (ตราครั่งหล่อใหม่)',
        'เปิดตาราง Forgery Classification Matrix ใน Dossier 10 แล้วคัดเลือกประเภทที่ตรงครบ "ทุกข้อบ่งชี้"',
      ],
      crossReference: {
        kind: 'document-comparison',
        fieldBriefing: [
          'ตรวจสอบผลตรวจ UV (EV-10-03: หน้า 1 แท้, หน้า 2 หมึก Iron-Gall สังเคราะห์+อบเร่งอายุ) และ EV-10-18 (ตราครั่งหล่อใหม่เป็น 6 แฉก)',
          'แจ้งข้อบ่งชี้ทั้ง 4 ข้อให้ผู้วิเคราะห์หอจดหมายเหตุคัดรหัสประเภทตามมาตรฐานสภา',
        ],
        fieldFacts: ['หน้า 1 (มาตรา 1–3)', 'หมึก Iron-Gall สังเคราะห์', 'ถูกหล่อแก้เป็นตรา 6 แฉก'],
        analystBriefing: [
          'เปิด Dossier 10 (Document Authentication Manual — ตาราง F-1 ถึง F-4)',
          'ตัด F-2 (ตราประทับเดิมไม่ถูกแตะต้อง) และ F-4 (ปลอมทุกแผ่น) ทิ้ง เพื่อหาประเภทเดียวที่ตรงทุกเงื่อนไข',
        ],
        communication: [
          'ฝั่งภาคสนามยืนยัน: หน้า 1 แท้, หน้า 2 เขียนใหม่+เร่งอายุ, ตราครั่งหล่อใหม่',
          'ฝั่งหอจดหมายเหตุเทียบตาราง Dossier 10 และแจ้งรหัส F-3 (Substituted Leaf) กลับไป',
        ],
        referenceDocumentIds: ['DOS-10'],
        archiveFacts: ['F-3', 'Substituted Leaf', 'ตราประทับถูกหล่อใหม่'],
        reasoning: [
          'EV-10-03 ยืนยันหน้า 1 แท้ แต่หน้า 2 เขียนใหม่ด้วยหมึกสังเคราะห์และอบเร่งอายุ',
          'EV-10-18 ยืนยันตราครั่งถูกหล่อใหม่ (ตัด F-2 ซึ่งตราเดิมไม่ถูกแตะต้องทิ้ง และตัด F-4 ซึ่งทุกแผ่นปลอมทิ้ง)',
          'Dossier 10 กำหนดรหัส F-3 (Substituted Leaf) ตรงครบทุกข้อบ่งชี้',
        ],
        validAnswer: solveXref10Forgery(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-10-22 ใบรับรองการพิสูจน์เอกสารรหัส F-3 ที่มีผลผูกพันต่อสภาเทศบาล!',
        evidenceUnlocked: ['EV-10-22'],
        hints: [
          'เปิดตารางจัดประเภท F-1 ถึง F-4 ใน Dossier 10',
          'F-2 ใช้เมื่อขูดแก้บางบรรทัดโดยไม่แตะตราประทับ และ F-4 ใช้เมื่อปลอมทั้งฉบับทุกหน้า — กฎบัตรนี้หน้า 1 ยังแท้และตราถูกหล่อใหม่',
          'รหัสที่ถูกต้องคือ F-3 (Substituted Leaf)',
        ],
        commonMistakes: [
          { answer: 'F-2', why: 'F-2 คือการขูดลบแก้บางบรรทัดบนแผ่นเดิมโดยตราประทับเดิมไม่ถูกแตะต้อง แต่คดีนี้เปลี่ยนทั้งหน้า 2 และหล่อตราใหม่' },
          { answer: 'F-4', why: 'F-4 คือปลอมทั้งฉบับทุกหน้า แต่หน้า 1 ของกฎบัตรยังเป็นหมึกปี 1898 ของแท้' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-10-22',
      code: 'EV-10-22',
      title: 'ใบรับรองการพิสูจน์เอกสารอย่างเป็นทางการ — รหัส F-3 (Substituted Leaf)',
      englishTitle: 'Official Municipal Authentication Certificate — Class F-3',
      category: 'forensic',
      template: 'forensic-report',
      discoveredDate: '16 ธ.ค. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'city-archives',
      locationLabel: 'แผนกพิสูจน์เอกสารสภาเทศบาล (Cross-Reference)',
      summary: 'หนังสือรับรองทางการจัดประเภทกฎบัตรในตู้โชว์เป็น "F-3 Substituted Leaf" ส่งผลให้กฎบัตรฉบับปลอมเป็นโมฆะทันทีและสั่งอายัดสิทธิ์บริหารคลังของ ดร.เฮเลนา คอร์ดเวลล์!',
      description:
        'เอกสารรับรองทางกฎหมายที่ทำให้ข้ออ้างเรื่อง "การซ่อมแซมเอกสารตามปกติ" ของ ดร.คอร์ดเวลล์ หมดน้ำหนักโดยสิ้นเชิงต่อหน้าคณะกรรมการเมือง',
      document: {
        headerTitle: 'ASHFORD COUNCIL — QUESTIONED DOCUMENT CERTIFICATE',
        headerSubtitle: 'ผลการจัดประเภทตามคู่มือพิสูจน์เอกสาร (Class F-3)',
        stampText: 'VOID — CLASS F-3',
        documentDate: '16 ธันวาคม 1994',
        referenceCode: 'AC-QDC-F3-1022',
        fields: [
          { label: 'รหัสประเภทการปลอมแปลง', value: 'F-3 (Substituted Leaf — สับเปลี่ยนหน้าเอกสารและหล่อตราประทับใหม่)', highlight: true },
          { label: 'ผลทางกฎหมายต่อกฎบัตรในตู้โชว์', value: 'ประกาศเป็นเอกสารโมฆะทันที • สั่งเปิดตรวจตู้เก็บลับทุกชั้นของหัวหน้าหอจดหมายเหตุ!', suspicious: true },
        ],
      },
      confirmedFacts: [
        'กฎบัตรในตู้โชว์ได้รับการรับรองอย่างเป็นทางการว่าเป็นการปลอมแปลงประเภท F-3 (Substituted Leaf) โดยเจตนา ไม่ใช่อุบัติเหตุหรือการอนุรักษ์',
      ],
      uncertainLeads: ['นำใบรับรอง F-3 ไปยื่นกดดัน ดร.เฮเลนา คอร์ดเวลล์ ในห้องสอบปากคำ'],
      relatedCharacterIds: ['cordwell'],
      relatedLocationIds: ['city-archives', 'city-hall'],
      relatedEvidenceIds: ['EV-10-03', 'EV-10-18'],
      internalImportance: 'critical',
      audioCue: 'forensic',
    },
    culpritReaction: {
      evidenceId: 'EV-10-22',
      reaction:
        'ใบรับรองประเภท F-3 จากสภาเทศบาล... พวกคุณยื่นเรื่องถอดถอนความชอบธรรมของกฎบัตรในตู้โชว์สำเร็จแล้วหรือ?! ไม่... ถ้าความจริงเรื่องตระกูลที่เจ็ดรั่วออกไป เงินอุดหนุนหอจดหมายเหตุทั้งเมืองจะถูกตัดหมด!',
      demeanorShift: 'วางมือลงบนโต๊ะอย่างอ่อนแรง สีหน้าตื่นตระหนกเมื่อเกราะทางกฎหมายพังลง',
      exposesContradiction: true,
      contradictionSummary: 'ใบรับรอง F-3 ทำให้ข้ออ้างเรื่องการอนุรักษ์ของ ดร.คอร์ดเวลล์ ตกไปอย่างสมบูรณ์!',
    },
  },

  // ─── CASE 11 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c11,
    culpritId: 'wells',
    puzzle: {
      id: 'xref-11-sentinel',
      title: 'ถอดรหัส Vigenère หาผู้สั่งการสาย SENTINEL (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'ห้องเครื่องดักฟัง Relay-E4 (EV-11-11) ทิ้งหัวรหัสเทเล็กซ์ปลายทางว่า "XORUHBJE" ใต้ป้าย "OP: SENTINEL" — ค้นคำกุญแจของสาย SENTINEL ในทะเบียนดักฟัง (Dossier 11) แล้วใช้ตาราง Vigenère (Almanac เล่ม 11) ถอดรหัสเพื่อระบุชื่อรหัสผู้สั่งการสูงสุด!',
      prompt: 'ป้อนคำที่ถอดรหัส Vigenère ได้จากข้อความ "XORUHBJE" (ภาษาอังกฤษพิมพ์ใหญ่):',
      requiredEvidenceIds: ['EV-11-11'],
      correctAnswer: solveXref11Sentinel(),
      acceptedAliases: ['BOARD ONE', 'BOARD-01', 'BOARD01'],
      explanationOnSolve:
        'Dossier 11 ระบุคำกุญแจของสายสื่อสาร SENTINEL คือ "WARDEN" — เมื่อถอดรหัส Vigenère ข้อความ XORUHBJE ด้วยคำกุญแจ WARDEN (X-W=B, O-A=O, R-R=A, U-D=R, H-E=D, B-N=O, J-W=N, E-A=E) จะได้คำว่า "BOARDONE" (BOARD-01: ประธานคณะกรรมการพิพิธภัณฑ์แอชฟอร์ด)!',
      unlocksEvidenceIds: ['EV-11-23'],
      hintSteps: [
        'ค้นหาคำกุญแจ (Keyword) ของสาย "SENTINEL" ในทะเบียนดักฟังของ Dossier 11 (จะได้คำว่า WARDEN)',
        'ใช้ตาราง Tabula Recta (Vigenère) ใน Almanac เล่ม 11 ถอดข้อความ XORUHBJE ด้วยกุญแจ WARDENWA ทีละตัวอักษร',
      ],
      crossReference: {
        kind: 'cipher',
        fieldBriefing: [
          'ตรวจสอบหัวรหัสเทเล็กซ์ปลายทางใน EV-11-11: ข้อความเข้ารหัส "XORUHBJE" ใต้ป้าย "OP: SENTINEL"',
          'แจ้งทั้งข้อความรหัสและชื่อสาย SENTINEL ให้ผู้วิเคราะห์หอจดหมายเหตุถอดรหัส Vigenère',
        ],
        fieldFacts: ['XORUHBJE', 'OP: SENTINEL'],
        analystBriefing: [
          'เปิด Dossier 11 (Intercepted Keyword Register) หาคำกุญแจและวิธีเข้ารหัสของสาย SENTINEL → WARDEN (Vigenère)',
          'เปิด Almanac เล่ม 11 (Cipher Reference — Tabula Recta) ถอดรหัส XORUHBJE ด้วยคำกุญแจ WARDEN',
        ],
        communication: [
          'ฝั่งภาคสนามสะกดรหัสเทเล็กซ์ X-O-R-U-H-B-J-E และระบุป้าย OP: SENTINEL',
          'ฝั่งหอจดหมายเหตุหาคำกุญแจ WARDEN แล้วถอดรหัส Vigenère ได้ BOARDONE ส่งกลับให้ฝั่งภาคสนาม',
        ],
        referenceDocumentIds: ['DOS-11', 'ALM-11'],
        archiveFacts: ['SENTINEL', 'WARDEN', 'Vigenère'],
        reasoning: [
          'EV-11-11 ระบุรหัส Vigenère ปลายทาง "XORUHBJE" ภายใต้สาย "OP: SENTINEL"',
          'Dossier 11 ระบุสาย SENTINEL (1980–1994) ใช้คำกุญแจ WARDEN กับตาราง Vigenère มาตรฐาน',
          'ถอดทีละตัวด้วย WARDENWA: X−W=B, O−A=O, R−R=A, U−D=R, H−E=D, B−N=O, J−W=N, E−A=E → BOARDONE (BOARD-01)!',
        ],
        validAnswer: solveXref11Sentinel(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-11-23 บันทึกเทเล็กซ์ที่ถอดรหัสแล้ว — ยืนยัน SENTINEL รายงานตรงต่อ BOARD-01!',
        evidenceUnlocked: ['EV-11-23'],
        hints: [
          'ดูคำกุญแจของสาย SENTINEL ใน Dossier 11 (WARDEN)',
          'เขียน WARDENWA ใต้ XORUHBJE แล้วใช้ตาราง Vigenère ใน Almanac เล่ม 11 ถอยค่าตัวอักษรทีละตำแหน่ง',
          'ผลลัพธ์ 8 ตัวอักษรคือ BOARDONE (หรือ BOARD-01)',
        ],
        commonMistakes: [
          { answer: 'ULOREYGB', why: 'เผลอใช้ Caesar Shift -3 แทน Vigenère ด้วยคำกุญแจ WARDEN' },
          { answer: 'WARDEN', why: 'WARDEN คือคำกุญแจสำหรับใช้ถอดรหัส ไม่ใช่ข้อความปลายทางที่ถอดได้' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-11-23',
      code: 'EV-11-23',
      title: 'เทเล็กซ์ดักฟังฉบับถอดรหัสแล้ว (SENTINEL → BOARD-01)',
      englishTitle: 'Decoded Vigenère Relay Dispatch (SENTINEL → BOARD ONE)',
      category: 'digital',
      template: 'transcript',
      discoveredDate: '19 ธ.ค. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'abandoned-factory',
      locationLabel: 'ห้องเครื่อง Relay-E4 (Decoded via Dossier 11 & Vol. 11)',
      summary: 'ยืนยันข้อความเต็มที่ถอดด้วยกุญแจ WARDEN: สายลับ SENTINEL (รอง ผบ.เวลส์) รายงานตรงต่อผู้สั่งการรหัส "BOARDONE / BOARD-01" และยืนยันกำหนดชำระล้างห้องนิรภัยพิพิธภัณฑ์คืนคริสต์มาสอีฟ!',
      description:
        'หลักฐานการสื่อสารฉบับถอดรหัสสมบูรณ์ที่เชื่อมการทรยศของรอง ผบ.เวลส์ เข้ากับเป้าหมายสุดท้ายใน Case 12 อย่างชัดเจน',
      document: {
        headerTitle: 'SIGNALS INTERCEPTION — DECODED VIGENÈRE DISPATCH',
        headerSubtitle: 'Cipher: XORUHBJE • Key: WARDEN • Plaintext: BOARDONE (BOARD-01)',
        stampText: 'DECODED — TOP SECRET',
        documentDate: '19 ธันวาคม 1994 • 02:28 น.',
        referenceCode: 'SIG-DEC-1123',
        fields: [
          { label: 'ผู้ส่ง (รหัสเรียกขาน)', value: 'SENTINEL (หนอนบ่อนไส้ใน Ashford PD ตั้งแต่ 1980)' },
          { label: 'ผู้รับปลายทาง (ถอดรหัสได้)', value: 'BOARDONE / BOARD-01 (ประธานคณะกรรมการพิพิธภัณฑ์แอชฟอร์ด!)', highlight: true },
          { label: 'ข้อความส่งท้าย', value: '"หลักฐานห้าคดีถูกเผาตามคำสั่งแล้ว เจอกันคืนวันที่ 24 ธ.ค. ณ ห้องนิรภัยพิพิธภัณฑ์เพื่อปิดฉากเอกสาร 1898"', suspicious: true },
        ],
      },
      confirmedFacts: [
        'สายลับ SENTINEL รับคำสั่งโดยตรงจาก BOARD-01 และกำลังเตรียมปิดฉากทำลายเอกสาร 1898 ในคืนวันที่ 24 ธ.ค.',
      ],
      uncertainLeads: ['นำเทเล็กซ์ถอดรหัสนี้ไปยื่นใส่ รอง ผบ.เคนเนธ เวลส์ เพื่อปิดปากข้อแก้ตัวทั้งหมด!'],
      relatedCharacterIds: ['wells', 'gray'],
      relatedLocationIds: ['abandoned-factory', 'ashford-museum'],
      relatedEvidenceIds: ['EV-11-11', 'EV-11-15'],
      internalImportance: 'critical',
      audioCue: 'tape',
    },
    culpritReaction: {
      evidenceId: 'EV-11-23',
      reaction:
        'พวกแกถอดรหัส Vigenère ด้วยกุญแจ WARDEN ได้ยังไง?! ...BOARD-01 ไม่มีวันปล่อยให้พวกแกเดินไปถึงพิพิธภัณฑ์คืนคริสต์มาสอีฟหรอก! ฉันยอมให้จับก็ได้ แต่อย่าคิดว่าเรื่องนี้จะจบที่ฉันคนเดียว!',
      demeanorShift: 'ตัวสั่นและแค่นหัวเราะอย่างจนมุมเมื่อชื่อรหัสผู้บงการสูงสุดถูกเปิดโปง',
      exposesContradiction: true,
      contradictionSummary: 'เทเล็กซ์ถอดรหัส Vigenère มัดตัวรอง ผบ.เวลส์ ว่ารายงานตรงต่อ BOARD-01 และเปิดทางสู่คดีสุดท้าย!',
    },
  },

  // ─── CASE 12 ─────────────────────────────────────────────────────────────
  {
    caseId: CASE_IDS.c12,
    culpritId: 'ashworth',
    puzzle: {
      id: 'xref-12-override',
      title: 'คำนวณรหัสยืนยันคันโยกล็อกดาวน์ Security Protocol §7 (Cross-Reference Archive)',
      type: 'cross-reference',
      description:
        'บันทึกห้องควบคุมพิพิธภัณฑ์ (EV-12-09) ยืนยันบัตร BOARD-01 รูดเข้าห้องควบคุมเวลา 21:36 น. และดึงคันโยกล็อกดาวน์เวลา 21:38 น. — ตรวจสอบทะเบียนคณะกรรมการและระเบียบ Security Protocol §7 ใน Dossier 12 เพื่อคำนวณรหัสยืนยัน 4 หลักที่ต้องป้อนลงสมุด Audit Trail!',
      prompt: 'ป้อนรหัสยืนยันคันโยกล็อกดาวน์ด้วยมือ 4 หลักตาม Security Protocol §7 สำหรับผู้ถือบัตร BOARD-01:',
      requiredEvidenceIds: ['EV-12-09'],
      correctAnswer: solveXref12Override(),
      acceptedAliases: ['01-79'],
      explanationOnSolve:
        'ตาม Security Protocol §7 ใน Dossier 12: รหัสยืนยัน = [หมายเลขที่นั่งกรรมการ 2 หลัก] + [2 หลักท้ายของปีที่ได้รับแต่งตั้ง] — บัตร BOARD-01 คือ Lord A. Ashworth ที่นั่ง 01 แต่งตั้งปี 1979 → รหัสยืนยันคือ 0179!',
      unlocksEvidenceIds: ['EV-12-25'],
      hintSteps: [
        'ดูรหัสบัตรที่รูดเข้าห้องควบคุมใน EV-12-09 (BOARD-01)',
        'เปิด Dossier 12 อ่านสูตรใน Security Protocol §7 แล้วแทนค่าที่นั่ง (2 หลัก) + ปีแต่งตั้ง (2 หลักท้าย) ของผู้ถือบัตร BOARD-01',
      ],
      crossReference: {
        kind: 'multi-document-deduction',
        fieldBriefing: [
          'ตรวจสอบบันทึกคีย์การ์ดห้องควบคุม EV-12-09 เพื่อระบุรหัสบัตรที่รูดก่อนดึงคันโยกล็อกดาวน์ (BOARD-01 เวลา 21:36–21:38 น.)',
          'แจ้งรหัสบัตร BOARD-01 ให้ผู้วิเคราะห์หอจดหมายเหตุคำนวณรหัสยืนยันตามระเบียบพิพิธภัณฑ์',
        ],
        fieldFacts: ['BOARD-01', '21:36:00', '21:38:00'],
        analystBriefing: [
          'เปิด Dossier 12 (Final Historical Archive) ตรวจสอบตาราง Board of Trustees Register สำหรับบัตร BOARD-01',
          'อ่านสูตร Security Protocol §7: [ที่นั่ง 2 หลัก] + [2 หลักท้ายของปีแต่งตั้ง]',
        ],
        communication: [
          'ฝั่งภาคสนามยืนยันว่าบัตรที่ใช้คือ BOARD-01 เวลา 21:36–21:38 น.',
          'ฝั่งหอจดหมายเหตุนำที่นั่ง 01 + ปีแต่งตั้ง 1979 ของ Lord A. Ashworth มาประกอบเป็นรหัส 0179',
        ],
        referenceDocumentIds: ['DOS-12'],
        archiveFacts: ['BOARD-01', '1979', 'Security Protocol §7'],
        reasoning: [
          'EV-12-09 ยืนยันบัตร BOARD-01 รูดเข้าห้องควบคุม 21:36 น. และดึงคันโยกล็อกดาวน์ 21:38 น.',
          'Dossier 12 ระบุ BOARD-01 เป็นของ Lord A. Ashworth • ที่นั่ง 01 • แต่งตั้งปี 1979 (ปีเดียวกับไฟไหม้โกดัง 7!)',
          'Security Protocol §7 กำหนดรหัสยืนยัน = 01 + 79 = 0179 ซึ่งพิสูจน์ว่าคนนอกขโมยบัตรไปใช้เองไม่ได้หากไม่รู้รหัสส่วนตัวนี้!',
        ],
        validAnswer: solveXref12Override(),
        gameResponse: 'ปลดล็อกหลักฐาน EV-12-25 สมุด Audit Trail การกดรหัสยืนยัน 0179 เวลา 21:38 น.!',
        evidenceUnlocked: ['EV-12-25'],
        hints: [
          'ตรวจตารางคณะกรรมการใน Dossier 12 เพื่อหาที่นั่งและปีแต่งตั้งของ BOARD-01',
          'นำหมายเลขที่นั่ง 2 หลัก (01) มาต่อกับ 2 หลักท้ายของปีที่ได้รับแต่งตั้ง (79)',
          'รหัสยืนยัน 4 หลักคือ 0179',
        ],
        commonMistakes: [
          { answer: '1979', why: 'Protocol §7 ใช้ที่นั่ง 2 หลัก + ปี 2 หลักท้าย ไม่ใช่ปี 4 หลักเต็ม' },
          { answer: '0194', why: 'ต้องใช้ปีที่ได้รับแต่งตั้ง (1979) ไม่ใช่ปีปัจจุบัน (1994)' },
        ],
      },
    },
    unlockedEvidence: {
      id: 'EV-12-25',
      code: 'EV-12-25',
      title: 'สมุด Audit Trail ยืนยันรหัสล็อกดาวน์ส่วนตัว 0179 (21:38 น.)',
      englishTitle: 'Manual Lockdown Audit Trail — Personal Code 0179 (21:38)',
      category: 'digital',
      template: 'cctv-log',
      discoveredDate: '24 ธ.ค. 1994 • สืบค้นจากหอจดหมายเหตุ',
      locationId: 'ashford-museum',
      locationLabel: 'ระบบ Audit Trail ห้องควบคุม พิพิธภัณฑ์แอชฟอร์ด (Cross-Reference)',
      summary: 'ยืนยันว่าผู้ดึงคันโยกเวลา 21:38 น. กดรหัสยืนยันส่วนตัว "0179" (ที่นั่ง 01 / ปีแต่งตั้ง 1979 ของลอร์ดแอชเวิร์ธ) ผ่านในครั้งเดียวโดยไม่ผิดพลาด — หักล้างข้ออ้างว่าถูกขโมยบัตรโดยสิ้นเชิง!',
      description:
        'หลักฐานชิ้นสุดท้ายของแคมเปญที่ปิดประตูข้อแก้ตัวเรื่อง "ทำบัตรหายหรือถูกขโมย" ของลอร์ดอลิสแตร์ แอชเวิร์ธ อย่างสมบูรณ์',
      document: {
        headerTitle: 'ASHFORD MUSEUM — PROTOCOL §7 OVERRIDE AUDIT LOG',
        headerSubtitle: 'บันทึกยืนยันตัวตนผู้ดึงคันโยกล็อกดาวน์ห้องนิรภัย 1898',
        stampText: 'SMOKING GUN — PROTOCOL §7',
        documentDate: '24 ธันวาคม 1994 • 21:38 น.',
        referenceCode: 'MUS-AUD-0179',
        fields: [
          { label: 'บัตรที่รูดเข้าห้องควบคุม', value: 'BOARD-01 (Lord Alistair Ashworth — 21:36:00 น.)' },
          { label: 'รหัสยืนยัน Protocol §7 ที่ป้อน', value: '0179 (ที่นั่ง 01 + ปีแต่งตั้ง 1979) — ผ่านในครั้งเดียว (1st Attempt)!', highlight: true },
          { label: 'ความหมายทางนิติวิทยาศาสตร์', value: 'พิสูจน์ชัดว่าผู้กดคันโยกขังสารวัตรเกรย์คือเจ้าของบัตรตัวจริง ไม่ใช่การแอบขโมยบัตรโดยคนนอก!', suspicious: true },
        ],
      },
      confirmedFacts: [
        'ผู้ดึงคันโยกล็อกดาวน์เวลา 21:38 น. ป้อนรหัสยืนยันส่วนตัว 0179 ของลอร์ดแอชเวิร์ธผ่านในครั้งเดียว พิสูจน์ 100% ว่าลอร์ดแอชเวิร์ธลงมือด้วยตนเอง!',
      ],
      uncertainLeads: ['นำ Audit Trail 0179 นี้ไปยื่นปิดเกมต่อหน้า ลอร์ดอลิสแตร์ แอชเวิร์ธ!'],
      relatedCharacterIds: ['ashworth', 'gray'],
      relatedLocationIds: ['ashford-museum'],
      relatedEvidenceIds: ['EV-12-09'],
      internalImportance: 'critical',
      audioCue: 'forensic',
    },
    culpritReaction: {
      evidenceId: 'EV-12-25',
      reaction:
        'รหัสยืนยัน 0179 ตาม Protocol §7... ใช่ ปี 1979 คือปีที่ฉันก้าวขึ้นนั่งเก้าอี้ประธานบอร์ดและสร้างเครือข่ายนี้ขึ้นมาเองกับมือ! สิบห้าปีแห่งระเบียบของเมืองแอชฟอร์ด... ต้องมาพังเพราะนักสืบคู่หูสองคนงั้นหรือ!',
      demeanorShift: 'ทิ้งหน้ากากผู้ดีทั้งหมด ยอมรับฐานะ "THE ARCHITECT" อย่างเยือกเย็นแต่พ่ายแพ้',
      exposesContradiction: true,
      contradictionSummary: 'สมุด Audit Trail รหัส 0179 หักล้างข้ออ้างเรื่องถูกขโมยบัตรและบังคับให้ลอร์ดแอชเวิร์ธยอมรับความจริง!',
    },
  },
];

export const CROSS_REFERENCE_BY_CASE: Record<string, CaseCrossReferenceBundle> = Object.fromEntries(
  CROSS_REFERENCE_BUNDLES.map((b) => [b.caseId, b])
);
