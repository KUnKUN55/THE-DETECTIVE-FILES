export interface CampaignCaseOverview {
  id: string;
  caseNumber: string;
  title: string;
  englishTitle: string;
  arc: 'Arc I: รอยร้าวแห่งตระกูล' | 'Arc II: เงามืดปี 1979' | 'Arc III: เครือข่ายแอชฟอร์ด';
  category: string;
  difficulty: 'ปานกลาง' | 'ยาก' | 'ยากมาก';
  estimatedMinutes: string;
  status: 'playable' | 'sealed';
  coverImage: string;
  summary: string;
  unlockedByCaseId?: string;
}

export const ASHFORD_CAMPAIGN = {
  id: 'the-ashford-files',
  title: 'THE ASHFORD FILES',
  thaiTitle: 'แฟ้มคดีลับแห่งเมืองแอชฟอร์ด',
  tagline: 'สิบสองคดีที่ดูราวกับไร้ความเกี่ยวข้อง — จนกว่าเส้นด้ายสีแดงจะเชื่อมทุกเงามืดเข้าหากัน',
  totalPlannedCases: 12,
  arcs: [
    'Arc I: รอยร้าวแห่งตระกูล',
    'Arc II: เงามืดปี 1979',
    'Arc III: เครือข่ายแอชฟอร์ด',
  ] as const,
};

