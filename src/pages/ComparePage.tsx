import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GitCompareArrows, Lock, ShieldCheck } from 'lucide-react';
import { ALL_WORKS, AUTHORS_BY_ID, MOVEMENTS_BY_ID, WORKS_BY_ID } from '../data';
import { useReader } from '../context/ReaderContext';
import { BookCover } from '../components/BookCover';

const PRESET_PAIRS: Array<{ label: string; a: string; b: string }> = [
  { label: '包法利夫人 vs 安娜·卡列尼娜', a: 'madame-bovary', b: 'anna-karenina' },
  { label: '红与黑 vs 远大前程', a: 'red-and-black', b: 'great-expectations' },
  { label: '简·爱 vs 呼啸山庄', a: 'jane-eyre', b: 'wuthering-heights' },
  { label: '罪与罚 vs 局外人', a: 'crime-and-punishment', b: 'the-stranger' },
  { label: '战争与和平 vs 红楼梦', a: 'war-and-peace', b: 'dream-of-red-chamber' },
  { label: '1984 vs 变形记', a: '1984', b: 'metamorphosis' },
];

export const ComparePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { state, getBookProgress } = useReader();

  const initialA = searchParams.get('a') && WORKS_BY_ID[searchParams.get('a')!]
    ? searchParams.get('a')!
    : 'madame-bovary';
  const initialB =
    initialA === 'anna-karenina' ? 'madame-bovary' : 'anna-karenina';

  const [bookAId, setBookAId] = useState(initialA);
  const [bookBId, setBookBId] = useState(initialB);

  const bookA = WORKS_BY_ID[bookAId] ?? ALL_WORKS[0];
  const bookB = WORKS_BY_ID[bookBId] ?? ALL_WORKS[1];

  const progA = getBookProgress(bookA.id);
  const progB = getBookProgress(bookB.id);
  const bothFinished =
    !state.strictSpoilerGuard ||
    (progA.status === 'finished' && progB.status === 'finished');

  const rows: Array<{ label: string; a: string; b: string }> = [
    {
      label: '作者与国别',
      a: `${AUTHORS_BY_ID[bookA.authorId]?.name}（${bookA.country}）`,
      b: `${AUTHORS_BY_ID[bookB.authorId]?.name}（${bookB.country}）`,
    },
    {
      label: '成书年份与流派',
      a: `${bookA.yearDisplay} · ${MOVEMENTS_BY_ID[bookA.movementId]?.name}`,
      b: `${bookB.yearDisplay} · ${MOVEMENTS_BY_ID[bookB.movementId]?.name}`,
    },
    {
      label: '体量与难度',
      a: `${bookA.totalChapters} ${bookA.chapterUnit} · 约 ${bookA.estimatedHours} 小时（${bookA.difficulty}）`,
      b: `${bookB.totalChapters} ${bookB.chapterUnit} · 约 ${bookB.estimatedHours} 小时（${bookB.difficulty}）`,
    },
    {
      label: '叙事视角',
      a: bookA.compareProfile.narrativePOV,
      b: bookB.compareProfile.narrativePOV,
    },
    {
      label: '结构美学',
      a: bookA.compareProfile.structuralStyle,
      b: bookB.compareProfile.structuralStyle,
    },
    {
      label: '阅读节奏',
      a: bookA.compareProfile.pace,
      b: bookB.compareProfile.pace,
    },
    {
      label: '情感基调',
      a: bookA.compareProfile.emotionalTone,
      b: bookB.compareProfile.emotionalTone,
    },
    {
      label: '无剧透横向特征',
      a: bookA.compareProfile.spoilerFreeSummary,
      b: bookB.compareProfile.spoilerFreeSummary,
    },
  ];

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="eyebrow">
          <GitCompareArrows size={14} /> Cross-Work Literary Comparison
        </div>
        <h1 className="page-title">世界名著横向比较实验室</h1>
        <p className="page-subtitle">
          把跨越国界与时代的两部经典并置观察，看清叙事视角、流派美学与文化土壤的异同。涉及结局与悲剧结构的深层对照受防剧透严格保护。
        </p>
      </div>

      {/* Presets */}
      <div className="chip-row">
        {PRESET_PAIRS.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`chip-btn ${bookAId === p.a && bookBId === p.b ? 'active' : ''}`}
            onClick={() => {
              setBookAId(p.a);
              setBookBId(p.b);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Selectors */}
      <div className="grid-2">
        <div className="card stack-sm">
          <label className="small muted" htmlFor="compare-a">
            作品 A
          </label>
          <select
            id="compare-a"
            className="select"
            value={bookA.id}
            onChange={(e) => setBookAId(e.target.value)}
          >
            {ALL_WORKS.map((w) => (
              <option key={w.id} value={w.id}>
                《{w.title}》— {AUTHORS_BY_ID[w.authorId]?.name}
              </option>
            ))}
          </select>
          <Link to={`/book/${bookA.id}`} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <BookCover work={bookA} size="sm" />
            <div>
              <strong className="serif" style={{ fontSize: 17 }}>
                {bookA.title}
              </strong>
              <div className="small muted">
                进度：{progA.status === 'finished' ? '已读完' : progA.status === 'reading' ? `在读第${progA.currentChapter}${bookA.chapterUnit}` : '未读'}
              </div>
            </div>
          </Link>
        </div>

        <div className="card stack-sm">
          <label className="small muted" htmlFor="compare-b">
            作品 B
          </label>
          <select
            id="compare-b"
            className="select"
            value={bookB.id}
            onChange={(e) => setBookBId(e.target.value)}
          >
            {ALL_WORKS.map((w) => (
              <option key={w.id} value={w.id}>
                《{w.title}》— {AUTHORS_BY_ID[w.authorId]?.name}
              </option>
            ))}
          </select>
          <Link to={`/book/${bookB.id}`} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <BookCover work={bookB} size="sm" />
            <div>
              <strong className="serif" style={{ fontSize: 17 }}>
                {bookB.title}
              </strong>
              <div className="small muted">
                进度：{progB.status === 'finished' ? '已读完' : progB.status === 'reading' ? `在读第${progB.currentChapter}${bookB.chapterUnit}` : '未读'}
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Safe Comparison Table */}
      <section className="card stack-sm">
        <div className="row-between">
          <h2 className="serif" style={{ margin: 0, fontSize: 19 }}>
            无剧透横向维度对照
          </h2>
          <span className="badge badge-safe">
            <ShieldCheck size={13} /> 100% 零剧透
          </span>
        </div>

        <div className="stack-sm">
          {rows.map((r) => (
            <div
              key={r.label}
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'var(--bg-muted)',
              }}
            >
              <div className="small" style={{ color: 'var(--accent)', fontWeight: 700, marginBottom: 6 }}>
                {r.label}
              </div>
              <div className="grid-2">
                <div>
                  <div className="small muted">《{bookA.title}》</div>
                  <div className="small">{r.a}</div>
                </div>
                <div>
                  <div className="small muted">《{bookB.title}》</div>
                  <div className="small">{r.b}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Spoiler-Gated Deep Comparison */}
      <section className="card stack-sm">
        <h2 className="serif" style={{ margin: 0, fontSize: 19 }}>
          结局命运与终极母题深度对照
        </h2>
        {bothFinished ? (
          <div className="grid-2">
            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--safe-soft)',
              }}
            >
              <strong className="serif">《{bookA.title}》终局对照视角</strong>
              <p className="reading-prose" style={{ margin: '6px 0 0' }}>
                {bookA.compareProfile.finishedDeepInsight}
              </p>
            </div>
            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--safe-soft)',
              }}
            >
              <strong className="serif">《{bookB.title}》终局对照视角</strong>
              <p className="reading-prose" style={{ margin: '6px 0 0' }}>
                {bookB.compareProfile.finishedDeepInsight}
              </p>
            </div>
          </div>
        ) : (
          <div className="spoiler-lock">
            <div className="spoiler-lock-header">
              <Lock size={15} />
              <span>深度结局对照已锁定（严格防剧透）</span>
            </div>
            <p className="spoiler-lock-hint">
              只有当《{bookA.title}》与《{bookB.title}》两部作品均被标记为「已经读完」后，此处才会解锁涉及结局与人物归宿的深度对比评论。
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
