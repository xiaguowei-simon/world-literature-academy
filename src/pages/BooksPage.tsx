import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, Clock, Filter, Search } from 'lucide-react';
import { ALL_WORKS, AUTHORS_BY_ID, MOVEMENTS } from '../data';
import { useReader } from '../context/ReaderContext';
import { BookCover } from '../components/BookCover';
import { getProgressPercent } from '../engine/spoilerGuard';
import type { Difficulty, ReadingStatus, Region } from '../types/literature';

const REGIONS: Array<'全部' | Region> = [
  '全部',
  '法国',
  '俄国',
  '英国',
  '美国',
  '拉丁美洲',
  '西班牙与欧洲大陆',
  '德语区',
  '中国',
  '日本与东方',
  '古希腊与意大利',
];

export const BooksPage: React.FC = () => {
  const { state, getBookProgress } = useReader();
  const [region, setRegion] = useState<'全部' | Region>('全部');
  const [movementId, setMovementId] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<'全部' | Difficulty>('全部');
  const [statusFilter, setStatusFilter] = useState<'all' | ReadingStatus | 'favorite'>('all');
  const [quickQuery, setQuickQuery] = useState('');

  const filtered = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    return ALL_WORKS.filter((work) => {
      if (region !== '全部' && work.region !== region) return false;
      if (movementId !== 'all' && work.movementId !== movementId) return false;
      if (difficulty !== '全部' && work.difficulty !== difficulty) return false;

      const prog = getBookProgress(work.id);
      if (statusFilter === 'favorite' && !state.favorites.includes(work.id)) return false;
      if (
        statusFilter !== 'all' &&
        statusFilter !== 'favorite' &&
        prog.status !== statusFilter
      ) {
        return false;
      }

      if (q) {
        const authorName = AUTHORS_BY_ID[work.authorId]?.name ?? '';
        const match =
          work.title.toLowerCase().includes(q) ||
          work.originalTitle.toLowerCase().includes(q) ||
          authorName.toLowerCase().includes(q) ||
          work.country.toLowerCase().includes(q) ||
          work.safeTags.some((t) => t.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [region, movementId, difficulty, statusFilter, quickQuery, state.favorites, state.progressByBook]);

  return (
    <div className="stack-md">
      <div className="page-header">
        <div className="eyebrow">World Classics Catalog</div>
        <h1 className="page-title">世界名著精读典藏书库（{ALL_WORKS.length} 部）</h1>
        <p className="page-subtitle">
          每部作品均内置完整13项精读模块与无剧透开篇导语。点击任意作品即可设置你的当前阅读进度。
        </p>
      </div>

      {/* Filters */}
      <div className="card stack-md">
        <div className="grid-2">
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--ink-muted)',
              }}
            />
            <input
              type="search"
              className="input"
              style={{ paddingLeft: 36 }}
              placeholder="按书名、原名、作家或关键词筛选（无剧透）…"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
            />
          </div>

          <div className="row-center">
            <select
              className="select"
              style={{ flex: 1 }}
              value={movementId}
              onChange={(e) => setMovementId(e.target.value)}
              aria-label="按文学流派筛选"
            >
              <option value="all">全部文学流派</option>
              {MOVEMENTS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            <select
              className="select"
              style={{ width: 120 }}
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as '全部' | Difficulty)}
              aria-label="按难度筛选"
            >
              <option value="全部">全部难度</option>
              <option value="入门">入门</option>
              <option value="进阶">进阶</option>
              <option value="史诗">史诗</option>
            </select>
          </div>
        </div>

        <div className="chip-row">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              className={`chip-btn ${region === r ? 'active' : ''}`}
              onClick={() => setRegion(r)}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="row-between">
          <div className="chip-row">
            {[
              { id: 'all', label: '全部状态' },
              { id: 'unread', label: '尚未开始' },
              { id: 'reading', label: '正在阅读' },
              { id: 'finished', label: '已经读完' },
              { id: 'favorite', label: '我的收藏' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip-btn ${statusFilter === item.id ? 'active' : ''}`}
                onClick={() =>
                  setStatusFilter(item.id as 'all' | ReadingStatus | 'favorite')
                }
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="small muted row-center">
            <Filter size={14} /> 共找到 {filtered.length} 部作品
          </span>
        </div>
      </div>

      {/* Book Grid */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="secondary" style={{ marginBottom: 12 }}>
            当前筛选条件下暂无匹配名著。
          </p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setRegion('全部');
              setMovementId('all');
              setDifficulty('全部');
              setStatusFilter('all');
              setQuickQuery('');
            }}
          >
            重置全部筛选
          </button>
        </div>
      ) : (
        <div className="book-grid">
          {filtered.map((work) => {
            const prog = getBookProgress(work.id);
            const pct = getProgressPercent(work, prog);
            const isFav = state.favorites.includes(work.id);

            return (
              <Link
                key={work.id}
                to={`/book/${work.id}`}
                className="card card-hover stack-sm"
              >
                <div style={{ display: 'flex', gap: 14 }}>
                  <BookCover work={work} size="md" />
                  <div style={{ flex: 1, minWidth: 0 }} className="stack-xs">
                    <div className="row-between" style={{ alignItems: 'flex-start' }}>
                      <h2 className="serif" style={{ margin: 0, fontSize: 17, lineHeight: 1.3 }}>
                        {work.title}
                      </h2>
                      {isFav && <Bookmark size={15} fill="var(--gold)" color="var(--gold)" />}
                    </div>
                    <div className="small muted" style={{ lineHeight: 1.4 }}>
                      {AUTHORS_BY_ID[work.authorId]?.name}
                      <br />
                      {work.country} · {work.yearDisplay}
                    </div>
                    <div className="row-center" style={{ marginTop: 4 }}>
                      <span className="badge">{work.difficulty}</span>
                      <span className="badge">
                        {work.totalChapters} {work.chapterUnit}
                      </span>
                    </div>
                  </div>
                </div>

                <p
                  className="small secondary"
                  style={{
                    margin: 0,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {work.spoilerFreePitch}
                </p>

                <div className="row-between small" style={{ marginTop: 'auto', paddingTop: 6 }}>
                  {prog.status === 'finished' ? (
                    <span className="badge badge-safe">
                      <CheckCircle2 size={13} /> 已读完 · 全部解锁
                    </span>
                  ) : prog.status === 'reading' ? (
                    <span className="badge badge-accent">
                      <Clock size={13} /> 读至第 {prog.currentChapter} {work.chapterUnit} ({pct}%)
                    </span>
                  ) : (
                    <span className="muted">尚未开始 · 防剧透保护中</span>
                  )}
                  <span style={{ color: 'var(--accent)', fontWeight: 600 }}>精读 →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
