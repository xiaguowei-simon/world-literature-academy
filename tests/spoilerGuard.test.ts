import { describe, expect, it } from 'vitest';
import { ALL_WORKS, AUTHORS, MOVEMENTS, WORKS_BY_ID } from '../src/data';
import {
  getDefaultProgress,
  isFateUnlocked,
  projectChapters,
  projectCharacters,
  projectPassages,
  projectRelationships,
  projectSymbols,
  projectThemes,
} from '../src/engine/spoilerGuard';
import { runSpoilerSafeSearch } from '../src/search/searchEngine';
import { DEFAULT_READER_STATE, exportReaderStateJSON, parseImportedReaderState } from '../src/storage/readerStorage';
import type { BookProgress } from '../src/types/literature';

describe('Strict Anti-Spoiler Engine', () => {
  it('defaults to strictSpoilerGuard = true in reader state', () => {
    expect(DEFAULT_READER_STATE.strictSpoilerGuard).toBe(true);
  });

  it('locks all chapter analyses and character fates when status is unread', () => {
    for (const work of ALL_WORKS) {
      const unread = getDefaultProgress(work.id);
      const chapters = projectChapters(work, unread, true);
      const chars = projectCharacters(work, unread, true);

      expect(isFateUnlocked(work, unread, true)).toBe(false);
      expect(chapters.every((c) => !c.unlocked), `${work.id} leaked chapter while unread`).toBe(
        true
      );
      expect(chars.every((c) => !c.fateUnlocked), `${work.id} leaked fate while unread`).toBe(true);
      expect(
        chars.every((c) => c.unlockedStages.length === 0),
        `${work.id} leaked character stage while unread`
      ).toBe(true);
    }
  });

  it('progressively unlocks chapters, characters, relations, themes, symbols, and passages as currentChapter advances', () => {
    const work = WORKS_BY_ID['great-expectations'] ?? ALL_WORKS[0];
    const firstUnlock = work.chapters[0].unlockChapter;
    const midChapter = Math.max(firstUnlock, Math.floor(work.totalChapters / 2));

    const early: BookProgress = {
      bookId: work.id,
      status: 'reading',
      currentChapter: firstUnlock,
      updatedAt: '2026-01-01T00:00:00Z',
    };
    const mid: BookProgress = {
      bookId: work.id,
      status: 'reading',
      currentChapter: midChapter,
      updatedAt: '2026-01-02T00:00:00Z',
    };
    const finished: BookProgress = {
      bookId: work.id,
      status: 'finished',
      currentChapter: work.totalChapters,
      updatedAt: '2026-01-03T00:00:00Z',
    };

    if (firstUnlock > 1) {
      const beforeFirst: BookProgress = {
        bookId: work.id,
        status: 'reading',
        currentChapter: 1,
        updatedAt: '2026-01-01T00:00:00Z',
      };
      expect(projectChapters(work, beforeFirst, true)[0].unlocked).toBe(false);
    }

    const earlyUnlocked = projectChapters(work, early, true).filter((c) => c.unlocked).length;
    const midUnlocked = projectChapters(work, mid, true).filter((c) => c.unlocked).length;
    const finUnlocked = projectChapters(work, finished, true).filter((c) => c.unlocked).length;

    expect(earlyUnlocked).toBeGreaterThanOrEqual(1);
    expect(midUnlocked).toBeGreaterThanOrEqual(earlyUnlocked);
    expect(finUnlocked).toBe(work.chapters.length);

    expect(isFateUnlocked(work, early, true)).toBe(false);
    expect(isFateUnlocked(work, mid, true)).toBe(false);
    expect(isFateUnlocked(work, finished, true)).toBe(true);

    expect(projectRelationships(work, finished, true).every((r) => r.unlocked)).toBe(true);
    expect(projectThemes(work, finished, true).every((t) => t.deepUnlocked)).toBe(true);
    expect(projectSymbols(work, finished, true).every((s) => s.deepUnlocked)).toBe(true);
    expect(projectPassages(work, finished, true).every((p) => p.unlocked)).toBe(true);
  });

  it('never leaks locked character fates or locked chapter details in global search when strict mode is ON', () => {
    const work = WORKS_BY_ID['madame-bovary'] ?? ALL_WORKS[0];
    // Pick a distinctive phrase from the protagonist's locked fate that is NOT in safe metadata
    const primaryChar = work.characters[0];
    const fateToken = primaryChar.fate.slice(0, 8).trim();

    const unreadSearch = runSpoilerSafeSearch({
      query: fateToken,
      works: [work],
      authors: AUTHORS,
      movements: MOVEMENTS,
      notes: [],
      progressByBook: {},
      strictSpoilerGuard: true,
    });

    // Must NOT return the character fate snippet while unread
    const leakedCharHit = unreadSearch.hits.find(
      (h) => h.kind === 'character' && h.snippet.includes(fateToken)
    );
    expect(leakedCharHit).toBeUndefined();
    expect(unreadSearch.shieldedSpoilerCount).toBeGreaterThan(0);

    // Once marked finished, the exact same query unlocks cleanly
    const finishedSearch = runSpoilerSafeSearch({
      query: fateToken,
      works: [work],
      authors: AUTHORS,
      movements: MOVEMENTS,
      notes: [],
      progressByBook: {
        [work.id]: {
          bookId: work.id,
          status: 'finished',
          currentChapter: work.totalChapters,
          updatedAt: '2026-01-03T00:00:00Z',
        },
      },
      strictSpoilerGuard: true,
    });

    expect(finishedSearch.hits.some((h) => h.kind === 'character')).toBe(true);
    expect(finishedSearch.shieldedSpoilerCount).toBe(0);
  });

  it('round-trips local reader backup JSON cleanly', () => {
    const sample = {
      ...DEFAULT_READER_STATE,
      favorites: ['madame-bovary'],
      progressByBook: {
        'madame-bovary': {
          bookId: 'madame-bovary',
          status: 'reading' as const,
          currentChapter: 10,
          updatedAt: '2026-01-05T12:00:00Z',
        },
      },
    };
    const json = exportReaderStateJSON(sample);
    const restored = parseImportedReaderState(json);
    expect(restored).not.toBeNull();
    expect(restored?.favorites).toEqual(['madame-bovary']);
    expect(restored?.progressByBook['madame-bovary']?.currentChapter).toBe(10);
    expect(parseImportedReaderState('invalid json')).toBeNull();
  });
});