export const CAMPAIGN_CASE_LIST: CampaignCaseOverview[] = [
  {
    id: 'case-01-locked-room',
    caseNumber: 'CASE 01',
    title: 'ห้องปิดตายแห่งคฤหาสน์แบล็กวูด',
    englishTitle: 'THE LOCKED ROOM',
    arc: 'Arc I: รอยร้าวแห่งตระกูล',
    category: 'Murder Mystery • Locked Room',
    difficulty: 'ยาก',
    estimatedMinutes: '60–120 นาที',
    status: 'playable',
    coverImage: '/images/crime-scene-study.jpg',
    summary:
      'เอ็ดเวิร์ด แบล็กวูด มหาเศรษฐีผู้ทรงอิทธิพลถูกพบเสียชีวิตภายในห้องทำงานส่วนตัวที่ล็อกจากด้านใน หน้าต่างปิดสนิท นาฬิกาหยุดเดินที่ 22:45 น. และทุกคนในคฤหาสน์ต่างซ่อนความลับบางอย่างไว้',
  },
  {
    id: 'case-02-missing-letter',
    caseNumber: 'CASE 02',
    title: 'จดหมายที่หายไปจากศาลาว่าการ',
    englishTitle: 'THE MISSING LETTER',
    arc: 'Arc I: รอยร้าวแห่งตระกูล',
    category: 'Document Mystery • Political',
    difficulty: 'ปานกลาง',
    estimatedMinutes: '60–90 นาที',
    status: 'playable',
    coverImage: '/images/detective-office-bg.jpg',
    unlockedByCaseId: 'case-01-locked-room',
    summary:
      'จดหมายปิดผนึกถึง ส.ส. เรจินัลด์ ฮาร์เกรฟส์ หายไปจากห้องทำงานศาลาว่าการ สำเนาสองฉบับมีข้อความขัดแย้งกัน และลายน้ำกระดาษเผยผู้บงการตัวจริงในศาลาว่าการ',
  },
  {
    id: 'case-03-last-passenger',
    caseNumber: 'CASE 03',
    title: 'ผู้โดยสารคนสุดท้ายขบวนสายเหนือ',
    englishTitle: 'THE LAST PASSENGER',
    arc: 'Arc I: รอยร้าวแห่งตระกูล',
    category: 'Railway Mystery • Timeline',
    difficulty: 'ยาก',
    estimatedMinutes: '75–120 นาที',
    status: 'playable',
    coverImage: '/images/railway-station-noir.jpg',
    summary:
      'ผู้ส่งสารลับ แดเนียล บรูคส์ หายตัวไปจากตู้นอนล็อกกลอนบนรถไฟด่วนสายเหนือ 22:10 น. พยานหลายคนให้การเวลาขัดแย้งกันทั้งหมด ต้องไขปริศนาเวลาหยุดขบวนและแผนผังตู้รถไฟ',
  },
  {
    id: 'case-04-false-identity',
    caseNumber: 'CASE 04',
    title: 'ตัวตนที่ถูกสวมรอย',
    englishTitle: 'THE FALSE IDENTITY',
    arc: 'Arc I: รอยร้าวแห่งตระกูล',
    category: 'Identity Mystery • Archival',
    difficulty: 'ยาก',
    estimatedMinutes: '60–100 นาที',
    status: 'playable',
    coverImage: '/images/medical-lab-noir.jpg',
    summary:
      'นักลงทุนลึกลับ วิกเตอร์ ฮอลโลเวย์ กว้านซื้อที่ดินท่าเรือเก่าแต่ทะเบียนโบสถ์เซนต์แมรีกลับถูกฉีกหาย ตรวจสอบประวัติการศึกษา ทันตกรรม และหลุมศพปี 1979 เพื่อเปิดโปงตัวตนที่แท้จริง',
  },
  {
    id: 'case-05-forgotten-evidence',
    caseNumber: 'CASE 05',
    title: 'หลักฐานที่ถูกลืมจากปี 1979',
    englishTitle: 'THE FORGOTTEN EVIDENCE',
    arc: 'Arc II: เงามืดปี 1979',
    category: 'Cold Case • Forensics',
    difficulty: 'ยากมาก',
    estimatedMinutes: '90–150 นาที',
    status: 'playable',
    coverImage: '/images/old-harbor-rain.jpg',
    summary:
      'กล่องวัตถุพยาน #79-04 จากโศกนาฏกรรมไฟไหม้โกดัง 7 เมื่อ 15 ปีก่อนถูกค้นพบในห้องใต้ดินเรือนจำเวสต์บริดจ์ เปิดโปงการใส่ร้ายหัวหน้าคนงานท่าเรือและผู้วางเพลิงตัวจริง',
  },
  {
    id: 'case-06-silent-witness',
    caseNumber: 'CASE 06',
    title: 'พยานผู้ปิดปากเงียบ',
    englishTitle: 'THE SILENT WITNESS',
    arc: 'Arc II: เงามืดปี 1979',
    category: 'Psychological Mystery',
    difficulty: 'ยาก',
    estimatedMinutes: '75–110 นาที',
    status: 'playable',
    coverImage: '/images/detective-office-bg.jpg',
    summary:
      'นักเปียโนประจำโรงแรมริเวอร์ไซด์ปฏิเสธที่จะให้ปากคำหลังเห็นเหตุร้ายในห้องสูท 504 คุณต้องถอดความจริงจากภาพโพลารอยด์ บันทึกลิฟต์-คีย์การ์ด และช่วยน้องชายของเธอให้ปลอดภัย',
  },
  {
    id: 'case-07-empty-office',
    caseNumber: 'CASE 07',
    title: 'ห้องทำงานที่ว่างเปล่า',
    englishTitle: 'THE EMPTY OFFICE',
    arc: 'Arc II: เงามืดปี 1979',
    category: 'Missing Person • Corporate',
    difficulty: 'ยาก',
    estimatedMinutes: '75–120 นาที',
    status: 'playable',
    coverImage: '/images/medical-lab-noir.jpg',
    summary:
      'ผู้ตรวจสอบบัญชีอาวุโสหายตัวไปจากชั้น 4 ธนาคารเอกชนแวนเดอร์บิลต์พร้อมไฟล์คอมพิวเตอร์เข้ารหัส แต่ระบบกลับบันทึกการ Logout หลังจากเขาหายตัวไปแล้ว 40 นาที!',
  },
  {
    id: 'case-08-blackwood-legacy',
    caseNumber: 'CASE 08',
    title: 'มรดกสีเลือดแห่งตระกูลแบล็กวูด',
    englishTitle: 'THE BLACKWOOD LEGACY',
    arc: 'Arc II: เงามืดปี 1979',
    category: 'Family Mystery • Multi-Case',
    difficulty: 'ยากมาก',
    estimatedMinutes: '90–150 นาที',
    status: 'playable',
    coverImage: '/images/blackwood-mansion-ext.jpg',
    summary:
      'เมื่อหอเอกสารปีกตะวันออกของคฤหาสน์แบล็กวูดถูกเปิดออก คนร้ายลอบวางยาจูเลียนเพื่อชิงกุญแจพันธสัญญาปี 1924 ที่เชื่อมโยงตระกูลแบล็กวูดกับคดีที่ 01–07 ทั้งหมด',
  },
  {
    id: 'case-09-false-alibi',
    caseNumber: 'CASE 09',
    title: 'พยานยืนยันที่อยู่ที่เป็นไปไม่ได้',
    englishTitle: 'THE FALSE ALIBI',
    arc: 'Arc III: เครือข่ายแอชฟอร์ด',
    category: 'Alibi & Spatial Deduction',
    difficulty: 'ยากมาก',
    estimatedMinutes: '90–130 นาที',
    status: 'playable',
    coverImage: '/images/royal-theatre-noir.jpg',
    summary:
      'สายข่าวคนสำคัญถูกวางยาพิษในบ็อกซ์ VIP โรงละครหลวงแอชฟอร์ดระหว่างคืนงานกาล่า ผู้ต้องสงสัยทุกคนมีพยานยืนยันที่อยู่แน่นหนา — จนกว่าคุณจะค้นพบอุโมงค์รถไฟใต้ดินยุคสงคราม!',
  },
  {
    id: 'case-10-archive',
    caseNumber: 'CASE 10',
    title: 'ประวัติศาสตร์ที่ถูกเขียนใหม่',
    englishTitle: 'THE ARCHIVE',
    arc: 'Arc III: เครือข่ายแอชฟอร์ด',
    category: 'Historical Investigation',
    difficulty: 'ยากมาก',
    estimatedMinutes: '90–150 นาที',
    status: 'playable',
    coverImage: '/images/archives-museum-noir.jpg',
    summary:
      'กฎบัตรก่อตั้งเมืองแอชฟอร์ดปี 1898 ในหอจดหมายเหตุสูญหายและถูกแทนที่ด้วยฉบับปลอมเพื่อลบชื่อตระกูลผู้ก่อตั้งลำดับที่เจ็ด ตรวจหมึก โฉนด และตู้เก็บรหัสเพื่อกู้ความจริงคืนมา',
  },
  {
    id: 'case-11-connection',
    caseNumber: 'CASE 11',
    title: 'เส้นด้ายแห่งเครือข่าย',
    englishTitle: 'THE CONNECTION',
    arc: 'Arc III: เครือข่ายแอชฟอร์ด',
    category: 'Complex Investigation',
    difficulty: 'ยากมาก',
    estimatedMinutes: '120–180 นาที',
    status: 'playable',
    coverImage: '/images/ashford-city-map.jpg',
    summary:
      'หนอนบ่อนไส้ระดับสูงในกองบัญชาการตำรวจแอชฟอร์ดกำลังทำลายวัตถุพยานและส่งข่าวให้เครือข่าย เชื่อมโยงรหัสลับจากคดีที่ 01–10 เพื่อกระชากหน้ากากคนทรยศในเครื่องแบบ!',
  },
  {
    id: 'case-12-final-truth',
    caseNumber: 'CASE 12',
    title: 'ความจริงบทสุดท้ายแห่งแอชฟอร์ด',
    englishTitle: 'THE FINAL TRUTH',
    arc: 'Arc III: เครือข่ายแอชฟอร์ด',
    category: 'Grand Finale',
    difficulty: 'ยากมาก',
    estimatedMinutes: '120–180 นาที',
    status: 'playable',
    coverImage: '/images/archives-museum-noir.jpg',
    summary:
      'คืนคริสต์มาสอีฟ ณ ห้องนิรภัยผู้ก่อตั้งปี 1898 พิพิธภัณฑ์แอชฟอร์ด — รวบรวมความจริงจากทุกคดีเพื่อเปิดโปง "THE ARCHITECT" หัวหน้าสูงสุดของ The Ashford Syndicate และปิดฉากความมืดยาวนานสิบห้าปี',
  },
];
