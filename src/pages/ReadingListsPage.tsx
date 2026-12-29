import React from 'react';
import { Link } from 'react-router-dom';
import { BookMarked, CheckCircle2 } from 'lucide-react';
import { AUTHORS_BY_ID, READING_LISTS, WORKS_BY_ID } from '../data';
import { useReader } from '../context/ReaderContext';
import { BookCover } from '../components/BookCover';

export const ReadingListsPage: React.FC = () => {
  const { getBookProgress } = useReader();

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="eyebrow">
          <BookMarked size={14} /> Curated Reading Pathways
        </div>
        <h1 className="page-title">主题精读书单（{READING_LISTS.length} 条进阶路线）</h1>
        <p className="page-subtitle">
          不知道从哪部名著翻开第一页？按你的阅读目标选择一条路线，系统自动追踪每份书单的完成度。
        </p>
      </div>

      <div className="stack-md">
        {READING_LISTS.map((list) => {
          const works = list.workIds
            .map((id) => WORKS_BY_ID[id])
            .filter((w): w is NonNullable<typeof w> => Boolean(w));
          const finishedCount = works.filter(
            (w) => getBookProgress(w.id).status === 'finished'
          ).length;
          const pct = works.length > 0 ? Math.round((finishedCount / works.length) * 100) : 0;

          return (
            <section key={list.id} className="card stack-md">
              <div className="row-between">
                <div>
                  <span className="badge badge-accent">{list.badge}</span>
                  <h2 className="serif" style={{ margin: '6px 0 4px', fontSize: 21 }}>
                    {list.title}
                  </h2>
                  <div className="small secondary">{list.subtitle}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="serif" style={{ fontWeight: 700, fontSize: 20 }}>
                    {finishedCount} / {works.length}
                  </div>
                  <div className="small muted">已完成 ({pct}%)</div>
                </div>
              </div>

              <div className="meter-track">
                <div className="meter-fill" style={{ width: `${pct}%` }} />
              </div>

              <p className="small secondary" style={{ margin: 0 }}>
                <strong>适合读者：</strong>
                {list.targetReader} — {list.description}
              </p>

              <div className="grid-3">
                {works.map((work, idx) => {
                  const prog = getBookProgress(work.id);
                  return (
                    <Link
                      key={work.id}
                      to={`/book/${work.id}`}
                      className="card card-hover"
                      style={{
                        padding: 12,
                        display: 'flex',
                        gap: 10,
                        background: 'var(--bg-muted)',
                      }}
                    >
                      <BookCover work={work} size="sm" />
                      <div className="stack-xs" style={{ minWidth: 0, flex: 1 }}>
                        <div className="row-between">
                          <span className="small muted">第 {idx + 1} 站</span>
                          {prog.status === 'finished' && (
                            <CheckCircle2 size={14} color="var(--safe)" />
                          )}
                        </div>
                        <strong className="serif" style={{ fontSize: 15 }}>
                          {work.title}
                        </strong>
                        <div className="small muted">
                          {AUTHORS_BY_ID[work.authorId]?.name} · {work.difficulty}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
