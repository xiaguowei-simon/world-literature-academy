import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Search, ShieldCheck, ShieldOff } from 'lucide-react';
import { ALL_WORKS, AUTHORS, MOVEMENTS } from '../data';
import { useReader } from '../context/ReaderContext';
import { runSpoilerSafeSearch } from '../search/searchEngine';

const SUGGESTED_QUERIES = ['托尔斯泰', '现实主义', '荒原', '自由间接引语', '包法利', '大观园', '巴黎'];

export const SearchPage: React.FC = () => {
  const { state } = useReader();
  const [query, setQuery] = useState('');

  const result = useMemo(
    () =>
      runSpoilerSafeSearch({
        query,
        works: ALL_WORKS,
        authors: AUTHORS,
        movements: MOVEMENTS,
        notes: state.notes,
        progressByBook: state.progressByBook,
        strictSpoilerGuard: state.strictSpoilerGuard,
      }),
    [query, state.notes, state.progressByBook, state.strictSpoilerGuard]
  );

  return (
    <div className="stack-md">
      <div className="page-header">
        <div className="eyebrow">
          <Search size={14} /> Spoiler-Safe Global Search
        </div>
        <h1 className="page-title">防剧透全局搜索</h1>
        <p className="page-subtitle">
          同时检索 52 部名著、作家、流派、已解锁人物档案、已解锁章节精读与个人笔记。未达阅读进度的剧情、隐藏人物与结局命运绝不会出现在搜索结果中。
        </p>
      </div>

      <div className="card stack-sm">
        <div style={{ position: 'relative' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--ink-muted)',
            }}
          />
          <input
            type="search"
            className="input"
            style={{ paddingLeft: 42, fontSize: 16, minHeight: 46 }}
            placeholder="输入书名、作家、流派、已登场人物或你的笔记关键词…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>

        <div className="row-between">
          <div className="chip-row">
            {SUGGESTED_QUERIES.map((sq) => (
              <button
                key={sq}
                type="button"
                className="chip-btn"
                onClick={() => setQuery(sq)}
              >
                {sq}
              </button>
            ))}
          </div>

          <div
            className="row-center small"
            style={{
              color: state.strictSpoilerGuard ? 'var(--safe)' : 'var(--accent)',
              fontWeight: 600,
            }}
          >
            {state.strictSpoilerGuard ? <ShieldCheck size={15} /> : <ShieldOff size={15} />}
            <span>
              {state.strictSpoilerGuard ? '搜索防剧透过滤已启用' : '防剧透已关闭（显示全部结果）'}
            </span>
          </div>
        </div>
      </div>

      {query.trim() && result.shieldedSpoilerCount > 0 && state.strictSpoilerGuard && (
        <div className="spoiler-lock">
          <div className="spoiler-lock-header">
            <Lock size={15} />
            <span>
              已自动屏蔽 {result.shieldedSpoilerCount} 条超出你当前阅读进度的潜在剧透匹配
            </span>
          </div>
          <p className="spoiler-lock-hint">
            为防止通过搜索词反推人物生死、隐藏身份或结局反转，系统已隐去这些条目及其所属书目。读完对应章节后它们会自动出现在搜索结果中。
          </p>
        </div>
      )}

      {query.trim() && (
        <div className="stack-sm">
          <div className="small muted">共显示 {result.hits.length} 条可安全浏览的结果</div>
          {result.hits.length === 0 ? (
            <div className="card small secondary" style={{ textAlign: 'center', padding: 36 }}>
              当前阅读进度下没有找到与「{query}」匹配的公开条目。
            </div>
          ) : (
            result.hits.map((hit) => (
              <Link key={hit.id} to={hit.route} className="card card-hover stack-xs">
                <div className="row-between">
                  <strong className="serif" style={{ fontSize: 17 }}>
                    {hit.title}
                  </strong>
                  <span className="badge badge-accent">{hit.badge}</span>
                </div>
                <div className="small muted">{hit.subtitle}</div>
                <p className="small secondary" style={{ margin: 0 }}>
                  {hit.snippet}
                </p>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
};
