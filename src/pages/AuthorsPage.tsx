import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Feather } from 'lucide-react';
import { ALL_WORKS, AUTHORS, AUTHORS_BY_ID, MOVEMENTS_BY_ID } from '../data';
import { BookCover } from '../components/BookCover';

export const AuthorsPage: React.FC = () => {
  const { authorId } = useParams<{ authorId?: string }>();
  const [regionFilter, setRegionFilter] = useState<string>('全部');

  const regions = useMemo(
    () => ['全部', ...Array.from(new Set(AUTHORS.map((a) => a.region)))],
    []
  );

  if (authorId) {
    const author = AUTHORS_BY_ID[authorId];
    if (!author) {
      return (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <h1 className="serif">未找到该作家档案</h1>
          <Link to="/authors" className="btn btn-primary">
            返回作家数据库
          </Link>
        </div>
      );
    }

    const works = ALL_WORKS.filter((w) => w.authorId === author.id);

    return (
      <div className="stack-md">
        <div>
          <Link to="/authors" className="btn btn-sm">
            <ArrowLeft size={15} /> 返回全部作家
          </Link>
        </div>

        <section className="card stack-md">
          <div className="row-between">
            <div>
              <div className="eyebrow">
                {author.country} · {author.lifespan}
              </div>
              <h1 className="page-title" style={{ marginBottom: 4 }}>
                {author.name}
              </h1>
              <div className="secondary">
                {author.originalName} · {author.epithet}
              </div>
            </div>
            <div
              className="serif"
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: 'var(--accent)',
                color: '#FAF7F2',
                display: 'grid',
                placeItems: 'center',
                fontSize: 28,
                fontWeight: 700,
              }}
            >
              {author.name[0]}
            </div>
          </div>

          <p className="reading-prose" style={{ margin: 0 }}>
            {author.bio}
          </p>

          <div>
            <div className="small muted" style={{ fontWeight: 600, marginBottom: 6 }}>
              文学风格 DNA
            </div>
            <div className="chip-row">
              {author.styleDNA.map((tag) => (
                <span key={tag} className="badge badge-gold">
                  {tag}
                </span>
              ))}
              {author.movementIds.map((mid) => {
                const mv = MOVEMENTS_BY_ID[mid];
                return mv ? (
                  <Link key={mid} to={`/movements#${mid}`} className="badge badge-accent">
                    流派：{mv.name}
                  </Link>
                ) : null;
              })}
            </div>
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              background: 'var(--bg-muted)',
            }}
          >
            <div className="small muted" style={{ fontWeight: 600, marginBottom: 4 }}>
              文学史遗产与后世影响
            </div>
            <p className="small secondary" style={{ margin: 0 }}>
              {author.literaryLegacy}
            </p>
          </div>
        </section>

        <section className="stack-sm">
          <h2 className="serif" style={{ margin: 0, fontSize: 20 }}>
            本站收录作品（{works.length} 部）
          </h2>
          <div className="grid-2">
            {works.map((work) => (
              <Link
                key={work.id}
                to={`/book/${work.id}`}
                className="card card-hover"
                style={{ display: 'flex', gap: 14 }}
              >
                <BookCover work={work} size="sm" />
                <div className="stack-xs" style={{ minWidth: 0 }}>
                  <strong className="serif" style={{ fontSize: 17 }}>
                    {work.title}
                  </strong>
                  <div className="small muted">
                    {work.originalTitle} · {work.yearDisplay}
                  </div>
                  <p className="small secondary" style={{ margin: 0 }}>
                    {work.spoilerFreePitch}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const list =
    regionFilter === '全部'
      ? AUTHORS
      : AUTHORS.filter((a) => a.region === regionFilter);

  return (
    <div className="stack-md">
      <div className="page-header">
        <div className="eyebrow">
          <Feather size={14} /> World Authors Archive
        </div>
        <h1 className="page-title">世界文学作家数据库（{AUTHORS.length} 位）</h1>
        <p className="page-subtitle">
          从古希腊荷马到二十世纪马尔克斯与鲁迅，按地区探索大师生平、美学风格与代表经典。
        </p>
      </div>

      <div className="chip-row">
        {regions.map((r) => (
          <button
            key={r}
            type="button"
            className={`chip-btn ${regionFilter === r ? 'active' : ''}`}
            onClick={() => setRegionFilter(r)}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="grid-3">
        {list.map((author) => {
          const count = ALL_WORKS.filter((w) => w.authorId === author.id).length;
          return (
            <Link
              key={author.id}
              to={`/authors/${author.id}`}
              className="card card-hover stack-sm"
            >
              <div className="row-between">
                <div>
                  <h2 className="serif" style={{ margin: 0, fontSize: 18 }}>
                    {author.name}
                  </h2>
                  <div className="small muted">
                    {author.country} · {author.lifespan}
                  </div>
                </div>
                <span className="badge badge-accent">{count} 部作品</span>
              </div>
              <div className="small" style={{ color: 'var(--gold)', fontWeight: 600 }}>
                {author.epithet}
              </div>
              <p
                className="small secondary"
                style={{
                  margin: 0,
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {author.bio}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
