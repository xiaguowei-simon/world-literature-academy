import type {
  BookProgress,
  CharacterProfile,
  CharacterRelation,
  ChapterStudy,
  LiteraryWork,
  PassageEntry,
  SymbolEntry,
  TechniqueEntry,
  ThemeEntry,
} from '../types/literature';

export interface SpoilerContext {
  strictSpoilerGuard: boolean;
  progress: BookProgress;
}

export function getDefaultProgress(bookId: string): BookProgress {
  return {
    bookId,
    status: 'unread',
    currentChapter: 0,
    updatedAt: '',
  };
}

/**
 * Returns the highest chapter number currently unlocked for a book.
 * - If strictSpoilerGuard is OFF, all chapters are unlocked (Infinity).
 * - If status === 'finished', all chapters are unlocked (Infinity).
 * - If status === 'reading', returns clamped currentChapter (at least 1).
 * - If status === 'unread', returns 0 (only strictly spoiler-free intro unlocked).
 */
export function getEffectiveChapter(
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
): number {
  if (!strictSpoilerGuard) return Number.POSITIVE_INFINITY;
  if (!progress || progress.status === 'unread') return 0;
  if (progress.status === 'finished') return Number.POSITIVE_INFINITY;
  return Math.max(0, Math.min(work.totalChapters, progress.currentChapter));
}

export function isChapterUnlocked(
  unlockChapter: number,
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
): boolean {
  const effective = getEffectiveChapter(work, progress, strictSpoilerGuard);
  return unlockChapter <= effective;
}

export function isFateUnlocked(
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
): boolean {
  if (!strictSpoilerGuard) return true;
  if (!progress) return false;
  return progress.status === 'finished' || progress.currentChapter >= work.totalChapters;
}

export interface SafeChapterView {
  chapter: ChapterStudy;
  unlocked: boolean;
  lockReason: string;
}

export function projectChapters(
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
): SafeChapterView[] {
  return work.chapters.map((chapter) => {
    const unlocked = isChapterUnlocked(chapter.unlockChapter, work, progress, strictSpoilerGuard);
    return {
      chapter,
      unlocked,
      lockReason: `读至第 ${chapter.unlockChapter} ${work.chapterUnit}（或标记已读完）后自动解锁精读内容`,
    };
  });
}

export interface SafeCharacterView {
  character: CharacterProfile;
  introduced: boolean;
  unlockedStages: CharacterProfile['stages'];
  lockedStagesCount: number;
  fateUnlocked: boolean;
  nextUnlockChapter: number | null;
}

export function projectCharacters(
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
): SafeCharacterView[] {
  const effective = getEffectiveChapter(work, progress, strictSpoilerGuard);
  const fateUnlocked = isFateUnlocked(work, progress, strictSpoilerGuard);

  return work.characters.map((character) => {
    // Characters who appear at chapter 1 are visible in safe introductory mode even before starting,
    // unless their introChapter > 1 (later arrivals stay masked while unread/before introChapter).
    const introduced = !strictSpoilerGuard
      ? true
      : character.introChapter <= 1 || character.introChapter <= effective;

    const unlockedStages = character.stages.filter((s) => s.unlockChapter <= effective);
    const lockedStages = character.stages.filter((s) => s.unlockChapter > effective);
    const nextUnlockChapter =
      !introduced
        ? character.introChapter
        : lockedStages.length > 0
          ? Math.min(...lockedStages.map((s) => s.unlockChapter))
          : null;

    return {
      character,
      introduced,
      unlockedStages,
      lockedStagesCount: lockedStages.length,
      fateUnlocked,
      nextUnlockChapter,
    };
  });
}

export interface SafeRelationView {
  relation: CharacterRelation;
  unlocked: boolean;
  label: string;
  isRevealedTwist: boolean;
}

export function projectRelationships(
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
): SafeRelationView[] {
  const effective = getEffectiveChapter(work, progress, strictSpoilerGuard);
  const charViews = projectCharacters(work, progress, strictSpoilerGuard);
  const introducedIds = new Set(charViews.filter((c) => c.introduced).map((c) => c.character.id));

  return work.relationships.map((relation) => {
    const endpointsIntroduced =
      introducedIds.has(relation.fromId) && introducedIds.has(relation.toId);
    const unlocked = !strictSpoilerGuard
      ? true
      : endpointsIntroduced &&
        (relation.unlockChapter <= 1 || relation.unlockChapter <= effective);

    const twistRevealed =
      !strictSpoilerGuard ||
      (relation.revealChapter !== undefined && relation.revealChapter <= effective);

    const label =
      twistRevealed && relation.revealedLabel ? relation.revealedLabel : relation.safeLabel;

    return {
      relation,
      unlocked,
      label,
      isRevealedTwist: Boolean(twistRevealed && relation.revealedLabel),
    };
  });
}

export interface SafeThemeView {
  theme: ThemeEntry;
  deepUnlocked: boolean;
}

export function projectThemes(
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
): SafeThemeView[] {
  return work.themes.map((theme) => ({
    theme,
    deepUnlocked: isChapterUnlocked(theme.unlockChapter, work, progress, strictSpoilerGuard),
  }));
}

export interface SafeTechniqueView {
  technique: TechniqueEntry;
  unlocked: boolean;
}

export function projectTechniques(
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
): SafeTechniqueView[] {
  return work.writingTechniques.map((technique) => ({
    technique,
    unlocked: isChapterUnlocked(technique.unlockChapter, work, progress, strictSpoilerGuard),
  }));
}

export interface SafeSymbolView {
  symbol: SymbolEntry;
  deepUnlocked: boolean;
}

export function projectSymbols(
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
): SafeSymbolView[] {
  return work.symbols.map((symbol) => ({
    symbol,
    deepUnlocked: isChapterUnlocked(symbol.unlockChapter, work, progress, strictSpoilerGuard),
  }));
}

export interface SafePassageView {
  passage: PassageEntry;
  unlocked: boolean;
}

export function projectPassages(
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
): SafePassageView[] {
  return work.passages.map((passage) => ({
    passage,
    unlocked: isChapterUnlocked(passage.unlockChapter, work, progress, strictSpoilerGuard),
  }));
}

export function getProgressPercent(work: LiteraryWork, progress?: BookProgress): number {
  if (!progress || progress.status === 'unread') return 0;
  if (progress.status === 'finished') return 100;
  if (work.totalChapters <= 0) return 0;
  return Math.min(99, Math.max(1, Math.round((progress.currentChapter / work.totalChapters) * 100)));
}

export function getUnlockStats(
  work: LiteraryWork,
  progress: BookProgress | undefined,
  strictSpoilerGuard: boolean
) {
  const chapters = projectChapters(work, progress, strictSpoilerGuard);
  const characters = projectCharacters(work, progress, strictSpoilerGuard);
  const relations = projectRelationships(work, progress, strictSpoilerGuard);
  return {
    unlockedChapters: chapters.filter((c) => c.unlocked).length,
    totalChapterBlocks: chapters.length,
    unlockedCharacters: characters.filter((c) => c.introduced).length,
    totalCharacters: characters.length,
    unlockedRelations: relations.filter((r) => r.unlocked).length,
    totalRelations: relations.length,
    fateUnlocked: isFateUnlocked(work, progress, strictSpoilerGuard),
  };
}
