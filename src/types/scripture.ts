export type CorpusCategory =
  | 'Shruti'
  | 'Smriti'
  | 'Itihasa'
  | 'Purana'
  | 'Agama & Tantra'
  | 'Stotra & Grantha';

export type SubCategory =
  | 'Veda Samhita'
  | 'Brahmana & Aranyaka'
  | 'Principal Upanishad'
  | 'Dharmashastra'
  | 'Vedanga'
  | 'Darshana & Sutra'
  | 'Mahakavya & Gita'
  | 'Mahapurana'
  | 'Upapurana'
  | 'Shaiva Agama'
  | 'Vaishnava Samhita'
  | 'Shakta Tantra'
  | 'Stotra & Sahasranama'
  | 'Glossary & Lineage';

export type CanonicalSchemaType = 'Veda' | 'Upanishad' | 'Itihasa' | 'Purana' | 'Sutra' | 'Agama';

export interface ChapterContextBrief {
  speaker: string;
  listener: string;
  setting: string;
  whyItMatters: string;
  canonicalFormat: CanonicalSchemaType;
  attribution: string;
}

export interface ChapterInfo {
  id: string;
  number: string;
  title: string;
  sanskritTitle: string;
  verseCount: number;
  contextBrief?: ChapterContextBrief;
}

export interface ScriptureEntry {
  id: string;
  code: string; // Short citation prefix e.g. RV, BG, YS, ISHA
  title: string;
  sanskritTitle: string;
  iastTitle: string;
  category: CorpusCategory;
  subCategory: SubCategory;
  traditionRishi: string;
  deityTattva: string;
  divisionLabel: string; // e.g. "Mandalas", "Adhyayas", "Kandas", "Padas"
  totalDivisions: number;
  estimatedVerses: number;
  languagesAvailable: ('Sanskrit' | 'IAST' | 'Hindi' | 'Hinglish' | 'Urdu' | 'English')[];
  hasSwaras: boolean;
  summary: string;
  chapters: ChapterInfo[];
}

export interface WordMeaning {
  word: string;
  iast: string;
  meaning: string;
  grammar?: string;
}

export interface Verse {
  id: string;
  scriptureId: string;
  chapterId: string;
  citation: string; // e.g., "BG 2.47", "RV 1.1.1", "Isha 1", "YS 1.2"
  aliases: string[];
  verseNumber: string;
  sanskrit: string; // Plain Devanagari without swaras
  sanskritSwara?: string; // With Vedic swara accent marks (Udatta/Anudatta/Svarita)
  iast: string;
  hindi: string;
  hinglish?: string;
  urdu?: string;
  english: string;
  plainEssence?: string;
  padachheda: WordMeaning[];
  chhandas?: string;
  rishi?: string;
  devata?: string;
  commentarySummary: string;
  traditionCommentaries?: { tradition: string; note: string }[];
  characterIds?: string[];
  tags: string[];
}

export interface ChapterChunkPayload {
  scriptureId: string;
  chapterId: string;
  attribution: string;
  contextBrief: ChapterContextBrief;
  verses: Verse[];
}

export interface Subhashita {
  id: string;
  sanskrit: string;
  iast: string;
  hindi: string;
  hinglish?: string;
  urdu?: string;
  english: string;
  source: string;
  citationTarget?: string;
}

export interface GlossaryEntry {
  term: string;
  devanagari: string;
  category: string;
  definition: string;
  aliases?: string[];
}

export interface LineageNode {
  era: string;
  sampradaya: string;
  acharyas: string;
  foundationalTexts: string;
  overview: string;
}

export type AppView =
  | 'universe'
  | 'learn'
  | 'journeys'
  | 'deck'
  | 'link'
  | 'character'
  | 'home'
  | 'index'
  | 'reader'
  | 'search'
  | 'bookmarks'
  | 'documentation';

export type UiLanguageCode =
  | 'en'
  | 'hi'
  | 'hinglish'
  | 'ur'
  | 'sa'
  | 'mr'
  | 'ta'
  | 'te'
  | 'bn'
  | 'kn'
  | 'ml'
  | 'gu'
  | 'or'
  | 'pa'
  | 'iast';

export type SampradayaLens =
  | 'All'
  | 'Vaiṣṇava'
  | 'Śaiva'
  | 'Śākta'
  | 'Smārta'
  | 'Yoga & Darśana'
  | 'Vedic & Ṛṣi'
  | 'Gāṇapatya';

export type DeckId =
  | 'supreme-trimurti'
  | 'vedic-devas'
  | 'devi-shakti'
  | 'vishnu-avataras'
  | 'shiva-forms'
  | 'puranic-devas'
  | 'grahas-nakshatras'
  | 'rishis-prajapatis'
  | 'ramayana'
  | 'mahabharata'
  | 'krishna-world'
  | 'asuras-rakshasas'
  | 'saints-acharyas'
  | 'nagas-yakshas'
  | 'kings-lineages'
  | 'tantra-siddhas'
  | 'sacred-places'
  | 'sacred-objects'
  | 'pre-vedic-origins'
  | 'regional-folk';

