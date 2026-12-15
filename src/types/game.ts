import type { CrossReferenceSpec, InvestigationMode } from './archive';
export type EvidenceCategory =
  | 'physical'
  | 'documentary'
  | 'digital'
  | 'testimonial'
  | 'forensic';

export type EvidenceTemplate =
  | 'photo'
  | 'letter'
  | 'legal-codicil'
  | 'forensic-report'
  | 'call-log'
  | 'cctv-log'
  | 'receipt'
  | 'newspaper'
  | 'ledger'
  | 'floorplan'
  | 'transcript'
  | 'power-grid'
  | 'safe-cipher'
  | 'police-report';

export interface EvidenceHotspot {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  detail: string;
  clueTag?: string;
}

export interface SpatialBlueprintZone {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  detail: string;
  accent?: 'brass' | 'burgundy' | 'sage' | 'navy';
}

export interface SpatialBlueprintSpec {
  title: string;
  subtitle: string;
  zones: SpatialBlueprintZone[];
  routes?: { fromX: number; fromY: number; toX: number; toY: number; label?: string }[];
}

export interface DocumentField {
  label: string;
  value: string;
  highlight?: boolean;
  suspicious?: boolean;
}

export interface EvidenceDocumentContent {
  headerTitle: string;
  headerSubtitle?: string;
  stampText?: string;
  documentDate?: string;
  referenceCode?: string;
  fields?: DocumentField[];
  paragraphs?: string[];
  tableHeaders?: string[];
  tableRows?: string[][];
  footerNote?: string;
  signatureLine?: string;
  typewriterNote?: string;
}

export interface EvidenceItem {
  id: string;
  code: string;
  title: string;
  englishTitle: string;
  category: EvidenceCategory;
  template: EvidenceTemplate;
  discoveredDate: string;
  locationId: string;
  locationLabel: string;
  summary: string;
  description: string;
  image?: string;
  document?: EvidenceDocumentContent;
  spatialBlueprint?: SpatialBlueprintSpec;
  confirmedFacts: string[];
  uncertainLeads: string[];
  relatedCharacterIds: string[];
  relatedLocationIds: string[];
  relatedEvidenceIds: string[];
  /** Internal QA/scoring weight — NEVER displayed directly to player before case close */
  internalImportance: 'critical' | 'supporting' | 'red-herring' | 'campaign-hook';
  initialDiscovered?: boolean;
  hotspots?: EvidenceHotspot[];
  unlocksPuzzleId?: string;
  audioCue?: 'paper' | 'photo' | 'tape' | 'metal' | 'forensic' | 'folder';
}

export interface InterrogationTopic {
  id: string;
  title: string;
  question: string;
  response: string;
  demeanor: string;
  requiresEvidenceId?: string;
  requiresTopicId?: string;
  unlocksEvidenceIds?: string[];
  unlocksTopicIds?: string[];
  addsTimelineSuggestion?: {
    time: string;
    date: string;
    title: string;
    detail: string;
    reliability: 'verified' | 'unverified' | 'contradicted';
  };
}

export interface EvidencePresentationRule {
  evidenceId: string;
  reaction: string;
  demeanorShift: string;
  exposesContradiction?: boolean;
  contradictionSummary?: string;
  unlocksEvidenceIds?: string[];
  unlocksTopicIds?: string[];
}

export interface TestimonyLine {
  id: string;
  text: string;
  contradictingEvidenceIds?: string[];
  contradictionReaction?: string;
  contradictionSummary?: string;
  isInnocentLie?: boolean;
  innocentLieReason?: string;
  unlocksEvidenceIds?: string[];
}

export interface CharacterProfile {
  id: string;
  name: string;
  englishName: string;
  age: number;
  role: string;
  occupation: string;
  portrait: string;
  relationshipToVictim: string;
  biography: string;
  personality: string;
  initialAlibi: string;
  knownFacts: string[];
  /** Hidden from UI; used only in Case Resolution debrief & automated QA */
  internalSecret: string;
  internalMotive: string;
  /** Optional non-murder personal secret (red herring) */
  personalRedHerring?: {
    title: string;
    detail: string;
    triggerEvidenceId?: string;
  };
  /** Ace Attorney style line-by-line testimony statements */
  testimonyLines?: TestimonyLine[];
  isCulprit?: boolean;
  isVictim?: boolean;
  topics: InterrogationTopic[];
  evidenceReactions: EvidencePresentationRule[];
  defaultFallbackReaction: string;
}

export interface LocationInspectionPoint {
  id: string;
  title: string;
  description: string;
  unlocksEvidenceIds: string[];
}

export interface CaseLocationOverride {
  narrative: string;
  points: LocationInspectionPoint[];
  associatedCharacterIds?: string[];
}

