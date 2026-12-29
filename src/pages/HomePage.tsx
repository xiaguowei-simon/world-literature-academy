import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Compass,
  Feather,
  GitCompareArrows,
  NotebookPen,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ALL_WORKS, AUTHORS, AUTHORS_BY_ID, MOVEMENTS, READING_LISTS } from '../data';
import { useReader } from '../context/ReaderContext';
import { BookCover } from '../components/BookCover';
import { getProgressPercent } from '../engine/spoilerGuard';

export const HomePage: React.FC = () => {
  const { state } = useReader();

  const stats = useMemo(() => {
    const entries = Object.values(state.progressByBook);
    const reading = entries.filter((p) => p.status === 'reading');
    const finished = entries.filter((p) => p.status === 'finished');
    return {
      readingWorks: reading
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((p) => ({
          progress: p,
          work: ALL_WORKS.find((w) => w.id === p.bookId),
        }))
        .filter((x): x is { progress: typeof reading[number]; work: typeof ALL_WORKS[number] } =>
          Boolean(x.work)
        ),
      readingCount: reading.length,
      finishedCount: finished.length,
      favoritesCount: state.favorites.length,
      notesCount: state.notes.length,
    };
  }, [state]);

  // Spoiler-free daily spotlight selected deterministically by day-of-year
  const spotlightWork = useMemo(() => {
    const now = new Date();
    const dayIndex =
      Math.floor(
        (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
      ) % ALL_WORKS.length;
    return ALL_WORKS[dayIndex] ?? ALL_WORKS[0];
  }, []);

  const recommendedWorks = useMemo(() => {
    // Recommend unread works first, strictly showing only spoiler-free pitches
    const unread = ALL_WORKS.filter(
      (w) => !state.progressByBook[w.id] || state.progressByBook[w.id].status === 'unread'
    );
    return (unread.length >= 6 ? unread : ALL_WORKS).slice(0, 6);
  }, [state.progressByBook]);

  return (
    <div className="stack-lg">
      {/* Editorial Hero */}
      <section
        className="card"
        style={{
          padding: '28px 24px',
          background:
            'linear-gradient(135deg, var(--bg-elevated) 0%, var(--bg-muted) 100%)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div className="eyebrow">
          <Sparkles size={14} /> World Literature Academy · 世界名著精读学院
        </div>
        <h1 className="page-title" style={{ marginBottom: 10 }}>
          在零剧透的静谧书房里，重读人类最伟大的52部文学经典
        </h1>
        <p className="page-subtitle" style={{ marginBottom: 20 }}>
          不是电子书下载站，而是陪伴你翻开每一页的精读导师。设置当前阅读进度，所有人物命运、隐藏关系、章节解析与搜索结果均严格按章解锁。
        </p>

        <div className="row-center" style={{ marginBottom: 20 }}>
          <Link to="/books" className="btn btn-primary">
            <BookOpen size={16} /> 探索 {ALL_WORKS.length} 部经典书库
          </Link>
          <Link to="/search" className="btn">
            <Search size={16} /> 防剧透全局搜索
          </Link>
          <Link to="/timeline" className="btn">
            <Compass size={16} /> 世界文学史时间轴
          </Link>
        </div>

        <div
          className="row-between"
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            background: 'var(--safe-soft)',
            border: '1px solid color-mix(in srgb, var(--safe) 28%, transparent)',
          }}
        >
          <div className="row-center small" style={{ color: 'var(--safe)', fontWeight: 600 }}>
            <ShieldCheck size={17} />
            <span>
              {state.strictSpoilerGuard
                ? '严格防剧透护盾已默认开启：封面、简介、人物档案、关系图、时间轴与搜索均绝不泄露结局。'
                : '严格防剧透当前处于关闭状态：随时可点击右上角护盾重新开启。'}
            </span>
          </div>
          <span className="small muted">本地离线保存 · PWA支持</span>
        </div>
      </section>

      {/* Personal Study Metrics */}
      <section className="grid-3">
        <div className="card">
          <div className="small muted">书库与阅读进度</div>
          <div className="serif" style={{ fontSize: 28, fontWeight: 700, margin: '6px 0' }}>
            {stats.finishedCount}{' '}
            <span className="small muted" style={{ fontWeight: 400 }}>
              已读完 · {stats.readingCount} 部在读 · 共 {ALL_WORKS.length} 部
            </span>
          </div>
          <div className="meter-track">
            <div
              className="meter-fill"
              style={{
                width: `${Math.round((stats.finishedCount / ALL_WORKS.length) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="card">
          <div className="small muted">知识体系档案</div>
          <div className="serif" style={{ fontSize: 28, fontWeight: 700, margin: '6px 0' }}>
            {AUTHORS.length}{' '}
            <span className="small muted" style={{ fontWeight: 400 }}>
              位文学巨匠 · {MOVEMENTS.length} 大流派
            </span>
          </div>
          <div className="row-center small">
            <Link to="/authors" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              浏览作家库 →
            </Link>
            <Link to="/movements" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              文学流派图鉴 →
            </Link>
          </div>
        </div>

        <div className="card">
          <div className="small muted">我的书架与笔记</div>
          <div className="serif" style={{ fontSize: 28, fontWeight: 700, margin: '6px 0' }}>
            {stats.notesCount + state.diary.length}{' '}
            <span className="small muted" style={{ fontWeight: 400 }}>
              篇记录 · {stats.favoritesCount} 部收藏
            </span>
          </div>
          <div className="row-center small">
            <Link to="/diary" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              打开阅读日记与备份 →
            </Link>
          </div>
        </div>
      </section>

      {/* Continue Reading Shelf */}
      {stats.readingWorks.length > 0 && (
        <section className="stack-sm">
          <div className="row-between">
            <h2 className="serif" style={{ margin: 0, fontSize: 21 }}>
              继续精读
            </h2>
            <Link to="/diary" className="small" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              全部阅读进度 →
            </Link>
          </div>
          <div className="grid-2">
            {stats.readingWorks.slice(0, 4).map(({ work, progress }) => {
              const pct = getProgressPercent(work, progress);
              return (
                <Link
                  key={work.id}
                  to={`/book/${work.id}`}
                  className="card card-hover"
                  style={{ display: 'flex', gap: 14, alignItems: 'center' }}
                >
                  <BookCover work={work} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }} className="stack-xs">
                    <div className="row-between">
                      <strong className="serif" style={{ fontSize: 16 }}>
                        {work.title}
                      </strong>
                      <span className="badge badge-accent">{pct}%</span>
                    </div>
                    <div className="small secondary">
                      当前进度：第 {progress.currentChapter} / {work.totalChapters} {work.chapterUnit}
                    </div>
                    <div className="meter-track">
                      <div className="meter-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Daily Spoiler-Free Spotlight */}
      {spotlightWork && (
        <section className="card">
          <div className="row-between" style={{ marginBottom: 14 }}>
            <span className="eyebrow" style={{ margin: 0 }}>
              今日无剧透荐读
            </span>
            <span className="badge badge-safe">100% 零剧透导语</span>
          </div>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <BookCover work={spotlightWork} size="md" />
            <div style={{ flex: '1 1 260px' }} className="stack-sm">
              <div>
                <h2 className="serif" style={{ margin: '0 0 4px', fontSize: 22 }}>
                  {spotlightWork.title}
                </h2>
                <div className="small secondary">
                  {AUTHORS_BY_ID[spotlightWork.authorId]?.name} · {spotlightWork.country} ·{' '}
                  {spotlightWork.yearDisplay} · {spotlightWork.totalChapters}{' '}
                  {spotlightWork.chapterUnit}
                </div>
              </div>
              <p className="reading-prose" style={{ margin: 0 }}>
                {spotlightWork.spoilerFreePitch}
              </p>
              <div className="row-center">
                {spotlightWork.safeTags.map((tag) => (
                  <span key={tag} className="badge">
                    {tag}
                  </span>
                ))}
              </div>
              <div>
                <Link to={`/book/${spotlightWork.id}`} className="btn btn-primary btn-sm">
                  进入精读工作台 <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Feature Hub Shortcuts */}
      <section className="grid-3">
        <Link to="/lists" className="card card-hover stack-xs">
          <div className="row-center" style={{ color: 'var(--accent)' }}>
            <BookMarked size={18} />
            <strong>{READING_LISTS.length} 份主题精读书单</strong>
          </div>
          <p className="small secondary" style={{ margin: 0 }}>
            从零门槛周末短中篇到俄国灵魂深潜与史诗攀登路线，循序渐进建立阅读体系。
          </p>
        </Link>

        <Link to="/compare" className="card card-hover stack-xs">
          <div className="row-center" style={{ color: 'var(--accent)' }}>
            <GitCompareArrows size={18} />
            <strong>名著横向比较实验室</strong>
          </div>
          <p className="small secondary" style={{ margin: 0 }}>
            任意挑选两部经典并置对比叙事视角、流派脉络与时代语境；深度结局对照自动防剧透锁定。
          </p>
        </Link>

        <Link to="/diary" className="card card-hover stack-xs">
          <div className="row-center" style={{ color: 'var(--accent)' }}>
            <NotebookPen size={18} />
            <strong>本地阅读日记与书摘</strong>
          </div>
          <p className="small secondary" style={{ margin: 0 }}>
            纯本地存储你的进度、收藏、章节笔记与每日感悟，支持一键 JSON 导出与恢复。
          </p>
        </Link>
      </section>

      {/* Spoiler-Free Discovery Shelf */}
      <section className="stack-sm">
        <div className="row-between">
          <div>
            <h2 className="serif" style={{ margin: 0, fontSize: 21 }}>
              精选未读推荐
            </h2>
            <p className="small muted" style={{ margin: '2px 0 0' }}>
              仅展示无剧透开篇引语，放心浏览挑选下一本书
            </p>
          </div>
          <Link to="/books" className="small" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            查看全部 {ALL_WORKS.length} 部 →
          </Link>
        </div>

        <div className="book-grid">
          {recommendedWorks.map((work) => (
            <Link
              key={work.id}
              to={`/book/${work.id}`}
              className="card card-hover"
              style={{ display: 'flex', gap: 14 }}
            >
              <BookCover work={work} size="sm" />
              <div style={{ flex: 1, minWidth: 0 }} className="stack-xs">
                <div className="serif" style={{ fontWeight: 700, fontSize: 16 }}>
                  {work.title}
                </div>
                <div className="small muted">
                  {AUTHORS_BY_ID[work.authorId]?.name} · {work.yearDisplay}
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
                <div className="row-center" style={{ marginTop: 'auto' }}>
                  <span className="badge">{work.difficulty}</span>
                  <span className="badge">{work.region}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Copyright & Learning Ethos Footer */}
      <footer
        className="card small secondary"
        style={{ background: 'var(--bg-muted)', borderStyle: 'dashed' }}
      >
        <div className="row-center" style={{ marginBottom: 6, color: 'var(--ink)', fontWeight: 600 }}>
          <Feather size={15} /> 版权声明与学习定位
        </div>
        World Literature Academy 是面向普通读者的文学鉴赏、背景精读与文学史自学工具，不提供任何受版权保护的电子书下载或现代译本全文复制。
        公版名著提供合法外部公版阅读链接（Project Gutenberg、维基文库等），现代版权作品仅提供原创导读、防剧透赏析与正规书目入口。
      </footer>
    </div>
  );
};
