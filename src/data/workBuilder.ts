import type {
  BookCoverPalette,
  CharacterProfile,
  CharacterRelation,
  ChapterStudy,
  CompareProfile,
  CopyrightStatus,
  Difficulty,
  ExternalLink,
  LiteraryWork,
  PassageEntry,
  Region,
  SpoilerFreeGuide,
  SymbolEntry,
  TechniqueEntry,
  ThemeEntry,
} from '../types/literature';

export interface WorkInput {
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
  chapterUnit: LiteraryWork['chapterUnit'];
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
  chapters: Array<{
    rangeLabel: string;
    startChapter: number;
    endChapter: number;
    unlockChapter?: number;
    safeTitle: string;
    beforeReadingHint: string;
    summary: string;
    closeReading: string;
    craftHighlight: string;
    keyQuestion: string;
  }>;
  characters: Array<{
    id: string;
    name: string;
    originalName?: string;
    introChapter: number;
    importance: CharacterProfile['importance'];
    safeRole: string;
    safeTraits: string[];
    stages: CharacterProfile['stages'];
    fate: string;
  }>;
  relationships: Array<{
    fromId: string;
    toId: string;
    category: CharacterRelation['category'];
    unlockChapter: number;
    safeLabel: string;
    revealChapter?: number;
    revealedLabel?: string;
    description: string;
  }>;
  themes: Array<{
    title: string;
    unlockChapter: number;
    safeIntro: string;
    deepAnalysis: string;
  }>;
  writingTechniques: Array<{
    name: string;
    unlockChapter: number;
    explanation: string;
    exampleNote: string;
  }>;
  symbols: Array<{
    symbol: string;
    unlockChapter: number;
    earlyCue: string;
    deepMeaning: string;
  }>;
  passages: Array<{
    chapterRef: string;
    unlockChapter: number;
    context: string;
    excerptOrParaphrase: string;
    isPublicDomainQuote: boolean;
    commentary: string;
  }>;
  externalLinks: ExternalLink[];
  compareProfile: CompareProfile;
}

export function buildWork(input: WorkInput): LiteraryWork {
  const chapters: ChapterStudy[] = input.chapters.map((c, idx) => ({
    id: `${input.id}-ch-${idx + 1}`,
    index: idx + 1,
    rangeLabel: c.rangeLabel,
    startChapter: c.startChapter,
    endChapter: c.endChapter,
    unlockChapter: c.unlockChapter ?? c.startChapter,
    safeTitle: c.safeTitle,
    beforeReadingHint: c.beforeReadingHint,
    summary: c.summary,
    closeReading: c.closeReading,
    craftHighlight: c.craftHighlight,
    keyQuestion: c.keyQuestion,
  }));

  const relationships: CharacterRelation[] = input.relationships.map((r, idx) => ({
    id: `${input.id}-rel-${idx + 1}`,
    ...r,
  }));

  const themes: ThemeEntry[] = input.themes.map((t, idx) => ({
    id: `${input.id}-theme-${idx + 1}`,
    ...t,
  }));

  const writingTechniques: TechniqueEntry[] = input.writingTechniques.map((t, idx) => ({
    id: `${input.id}-tech-${idx + 1}`,
    ...t,
  }));

  const symbols: SymbolEntry[] = input.symbols.map((s, idx) => ({
    id: `${input.id}-sym-${idx + 1}`,
    ...s,
  }));

  const passages: PassageEntry[] = input.passages.map((p, idx) => ({
    id: `${input.id}-pas-${idx + 1}`,
    ...p,
  }));

  return {
    ...input,
    chapters,
    relationships,
    themes,
    writingTechniques,
    symbols,
    passages,
  };
}
