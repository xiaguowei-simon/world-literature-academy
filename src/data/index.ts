import type { LiteraryWork } from '../types/literature';
import { AUTHORS, AUTHORS_BY_ID } from './authors';
import { MOVEMENTS, MOVEMENTS_BY_ID } from './movements';
import { TIMELINE_ERAS } from './timeline';
import { READING_LISTS } from './readingLists';
import { WORKS_FRANCE } from './worksFrance';
import { WORKS_RUSSIA } from './worksRussia';
import { WORKS_BRITAIN_CLASSIC } from './worksBritainClassic';
import { WORKS_BRITAIN_MODERN } from './worksBritainModern';
import { WORKS_AMERICAS } from './worksAmericas';
import { WORKS_EUROPE } from './worksEurope';
import { WORKS_ASIA } from './worksAsia';

export const ALL_WORKS: LiteraryWork[] = [
  ...WORKS_FRANCE,
  ...WORKS_RUSSIA,
  ...WORKS_BRITAIN_CLASSIC,
  ...WORKS_BRITAIN_MODERN,
  ...WORKS_AMERICAS,
  ...WORKS_EUROPE,
  ...WORKS_ASIA,
];

export const WORKS_BY_ID: Record<string, LiteraryWork> = Object.fromEntries(
  ALL_WORKS.map((w) => [w.id, w])
);

export { AUTHORS, AUTHORS_BY_ID, MOVEMENTS, MOVEMENTS_BY_ID, TIMELINE_ERAS, READING_LISTS };
