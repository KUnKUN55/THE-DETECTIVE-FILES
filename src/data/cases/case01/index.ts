import { CaseDefinition } from '../../../types/game';
import { CASE01_CHARACTERS } from './characters';
import { CASE01_EVIDENCE } from './evidence';
import {
  CASE01_DEBRIEF,
  CASE01_HINTS,
  CASE01_PUZZLES,
  CASE01_RESOLUTION_QUESTIONS,
} from './puzzlesAndResolution';

export const CASE_01_LOCKED_ROOM: CaseDefinition = {
  id: 'case-01-locked-room',
  caseNumber: 'CASE 01',
  title: 'ห้องปิดตายแห่งคฤหาสน์แบล็กวูด',
  englishTitle: 'THE LOCKED ROOM',
  campaignId: 'the-ashford-files',
  arcName: 'Arc I: รอยร้าวแห่งตระกูล',
  category: 'Murder Mystery • Locked Room',
  difficulty: 'ยาก',
  estimatedMinutes: '60–120 นาที',
  incidentDate: 'คืนวันพฤหัสบดีที่ 10 พฤศจิกายน 1994',
  openedDate: 'วันศุกร์ที่ 11 พฤศจิกายน 1994 • 07:30 น.',
  primaryLocationId: 'blackwood-mansion',
  status: 'playable',
  coverImage: '/images/crime-scene-study.jpg',
  victimName: 'เอ็ดเวิร์ด แบล็กวูด (อายุ 64 ปี)',
  briefingSummary:
    'เอ็ดเวิร์ด แบล็กวูด นักธุรกิจเดินเรือผู้ทรงอิทธิพลถูกพบเสียชีวิตในห้องทำงานส่วนตัวชั้น 2 ของคฤหาสน์แบล็กวูด ประตูไม้โอ๊คถูกล็อกจากด้านใน หน้าต่างทุกบานปิดสนิท นาฬิกาตั้งโต๊ะแตกหยุดที่ 22:45 น. และไม่มีคนนอกผ่านประตูรั้วเข้าออกตลอดช่วงเวลาเกิดเหตุ',
  briefingReport: [
    'เวลา 23:15 น. ของคืนพายุฝนวันที่ 10 พฤศจิกายน 1994 พ่อบ้านเฮนรี วอลช์ และ ดร. มาร์ติน เครน แพทย์ประจำตระกูล เดินขึ้นมาถึงหน้าห้องทำงานชั้น 2 และได้ยินเสียงเหมือนของหนักหล่นกระแทกพื้นดังสนั่นจากด้านใน',
    'เมื่อเคาะประตูไม่มีเสียงตอบและประตูไม้โอ๊คถูกล็อกจากด้านใน ทั้งสองจึงเรียก จูเลียน แบล็กวูด บุตรชายที่เพิ่งขับรถกลับเข้าบ้านมาช่วยกันพังประตูเข้าไปในเวลา 23:22 น. พบศพเอ็ดเวิร์ดนอนเสียชีวิตข้างโต๊ะทำงาน มีบาดแผลถูกตีอย่างแรงที่ท้ายทอย ใกล้ร่างมีที่ทับกระดาษทองเหลืองเปื้อนเลือด',
    'ผู้บังคับบัญชาระดับสูงในกรมตำรวจกำลังเร่งรัดให้จับกุมจูเลียนโดยอ้างเรื่องการทะเลาะกลางโต๊ะอาหารและบันทึกแก้ไขพินัยกรรม (Codicil) แต่สารวัตรอาเธอร์ เกรย์ สังเกตเห็นพิรุธหลายอย่างในรายงานนิติเวช จึงส่งแฟ้มลับมายังสำนักงานนักสืบคู่หูของคุณเพื่อค้นหาความจริงทั้งหมดก่อนคดีถูกปิดอย่างผิดพลาด',
  ],
  investigationObjectives: [
    'ตรวจสอบว่าเวลาเสียชีวิต 22:45 น. บนนาฬิกาที่แตกนั้นถูกต้องตามหลักนิติเวชและพยานแวดล้อมหรือไม่',
    'ไขปริศนา "ห้องปิดตาย" — ประตูถูกล็อกจากด้านในได้อย่างไร และเสียงของหนักล้มตอน 23:15 น. เกิดจากอะไร',
    'ตรวจสอบความถูกต้องของบันทึกแก้ไขพินัยกรรม (Codicil) และเปิดตู้เซฟทองเหลืองของเอ็ดเวิร์ด',
    'สอบปากคำพยานและผู้ต้องสงสัยทั้ง 7 คน จับพิรุธคำให้การที่ขัดแย้งกัน และแยก "คนโกหกที่บริสุทธิ์" ออกจาก "ฆาตกรตัวจริง"',
  ],
  characters: CASE01_CHARACTERS,
  evidence: CASE01_EVIDENCE,
  puzzles: CASE01_PUZZLES,
  hints: CASE01_HINTS,
  resolutionQuestions: CASE01_RESOLUTION_QUESTIONS,
  caseDebrief: CASE01_DEBRIEF,
};

export const PLAYABLE_CASES: Record<string, CaseDefinition> = {
  [CASE_01_LOCKED_ROOM.id]: CASE_01_LOCKED_ROOM,
};
