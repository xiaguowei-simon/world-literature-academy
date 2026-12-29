import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, ShieldCheck } from 'lucide-react';
import { ALL_WORKS, AUTHORS_BY_ID, TIMELINE_ERAS } from '../data';
import { useReader } from '../context/ReaderContext';
import { BookCover } from '../components/BookCover';

export const TimelinePage: React.FC = () => {
  const { getBookProgress } = useReader();
  const [selectedEraId, setSelectedEraId] = useState<string>('all');

  const sortedWorks = useMemo(
    () => [...ALL_WORKS].sort((a, b) => a.year - b.year),
    []
  );

  const visibleEras =
    selectedEraId === 'all'
      ? TIMELINE_ERAS
      : TIMELINE_ERAS.filter((e) => e.id === selectedEraId);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div className="eyebrow">
          <Compass size={14} /> World Literature Timeline
        </div>
        <h1 className="page-title">世界文学史时间轴（公元前8世纪 – 20世纪）</h1>
        <p className="page-subtitle">
          从爱琴海盲诗人到拉美马孔多，纵览东西方文学思潮如何交织演进。时间轴全线遵循无剧透规范，仅呈现历史脉络与创作坐标。
        </p>
      </div>

      <div
        className="card row-between"
        style={{ background: 'var(--safe-soft)', borderColor: 'transparent' }}
      >
        <div className="row-center small" style={{ color: 'var(--safe)', fontWeight: 600 }}>
          <ShieldCheck size={16} />
          <span>时间轴已启用防剧透模式：仅展示文学史节点与无剧透简介，绝不泄露作品结局。</span>
        </div>
      </div>

      <div className="chip-row">
        <button
          type="button"
          className={`chip-btn ${selectedEraId === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedEraId('all')}
        >
          全部纪元
        </button>
        {TIMELINE_ERAS.map((era) => (
          <button
            key={era.id}
            type="button"
            className={`chip-btn ${selectedEraId === era.id ? 'active' : ''}`}
            onClick={() => setSelectedEraId(era.id)}
          >
            {era.name.split('：')[1] ?? era.name}
          </button>
        ))}
      </div>

      <div className="stack-lg">
        {visibleEras.map((era) => {
          const eraWorks = sortedWorks.filter((w) => w.eraId === era.id);
          return (
            <section key={era.id} className="card stack-md">
              <div className="row-between">
                <div>
                  <span className="badge badge-gold">{era.period}</span>
                  <h2 className="serif" style={{ margin: '6px 0 4px', fontSize: 22 }}>
                    {era.name}
                  </h2>
                </div>
                <span className="badge">{eraWorks.length} 部代表名著</span>
              </div>

              <p className="reading-prose" style={{ margin: 0 }}>
                {era.summary}
              </p>

              <div
                className="small"
                style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'var(--bg-muted)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <strong>精神转向：</strong>
                {era.culturalShift}
              </div>

              <div className="timeline-rail">
                {era.milestones.map((ms) => (
                  <div key={`${era.id}-${ms.title}`} className="timeline-node">
                    <div className="small" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                      {ms.yearDisplay}
                    </div>
                    <div className="serif" style={{ fontWeight: 700, fontSize: 16, margin: '2px 0' }}>
                      {ms.title}
                    </div>
                    <p className="small secondary" style={{ margin: '0 0 6px' }}>
                      {ms.detail}
                    </p>
                    {ms.workId && (
                      <Link
                        to={`/book/${ms.workId}`}
                        className="small"
                        style={{ color: 'var(--accent)', fontWeight: 600 }}
                      >
                        进入该名著精读 →
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              {eraWorks.length > 0 && (
                <div className="stack-xs">
                  <div className="small muted" style={{ fontWeight: 600 }}>
                    本纪元收录经典（按成书/出版年份排序）
                  </div>
                  <div className="grid-3">
                    {eraWorks.map((w) => {
                      const prog = getBookProgress(w.id);
                      return (
                        <Link
                          key={w.id}
                          to={`/book/${w.id}`}
                          className="card card-hover"
                          style={{
                            padding: 12,
                            display: 'flex',
                            gap: 10,
                            alignItems: 'center',
                            background: 'var(--bg-muted)',
                          }}
                        >
                          <BookCover work={w} size="sm" />
                          <div style={{ minWidth: 0 }}>
                            <div className="serif" style={{ fontWeight: 700, fontSize: 14.5 }}>
                              {w.title}
                            </div>
                            <div className="small muted">
                              {w.yearDisplay} · {AUTHORS_BY_ID[w.authorId]?.name}
                            </div>
                            <div className="small" style={{ color: 'var(--accent)', marginTop: 2 }}>
                              {prog.status === 'finished'
                                ? '已读完'
                                : prog.status === 'reading'
                                  ? `在读 · 第${prog.currentChapter}${w.chapterUnit}`
                                  : '尚未开始'}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