export interface CityLocation {
  id: string;
  name: string;
  englishName: string;
  district: string;
  xPercent: number;
  yPercent: number;
  description: string;
  history: string;
  image?: string;
  relatedCaseIds: string[];
  activeInCase01: boolean;
  inspectionNarrative?: string;
  inspectionPoints?: LocationInspectionPoint[];
  associatedCharacterIds?: string[];
}

export interface PuzzleDefinition {
  id: string;
  title: string;
  type: 'cipher' | 'safe' | 'forensic-time' | 'document-comparison' | 'cross-reference';
  description: string;
  prompt: string;
  requiredEvidenceIds: string[];
  correctAnswer: string;
  acceptedAliases?: string[];
  explanationOnSolve: string;
  unlocksEvidenceIds: string[];
  hintSteps: [string, string];
  /** Optional interactive helper config */
  cipherText?: string;
  keypadLength?: number;
  /** Asymmetric cross-reference puzzle: needs in-game field data AND the Ashford archive. */
  crossReference?: CrossReferenceSpec;
}

export interface HintItem {
  id: string;
  level: 1 | 2 | 3;
  category: string;
  title: string;
  content: string;
}

export interface DeductionRule {
  id: string;
  evidenceIds: [string, string];
  title: string;
  conclusion: string;
  category: 'mechanism' | 'timeline' | 'alibi' | 'motive';
}

export interface ObraDinnSlot {
  id: string;
  prefix: string;
  suffix?: string;
  kind: 'character' | 'time' | 'evidence' | 'deduction';
  correctValues: string[];
  placeholder?: string;
}

export interface SceneReconstructionSpec {
  title: string;
  subtitle: string;
  zones: { id: string; label: string; sublabel: string }[];
  assignments: {
    id: string;
    time: string;
    characterId: string;
    prompt: string;
    correctZoneId: string;
  }[];
}

export interface ResolutionQuestion {
  id: string;
  title: string;
  prompt: string;
  kind: 'single-character' | 'single-choice' | 'multi-evidence' | 'ordered-events' | 'short-text' | 'time-input';
  options?: { id: string; label: string; sublabel?: string }[];
  correctIds?: string[];
  minCorrectEvidence?: number;
  acceptedKeywords?: string[];
  points: number;
  explanation: string;
}

/** Inspector-mode pressure event, fired once when the investigation clock reaches atHour. */
export interface PressureEvent {
  id: string;
  atHour: number;
  title: string;
  description: string;
  tone: 'warning' | 'contradiction';
}

export interface CaseDefinition {
  id: string;
  caseNumber: string;
  title: string;
  englishTitle: string;
  campaignId: string;
  arcName: string;
  category: string;
  difficulty: 'ปานกลาง' | 'ยาก' | 'ยากมาก';
  estimatedMinutes: string;
  incidentDate: string;
  openedDate: string;
  primaryLocationId: string;
  primaryLocationLabel?: string;
  status: 'playable' | 'sealed';
  coverImage: string;
  victimName: string;
  briefingSummary: string;
  briefingReport: string[];
  investigationObjectives: string[];
  /** Case-specific inspection points mapped by Ashford City locationId */
  locationInspections?: Record<string, CaseLocationOverride>;
  /** Optional starter board/timeline/notes seeded on first open */
  starterTimeline?: Omit<TimelineEntry, 'id'>[];
  starterNote?: { title: string; content: string };
  /** Deduction Space combinable pairs */
  deductions?: DeductionRule[];
  /** Obra Dinn-style fill-in-the-blank structured verdict slots (confirmed in batches of 3) */
  obraDinnSlots?: ObraDinnSlot[];
  /** Interactive final crime scene spatial/time reconstruction */
  sceneReconstruction?: SceneReconstructionSpec;
  /** Inspector-mode pressure events (case-specific, fired at hour 8 and 16) */
  pressureEvents?: PressureEvent[];
  /** Carryover intel unlocked for subsequent campaign cases upon closing this case */
  carryoverReward?: {
    id: string;
    title: string;
    detail: string;
  };
  characters: CharacterProfile[];
  evidence: EvidenceItem[];
  puzzles: PuzzleDefinition[];
  hints: HintItem[];
  resolutionQuestions: ResolutionQuestion[];
  caseDebrief: {
    headline: string;
    trueSummary: string[];
    culpritName: string;
    keyBreakdown: { title: string; detail: string }[];
    campaignConnection: string;
  };
}

export type BoardConnectionType = 'supports' | 'contradicts' | 'timeline' | 'motive' | 'alibi';

export interface BoardCardItem {
  id: string;
  kind: 'evidence' | 'character' | 'note';
  refId?: string;
  title: string;
  subtitle?: string;
  noteBody?: string;
  color: 'paper' | 'amber' | 'burgundy' | 'navy' | 'sage';
  x: number;
  y: number;
  ownerTag?: 'D1' | 'D2' | 'BOTH';
  groupTag?: string;
}

