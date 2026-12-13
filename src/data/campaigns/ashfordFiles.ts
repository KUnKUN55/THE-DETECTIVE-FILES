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
    status: 'sealed',
    coverImage: '/images/detective-office-bg.jpg',
    unlockedByCaseId: 'case-01-locked-room',
    summary:
      'จดหมายปิดผนึกถึง ส.ส. เรจินัลด์ ฮาร์เกรฟส์ หายไปจากห้องทำงานศาลาว่าการ สำเนาสองฉบับมีข้อความขัดแย้งกัน และลายมือในแฟ้มเก่าเผยรอยร้าวทางการเมืองของเมืองแอชฟอร์ด',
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
    status: 'sealed',
    coverImage: '/images/old-harbor-rain.jpg',
    summary:
      'พยานสำคัญหายตัวไปอย่างลึกลับระหว่างขบวนรถไฟกลางคืนจากสถานีเก่าแอชฟอร์ด พยานหกคนให้การเวลาขัดแย้งกันทั้งหมด',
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
    status: 'sealed',
    coverImage: '/images/medical-lab-noir.jpg',
    summary:
      'บุคคลลึกลับปรากฏตัวโดยใช้ชื่อและเอกสารการศึกษาของเหยื่อที่ควรเสียชีวิตไปตั้งแต่ปี 1979 ตรวจสอบทะเบียนโบสถ์เซนต์แมรีและสุสานแอชฟอร์ดเพื่อหาความจริง',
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
    status: 'sealed',
    coverImage: '/images/old-harbor-rain.jpg',
    summary:
      'กล่องวัตถุพยานจากโศกนาฏกรรมไฟไหม้โกดัง 7 เมื่อ 15 ปีก่อนถูกค้นพบในห้องใต้ดินเรือนจำเวสต์บริดจ์ เปิดโปงความผิดพลาดของคำพิพากษาในอดีต',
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
    status: 'sealed',
    coverImage: '/images/detective-office-bg.jpg',
    summary:
      'พยานเพียงคนเดียวในเหตุการณ์โรงแรมริเวอร์ไซด์ปฏิเสธที่จะเอ่ยปาก คุณต้องถอดความจริงจากภาพถ่าย ใบเสร็จ และคำให้การของคนรอบข้าง',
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
    status: 'sealed',
    coverImage: '/images/medical-lab-noir.jpg',
    summary:
      'ผู้ตรวจสอบบัญชีระดับสูงของธนาคารเอกชนแวนเดอร์บิลต์หายตัวไปพร้อมบันทึกการเข้าออกอาคารที่ถูกแก้ไขและไฟล์คอมพิวเตอร์เข้ารหัส',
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
    status: 'sealed',
    coverImage: '/images/blackwood-mansion-ext.jpg',
    summary:
      'ความลับสามชั่วอายุคนของตระกูลแบล็กวูดและกองทุน Vespera Trust ถูกเปิดออก ต้องเชื่อมโยงหลักฐานย้อนกลับไปตั้งแต่คดีที่ 01',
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
    status: 'sealed',
    coverImage: '/images/ashford-city-map.jpg',
    summary:
      'ผู้ต้องสงสัยห้าคนต่างมีพยานยืนยันที่อยู่แน่นหนาในคืนงานเลี้ยงโรงละครหลวง แต่เส้นทางรถไฟใต้ดินและเวลาจริงไม่สามารถเป็นจริงพร้อมกันได้',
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
    status: 'sealed',
    coverImage: '/images/detective-office-bg.jpg',
    summary:
      'เอกสารก่อตั้งเมืองในหอจดหมายเหตุสูญหายและถูกแทนที่ด้วยฉบับดัดแปลง เปิดเผยรายชื่อผู้อยู่เบื้องหลังการลบประวัติศาสตร์เมืองแอชฟอร์ด',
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
    status: 'sealed',
    coverImage: '/images/ashford-city-map.jpg',
    summary:
      'คดีทั้งหมดเริ่มผูกโยงกันเป็นเครือข่ายเดียว สร้างแผนผังความสัมพันธ์ข้ามบุคคล สถานที่ และบัญชีลับเพื่อระบุตัวหัวหน้าเครือข่าย',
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
    status: 'sealed',
    coverImage: '/images/blackwood-mansion-ext.jpg',
    summary:
      'บทสรุปใหญ่ของแคมเปญ THE ASHFORD FILES รวบรวมหลักฐานจากทุกแฟ้มคดีเพื่อเปิดโปง The Ashford Syndicate และปิดฉากความมืดยาวนานสิบห้าปี',
  },
];
