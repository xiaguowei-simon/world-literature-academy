import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { AUTHORS_BY_ID, MOVEMENTS, WORKS_BY_ID } from '../data';

export const MovementsPage: React.FC = () => {
  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="eyebrow">
          <Sparkles size={14} /> Literary Movements
        </div>
        <h1 className="page-title">世界十大文学流派图鉴</h1>
        <p className="page-subtitle">
          理解流派，就是掌握打开一部名著的审美钥匙：知道为何浪漫主义偏爱澎湃奇情，为何现实主义执着于日常账目，为何现代主义打碎了线性时间。
        </p>
      </div>

      <div className="stack-md">
        {MOVEMENTS.map((mv) => (
          <article key={mv.id} id={mv.id} className="card stack-md">
            <div className="row-between">
              <div>
                <div className="row-center" style={{ marginBottom: 4 }}>
                  <span className="badge badge-gold">{mv.period}</span>
                  <span className="badge">{mv.regionFocus}</span>
                </div>
                <h2 className="serif" style={{ margin: 0, fontSize: 22 }}>
                  {mv.name}
                </h2>
                <div className="small muted">{mv.englishName}</div>
              </div>
              <span className="badge badge-accent">{mv.keyWorkIds.length} 部代表名著</span>
            </div>

            <p className="reading-prose" style={{ margin: 0 }}>
              {mv.summary}
            </p>

            <div className="grid-2">
              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  background: 'var(--bg-muted)',
                }}
                className="stack-xs"
              >
                <div className="small" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                  核心艺术特征
                </div>
                <ul className="small secondary" style={{ margin: 0, paddingLeft: 18 }}>
                  {mv.coreTraits.map((t) => (
                    <li key={t} style={{ marginBottom: 4 }}>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  background: 'var(--bg-muted)',
                }}
                className="stack-xs"
              >
                <div className="small" style={{ fontWeight: 700, color: 'var(--safe)' }}>
                  历史土壤与入门读法
                </div>
                <p className="small secondary" style={{ margin: 0 }}>
                  <strong>历史源流：</strong>
                  {mv.historicalRoots}
                </p>
                <p className="small secondary" style={{ margin: 0 }}>
                  <strong>阅读贴士：</strong>
                  {mv.readingEntryAdvice}
                </p>
              </div>
            </div>

            <div className="stack-xs">
              <div className="small muted" style={{ fontWeight: 600 }}>
                代表作家
              </div>
              <div className="chip-row">
                {mv.keyAuthorIds.map((aid) => {
                  const a = AUTHORS_BY_ID[aid];
                  return a ? (
                    <Link key={aid} to={`/authors/${aid}`} className="chip-btn">
                      {a.name}
                    </Link>
                  ) : null;
                })}
              </div>
            </div>

            <div className="stack-xs">
              <div className="small muted" style={{ fontWeight: 600 }}>
                代表经典（无剧透直达）
              </div>
              <div className="chip-row">
                {mv.keyWorkIds.map((wid) => {
                  const w = WORKS_BY_ID[wid];
                  return w ? (
                    <Link key={wid} to={`/book/${wid}`} className="btn btn-sm">
                      《{w.title}》
                    </Link>
                  ) : null;
                })}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
