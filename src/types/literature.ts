export type ReadingStatus = 'unread' | 'reading' | 'finished';

export type Region =
  | '法国'
  | '俄国'
  | '英国'
  | '美国'
  | '拉丁美洲'
  | '西班牙与欧洲大陆'
  | '德语区'
  | '中国'
  | '日本与东方'
  | '古希腊与意大利';

export type Difficulty = '入门' | '进阶' | '史诗';

export type CopyrightStatus = 'public-domain' | 'in-copyright';

export type RelationCategory = '血缘家族' | '情感羁绊' | '理念冲突' | '师友同盟' | '社会阶层';

export interface BookCoverPalette {
  bg: string;
  accent: string;
  ink: string;
  motif: 'arch' | 'waves' | 'compass' | 'laurel' | 'scroll' | 'lattice' | 'sun';
}

export interface SpoilerFreeGuide {
  entryTips: string;
  readingPacing: string;
  structureOverview: string;
  watchFor: string[];
}

export interface ChapterStudy {
  id: string;
  index: number;
  rangeLabel: string;
  startChapter: number;
  endChapter: number;
  unlockChapter: number;
  safeTitle: string;
  beforeReadingHint: string;
  summary: string;
  closeReading: string;
  craftHighlight: string;
  keyQuestion: string;
}

export interface CharacterStage {
  unlockChapter: number;
  title: string;
  development: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  originalName?: string;
  introChapter: number;
  importance: '核心' | '重要' | '关键配角';
  safeRole: string;
  safeTraits: string[];
  stages: CharacterStage[];
  fate: string;
}

export interface CharacterRelation {
  id: string;
  fromId: string;
  toId: string;
  category: RelationCategory;
  unlockChapter: number;
  safeLabel: string;
  revealChapter?: number;
  revealedLabel?: string;
  description: string;
}

export interface ThemeEntry {
  id: string;
  title: string;
  unlockChapter: number;
  safeIntro: string;
  deepAnalysis: string;
}

export interface TechniqueEntry {
  id: string;
  name: string;
  unlockChapter: number;
  explanation: string;
  exampleNote: string;
}

export interface SymbolEntry {
  id: string;
  symbol: string;
  unlockChapter: number;
  earlyCue: string;
  deepMeaning: string;
}

export interface PassageEntry {
  id: string;
  chapterRef: string;
  unlockChapter: number;
  context: string;
  excerptOrParaphrase: string;
  isPublicDomainQuote: boolean;
  commentary: string;
}

export interface ExternalLink {
  label: string;
  url: string;
  kind: '公版原著' | '维基文库' | '百科导读' | '豆瓣条目' | '开放图书馆';
}

export interface CompareProfile {
  narrativePOV: string;
  structuralStyle: string;
  pace: string;
  emotionalTone: string;
  spoilerFreeSummary: string;
  finishedDeepInsight: string;
}

export interface LiteraryWork {
  id: string;
  title: string;
  originalTitle: string;
  authorId: string;
  year: number;
  yearDisplay: string;
  country: string;
  region: Region;
  language: string;
  movementId: string;
  eraId: string;
  totalChapters: number;
  chapterUnit: '章' | '回' | '幕' | '卷' | '篇' | '部';
  estimatedHours: number;
  difficulty: Difficulty;
  copyrightStatus: CopyrightStatus;
  palette: BookCoverPalette;
  spoilerFreePitch: string;
  openingHook: string;
  safeTags: string[];
  creationBackground: string;
  literarySignificance: string;
  historicalContext: string;
  spoilerFreeGuide: SpoilerFreeGuide;
  chapters: ChapterStudy[];
  characters: CharacterProfile[];
  relationships: CharacterRelation[];
  themes: ThemeEntry[];
  writingTechniques: TechniqueEntry[];
  symbols: SymbolEntry[];
  passages: PassageEntry[];
  externalLinks: ExternalLink[];
  compareProfile: CompareProfile;
}

export interface AuthorProfile {
  id: string;
  name: string;
  originalName: string;
  lifespan: string;
  birthYear: number;
  country: string;
  region: Region;
  movementIds: string[];
  epithet: string;
  bio: string;
  styleDNA: string[];
  literaryLegacy: string;
}

export interface LiteraryMovement {
  id: string;
  name: string;
  englishName: string;
  period: string;
  startYear: number;
  regionFocus: string;
  summary: string;
  coreTraits: string[];
  historicalRoots: string;
  readingEntryAdvice: string;
  keyAuthorIds: string[];
  keyWorkIds: string[];
}

export interface TimelineEra {
  id: string;
  name: string;
  period: string;
  startYear: number;
  endYear: number;
  summary: string;
  culturalShift: string;
  milestones: {
    yearDisplay: string;
    title: string;
    detail: string;
    workId?: string;
  }[];
}

export interface ReadingList {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  targetReader: string;
  description: string;
  workIds: string[];
}

export interface BookProgress {
  bookId: string;
  status: ReadingStatus;
  currentChapter: number;
  updatedAt: string;
  startedAt?: string;
  finishedAt?: string;
}

export interface BookNote {
  id: string;
  bookId: string;
  chapterRef?: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface DiaryEntry {
  id: string;
  date: string;
  bookId?: string;
  chapterLabel?: string;
  mood: '沉浸' | '震撼' | '思辨' | '治愈' | '重读';
  title: string;
  content: string;
  createdAt: string;
}

export type ThemeMode = 'light' | 'dark' | 'sepia';

export interface ReaderState {
  strictSpoilerGuard: boolean;
  theme: ThemeMode;
  fontSize: 'sm' | 'md' | 'lg';
  progressByBook: Record<string, BookProgress>;
  favorites: string[];
  notes: BookNote[];
  diary: DiaryEntry[];
}