export interface BoardConnection {
  id: string;
  fromId: string;
  toId: string;
  type: BoardConnectionType;
  label: string;
}

export interface TimelineEntry {
  id: string;
  date: string;
  time: string;
  title: string;
  location: string;
  characters: string;
  source: string;
  reliability: 'verified' | 'unverified' | 'contradicted';
  notes: string;
  ownerTag: 'D1' | 'D2' | 'BOTH';
}

export interface NotebookEntry {
  id: string;
  title: string;
  category: 'hypothesis' | 'question' | 'observation' | 'contradiction';
  content: string;
  linkedEvidenceIds: string[];
  authorTag: 'D1' | 'D2' | 'BOTH';
  updatedAt: string;
  resolved?: boolean;
}

export interface ResolutionSubmission {
  answers: Record<string, string | string[]>;
  detectiveStatement: string;
  submittedAt: string;
  score: number;
  maxScore: number;
  rank: string;
  breakdown: {
    questionId: string;
    title: string;
    correct: boolean;
    earnedPoints: number;
    maxPoints: number;
    explanation: string;
  }[];
  evidenceCoverage: {
    found: number;
    total: number;
    missedIds: string[];
  };
}

export interface CaseProgressState {
  caseId: string;
  startedAt: string;
  lastPlayedAt: string;
  discoveredEvidenceIds: string[];
  examinedEvidenceIds: string[];
  visitedLocationIds: string[];
  completedInspectionPointIds: string[];
  askedTopicIds: string[];
  presentedEvidenceLog: Record<string, string[]>;
  exposedContradictions: string[];
  solvedPuzzleIds: string[];
  revealedHintIds: string[];
  boardCards: BoardCardItem[];
  boardConnections: BoardConnection[];
  timelineEntries: TimelineEntry[];
  notebookEntries: NotebookEntry[];
  resolutionDraft: Record<string, string | string[]>;
  detectiveStatementDraft: string;
  submittedResolution?: ResolutionSubmission;
  closed: boolean;
  /** In-game investigation clock (Inspector mode: 3 days × 8h = 24h) */
  hoursUsed?: number;
  triggeredPressureEvents?: string[];
  /** Witness cooperation stakes: 3 wrong evidence presentations → witness calls lawyer */
  witnessMistakes?: Record<string, number>;
  witnessLawyeredIds?: string[];
  /** Cross-examination lines already broken */
  brokenTestimonyLineIds?: string[];
  /** Deduction Space unlocked conclusions */
  unlockedDeductionIds?: string[];
  /** Obra Dinn fill-in-the-blank draft & confirmed slot IDs (locked in groups of 3) */
  obraDinnDraft?: Record<string, string>;
  confirmedObraDinnSlotIds?: string[];
  /** Crime Scene Reconstruction assignments */
  reconstructionDraft?: Record<string, string>;
  /** 2-Player Independent Dual Submission drafts */
  dualDraftD1?: Record<string, string | string[]>;
  dualDraftD2?: Record<string, string | string[]>;
  dualSubmissionStage?: 'joint' | 'd1-drafting' | 'handoff-to-d2' | 'd2-drafting' | 'comparing';
}

export type DifficultyMode = 'rookie' | 'detective' | 'inspector';

export interface GameSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  ambienceVolume: number;
  muted: boolean;
  textScale: 'normal' | 'large' | 'xlarge';
  reducedMotion: boolean;
  detectiveOneName: string;
  detectiveTwoName: string;
  language: 'th' | 'th-en';
  difficultyMode: DifficultyMode;
  /** full-coop: everything in-game • asymmetric: hot-seat roles (A field / B archive) • physical: archive on paper or a second device */
  investigationMode: InvestigationMode;
  /** Open every case regardless of campaign order (default: off = cases unlock in order) */
  campaignFreePlay: boolean;
}

export interface SaveSlotSnapshot {
  slotId: string;
  label: string;
  savedAt: string;
  activeCaseId: string | null;
  cases: Record<string, CaseProgressState>;
}

export interface SaveFileExport {
  schemaVersion: 1;
  app: 'THE_DETECTIVE_FILES';
  exportedAt: string;
  settings: GameSettings;
  activeCaseId: string | null;
  cases: Record<string, CaseProgressState>;
  manualSlots: SaveSlotSnapshot[];
}

export type AppScreen =
  | 'main-menu'
  | 'headquarters'
  | 'case-briefing'
  | 'workspace'
  | 'settings'
  | 'credits';

export type WorkspaceTab =
  | 'board'
  | 'evidence'
  | 'map'
  | 'interrogation'
  | 'puzzles'
  | 'timeline'
  | 'notebook'
  | 'archive'
  | 'resolution';