export interface DeckDefinition {
  id: DeckId;
  name: string;
  sanskritName: string;
  darkColor: string;
  lightColor: string;
  description: string;
  motif:
    | 'om'
    | 'flame'
    | 'yantra'
    | 'chakra'
    | 'trishul'
    | 'lotus'
    | 'sun'
    | 'veena'
    | 'bow'
    | 'conch'
    | 'flute'
    | 'vajra'
    | 'rudraksha';
}

export interface CharacterSourceRef {
  label: string;
  scriptureId?: string;
  chapterId?: string;
  citationQuery?: string;
}

export interface TraditionPerspective {
  tradition: string;
  summary: string;
}

export interface CosmosCharacter {
  id: string;
  cardNumber: string;
  name: string;
  sanskrit: string;
  iast: string;
  deckId: DeckId;
  lenses: SampradayaLens[];
  hook: string;
  biography: string;
  traditionViews?: TraditionPerspective[];
  artAttribution?: string;
  image?: string;
  attributes: { label: string; value: string }[];
  sources: CharacterSourceRef[];
  featured?: boolean;
}

export type RelationGroupLabel =
  | 'Family & Lineage'
  | 'Teacher–Disciple'
  | 'Devotion & Ally'
  | 'Avatāra & Form'
  | 'Adversary'
  | 'Author & Text'
  | 'Sacred Place & Object'
  | 'Linked Story';

export type RelationshipType =
  | 'Parent–Child'
  | 'Sibling'
  | 'Spouse / Consort'
  | 'Ancestor–Descendant'
  | 'Twin / Half-Sibling'
  | 'Foster / Adoptive Kin'
  | 'Rishi Gotra Lineage'
  | 'Dynastic Heir'
  | 'Guru–Shishya'
  | 'Spiritual Mentor'
  | 'Scriptural Debater'
  | 'Astra Preceptor'
  | 'Devotee–Deity'
  | 'Messenger / Envoy'
  | 'Charioteer & Ally'
  | 'Oath Companion'
  | 'Avatara Descent'
  | 'Shakti Manifestation'
  | 'Rudra / Aspect'
  | 'Vahana (Mount)'
  | 'Vyuha / Emanation'
  | 'Adversary / Duel'
  | 'Boon & Curse'
  | 'Cosmic Test'
  | 'Author / Seer of Text'
  | 'Scribe / Transmitter'
  | 'Bhashyakara (Commentator)'
  | 'Sacred Guardian'
  | 'Pilgrimage Tirtha'
  | 'Astra / Emblem Wielder'
  | 'Crafted / Forged Object'
  | 'Rescued / Liberated';

export interface CosmosEdge {
  id: string;
  from: string;
  to: string;
  relationFromTo: string;
  relationToFrom: string;
  groupLabel: RelationGroupLabel;
  relationType?: RelationshipType;
  headline: string;
  story: string;
  sources: string[];
  scriptureCitation?: string;
}

export interface JourneyStop {
  characterId: string;
  title: string;
  narrative: string;
  scriptureCitation?: string;
}

export interface JourneyQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface JourneyTrail {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  stops: JourneyStop[];
  quiz: JourneyQuizQuestion[];
}

export interface LearningModule {
  id: string;
  title: string;
  subtitle: string;
  scriptureId?: string;
  chapterId?: string;
  citationQuery?: string;
  journeyId?: string;
  characterId?: string;
  estimatedMinutes: number;
  keyTakeaway: string;
  reflectionQuestion: string;
}

export interface LearningStage {
  stageNumber: 1 | 2 | 3 | 4;
  levelLabel: string;
  title: string;
  sanskritTitle: string;
  goal: string;
  howToStudy: string;
  modules: LearningModule[];
}

export interface LearningProgressState {
  completedModuleIds: string[];
  completedQuizScores: Record<string, { score: number; total: number; completedAt: string }>;
  reflections: Record<string, string>;
}

export type FontSizeScale = 'S' | 'M' | 'L' | 'XL';
export type ReaderLayout = 'stacked' | 'columns';

export interface ReaderSettings {
  theme: 'light' | 'dark';
  fontSize: FontSizeScale;
  layout: ReaderLayout;
  showSanskrit: boolean;
  showSwaras: boolean;
  showIast: boolean;
  showHindi: boolean;
  showHinglish: boolean;
  showUrdu: boolean;
  showEnglish: boolean;
  showPlainEssence: boolean;
  showPadachheda: boolean;
  uiLanguage: UiLanguageCode;
}

export interface BookmarkRecord {
  verseId: string;
  citation: string;
  note: string;
  savedAt: string;
}

export interface FeedbackReportInput {
  targetType: 'character' | 'story' | 'verse' | 'universe';
  targetId: string;
  targetLabel: string;
  category: 'Citation' | 'Translation' | 'Relationship' | 'Sanskrit Spelling' | 'Other';
  message: string;
}

export interface DiagnosticCheckResult {
  id: string;
  name: string;
  status: 'passed' | 'warning' | 'failed';
  detail: string;
  metrics: string;
}

export interface DiagnosticReport {
  timestamp: string;
  overallStatus: 'Verified' | 'Degraded' | 'Failed';
  aiStatus: 'Connected' | 'Local Offline Commentary Fallback Active';
  checks: DiagnosticCheckResult[];
}
