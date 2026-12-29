import { describe, expect, it } from 'vitest';
import {
  ALL_WORKS,
  AUTHORS,
  AUTHORS_BY_ID,
  MOVEMENTS_BY_ID,
  READING_LISTS,
  TIMELINE_ERAS,
  WORKS_BY_ID,
} from '../src/data';

const REQUIRED_27_TITLES = [
  '包法利夫人',
  '红与黑',
  '悲惨世界',
  '巴黎圣母院',
  '基督山伯爵',
  '战争与和平',
  '安娜·卡列尼娜',
  '罪与罚',
  '卡拉马佐夫兄弟',
  '傲慢与偏见',
  '简·爱',
  '呼啸山庄',
  '远大前程',
  '双城记',
  '百年孤独',
  '老人与海',
  '了不起的盖茨比',
  '白鲸',
  '堂吉诃德',
  '变形记',
  '局外人',
  '飘',
  '红楼梦',
  '西游记',
  '三国演义',
  '水浒传',
  '儒林外史',
];

describe('World Literature Academy — 52 Classics Catalog Integrity', () => {
  it('contains at least 50 world literature classics with unique IDs', () => {
    expect(ALL_WORKS.length).toBeGreaterThanOrEqual(50);
    const uniqueIds = new Set(ALL_WORKS.map((w) => w.id));
    expect(uniqueIds.size).toBe(ALL_WORKS.length);
  });

  it('covers all 27 explicitly required classic titles', () => {
    const titles = new Set(ALL_WORKS.map((w) => w.title));
    for (const req of REQUIRED_27_TITLES) {
      expect(titles.has(req), `Missing required classic: ${req}`).toBe(true);
    }
  });

  it('verifies every work has complete, non-empty 13-module study data and valid references', () => {
    const eraIds = new Set(TIMELINE_ERAS.map((e) => e.id));

    for (const work of ALL_WORKS) {
      expect(AUTHORS_BY_ID[work.authorId], `${work.id} invalid authorId`).toBeDefined();
      expect(MOVEMENTS_BY_ID[work.movementId], `${work.id} invalid movementId`).toBeDefined();
      expect(eraIds.has(work.eraId), `${work.id} invalid eraId`).toBe(true);

      // Core text blocks must be genuinely written (no blank stubs)
      expect(work.spoilerFreePitch.length, `${work.id} pitch too short`).toBeGreaterThan(20);
      expect(work.creationBackground.length, `${work.id} creationBackground`).toBeGreaterThan(30);
      expect(work.literarySignificance.length, `${work.id} literarySignificance`).toBeGreaterThan(30);
      expect(work.historicalContext.length, `${work.id} historicalContext`).toBeGreaterThan(30);
      expect(work.spoilerFreeGuide.entryTips.length, `${work.id} entryTips`).toBeGreaterThan(20);
      expect(work.spoilerFreeGuide.watchFor.length, `${work.id} watchFor`).toBeGreaterThanOrEqual(3);

      // Chapters
      expect(work.chapters.length, `${work.id} chapters count`).toBeGreaterThanOrEqual(5);
      for (const ch of work.chapters) {
        expect(ch.safeTitle.length).toBeGreaterThan(1);
        expect(ch.summary.length).toBeGreaterThan(25);
        expect(ch.closeReading.length).toBeGreaterThan(25);
        expect(ch.startChapter).toBeGreaterThanOrEqual(1);
        expect(ch.endChapter).toBeLessThanOrEqual(work.totalChapters);
      }

      // Characters & Relationships
      expect(work.characters.length, `${work.id} characters count`).toBeGreaterThanOrEqual(5);
      const charIds = new Set(work.characters.map((c) => c.id));
      for (const c of work.characters) {
        expect(c.safeRole.length).toBeGreaterThan(2);
        expect(c.stages.length, `${work.id}:${c.id} stages`).toBeGreaterThanOrEqual(2);
        expect(c.fate.length, `${work.id}:${c.id} fate`).toBeGreaterThan(10);
      }

      expect(work.relationships.length, `${work.id} relationships count`).toBeGreaterThanOrEqual(5);
      for (const rel of work.relationships) {
        expect(charIds.has(rel.fromId), `${work.id} bad rel fromId ${rel.fromId}`).toBe(true);
        expect(charIds.has(rel.toId), `${work.id} bad rel toId ${rel.toId}`).toBe(true);
      }

      // Themes, techniques, symbols, passages, legal links
      expect(work.themes.length, `${work.id} themes`).toBeGreaterThanOrEqual(3);
      expect(work.writingTechniques.length, `${work.id} techniques`).toBeGreaterThanOrEqual(3);
      expect(work.symbols.length, `${work.id} symbols`).toBeGreaterThanOrEqual(3);
      expect(work.passages.length, `${work.id} passages`).toBeGreaterThanOrEqual(2);
      expect(work.externalLinks.length, `${work.id} externalLinks`).toBeGreaterThanOrEqual(2);

      // Copyright compliance: in-copyright works must NOT claim public-domain verbatim quote
      if (work.copyrightStatus === 'in-copyright') {
        for (const p of work.passages) {
          expect(
            p.isPublicDomainQuote,
            `${work.id} is in-copyright so passage must be paraphrase, not public-domain quote`
          ).toBe(false);
        }
      }
    }
  });

  it('verifies all reading lists and authors link to valid records', () => {
    expect(AUTHORS.length).toBeGreaterThanOrEqual(35);
    for (const list of READING_LISTS) {
      expect(list.workIds.length).toBeGreaterThanOrEqual(5);
      for (const wid of list.workIds) {
        expect(WORKS_BY_ID[wid], `Reading list ${list.id} references missing work ${wid}`).toBeDefined();
      }
    }
  });
});
