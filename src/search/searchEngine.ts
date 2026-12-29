import type {
  AuthorProfile,
  BookNote,
  BookProgress,
  LiteraryMovement,
  LiteraryWork,
} from '../types/literature';
import {
  projectChapters,
  projectCharacters,
  projectSymbols,
  projectThemes,
} from '../engine/spoilerGuard';

export interface SearchHit {
  id: string;
  kind: 'work' | 'author' | 'movement' | 'character' | 'chapter' | 'note';
  title: string;
  subtitle: string;
  snippet: string;
  route: string;
  bookId?: string;
  badge: string;
}

export interface SearchOutput {
  hits: SearchHit[];
  shieldedSpoilerCount: number;
}

function includesQuery(text: string, q: string): boolean {
  return text.toLowerCase().includes(q);
}

/**
 * Spoiler-aware global search engine.
 * When strictSpoilerGuard is ON:
 * - Locked chapter summaries, locked character fates, unintroduced characters,
 *   and locked deep thematic analyses are NEVER returned in hits.
 * - Instead, shieldedSpoilerCount increments without revealing which book or spoiler matched.
 */
export function runSpoilerSafeSearch(params: {
  query: string;
  works: LiteraryWork[];
  authors: AuthorProfile[];
  movements: LiteraryMovement[];
  notes: BookNote[];
  progressByBook: Record<string, BookProgress>;
  strictSpoilerGuard: boolean;
}): SearchOutput {
  const q = params.query.trim().toLowerCase();
  if (!q) {
    return { hits: [], shieldedSpoilerCount: 0 };
  }

  const hits: SearchHit[] = [];
  let shieldedSpoilerCount = 0;

  // 1. Authors (always spoiler-free biographical metadata)
  for (const author of params.authors) {
    if (
      includesQuery(author.name, q) ||
      includesQuery(author.originalName, q) ||
      includesQuery(author.country, q) ||
      includesQuery(author.epithet, q) ||
      includesQuery(author.bio, q) ||
      author.styleDNA.some((s) => includesQuery(s, q))
    ) {
      hits.push({
        id: `author:${author.id}`,
        kind: 'author',
        title: author.name,
        subtitle: `${author.originalName} · ${author.country} (${author.lifespan})`,
        snippet: author.epithet + ' — ' + author.bio.slice(0, 72) + '…',
        route: `/authors/${author.id}`,
        badge: '作家',
      });
    }
  }

  // 2. Movements (historical literary context, spoiler-free)
  for (const mv of params.movements) {
    if (
      includesQuery(mv.name, q) ||
      includesQuery(mv.englishName, q) ||
      includesQuery(mv.summary, q) ||
      mv.coreTraits.some((t) => includesQuery(t, q))
    ) {
      hits.push({
        id: `movement:${mv.id}`,
        kind: 'movement',
        title: mv.name,
        subtitle: `${mv.englishName} · ${mv.period}`,
        snippet: mv.summary,
        route: `/movements#${mv.id}`,
        badge: '流派',
      });
    }
  }

  // 3. Works + spoiler-gated deep entities
  for (const work of params.works) {
    const progress = params.progressByBook[work.id];

    // Safe metadata match (strictly spoiler-free fields only!)
    const safeWorkMatch =
      includesQuery(work.title, q) ||
      includesQuery(work.originalTitle, q) ||
      includesQuery(work.country, q) ||
      includesQuery(work.spoilerFreePitch, q) ||
      includesQuery(work.openingHook, q) ||
      includesQuery(work.creationBackground, q) ||
      includesQuery(work.historicalContext, q) ||
      includesQuery(work.literarySignificance, q) ||
      work.safeTags.some((t) => includesQuery(t, q));

    if (safeWorkMatch) {
      hits.push({
        id: `work:${work.id}`,
        kind: 'work',
        title: work.title,
        subtitle: `${work.originalTitle} · ${work.country} · ${work.yearDisplay}`,
        snippet: work.spoilerFreePitch,
        route: `/book/${work.id}`,
        bookId: work.id,
        badge: '名著',
      });
    }

    // Characters (strictly gated by introChapter, unlocked stages, and fate lock)
    const charViews = projectCharacters(work, progress, params.strictSpoilerGuard);
    for (const cv of charViews) {
      const c = cv.character;
      if (!cv.introduced) {
        // Check if query matched a hidden character or their fate -> count as shielded, NEVER return!
        const hiddenMatch =
          includesQuery(c.name, q) ||
          includesQuery(c.safeRole, q) ||
          includesQuery(c.fate, q) ||
          c.stages.some((s) => includesQuery(s.development, q));
        if (hiddenMatch) shieldedSpoilerCount += 1;
        continue;
      }

      const unlockedMatch =
        includesQuery(c.name, q) ||
        (c.originalName ? includesQuery(c.originalName, q) : false) ||
        includesQuery(c.safeRole, q) ||
        c.safeTraits.some((t) => includesQuery(t, q)) ||
        cv.unlockedStages.some((s) => includesQuery(s.development, q)) ||
        (cv.fateUnlocked && includesQuery(c.fate, q));

      if (unlockedMatch) {
        hits.push({
          id: `char:${work.id}:${c.id}`,
          kind: 'character',
          title: `${c.name}（${work.title}）`,
          subtitle: `${c.safeRole} · 第 ${c.introChapter} ${work.chapterUnit}登场`,
          snippet: cv.fateUnlocked
            ? `命运归宿已解锁：${c.fate.slice(0, 74)}…`
            : `初始印象：${c.safeTraits.join(' / ')}（后续命运已受防剧透保护）`,
          route: `/book/${work.id}?tab=characters`,
          bookId: work.id,
          badge: '人物',
        });
      } else {
        // Did it match a locked stage or locked fate?
        const lockedFateOrStageMatch =
          (!cv.fateUnlocked && includesQuery(c.fate, q)) ||
          c.stages
            .filter((s) => !cv.unlockedStages.includes(s))
            .some((s) => includesQuery(s.development, q));
        if (lockedFateOrStageMatch) shieldedSpoilerCount += 1;
      }
    }

    // Chapters (only unlocked chapters can match summary/closeReading)
    const chViews = projectChapters(work, progress, params.strictSpoilerGuard);
    for (const chv of chViews) {
      const ch = chv.chapter;
      if (chv.unlocked) {
        if (
          includesQuery(ch.safeTitle, q) ||
          includesQuery(ch.summary, q) ||
          includesQuery(ch.closeReading, q) ||
          includesQuery(ch.craftHighlight, q)
        ) {
          hits.push({
            id: `chapter:${work.id}:${ch.id}`,
            kind: 'chapter',
            title: `${work.title} · ${ch.rangeLabel} ${ch.safeTitle}`,
            subtitle: `已解锁章节精读`,
            snippet: ch.summary.slice(0, 80) + '…',
            route: `/book/${work.id}?tab=chapters`,
            bookId: work.id,
            badge: '精读',
          });
        }
      } else {
        if (
          includesQuery(ch.summary, q) ||
          includesQuery(ch.closeReading, q)
        ) {
          shieldedSpoilerCount += 1;
        }
      }
    }

    // Themes & Symbols locked spoiler counting
    const themeViews = projectThemes(work, progress, params.strictSpoilerGuard);
    for (const tv of themeViews) {
      if (!tv.deepUnlocked && includesQuery(tv.theme.deepAnalysis, q)) {
        shieldedSpoilerCount += 1;
      }
    }
    const symViews = projectSymbols(work, progress, params.strictSpoilerGuard);
    for (const sv of symViews) {
      if (!sv.deepUnlocked && includesQuery(sv.symbol.deepMeaning, q)) {
        shieldedSpoilerCount += 1;
      }
    }
  }

  // 4. User's own notes
  for (const note of params.notes) {
    if (includesQuery(note.title, q) || includesQuery(note.content, q)) {
      hits.push({
        id: `note:${note.id}`,
        kind: 'note',
        title: note.title || '阅读笔记',
        subtitle: `更新于 ${note.updatedAt.slice(0, 10)}`,
        snippet: note.content.slice(0, 80),
        route: `/book/${note.bookId}?tab=notes`,
        bookId: note.bookId,
        badge: '笔记',
      });
    }
  }

  return { hits, shieldedSpoilerCount };
}
