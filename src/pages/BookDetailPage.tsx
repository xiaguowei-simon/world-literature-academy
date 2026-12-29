import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  GitCompareArrows,
  Lock,
  Minus,
  NotebookPen,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import { AUTHORS_BY_ID, MOVEMENTS_BY_ID, WORKS_BY_ID } from '../data';
import { useReader } from '../context/ReaderContext';
import { BookCover } from '../components/BookCover';
import { CharacterGraph } from '../components/CharacterGraph';
import {
  getProgressPercent,
  getUnlockStats,
  projectChapters,
  projectCharacters,
  projectPassages,
  projectRelationships,
  projectSymbols,
  projectTechniques,
  projectThemes,
} from '../engine/spoilerGuard';

type StudyTab = 'overview' | 'guide' | 'chapters' | 'characters' | 'analysis' | 'notes';

export const BookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const work = id ? WORKS_BY_ID[id] : undefined;

  const {
    state,
    getBookProgress,
    setBookStatus,
    setBookChapter,
    toggleFavorite,
    isFavorite,
    addNote,
    deleteNote,
    setFontSize,
  } = useReader();

  const initialTab = (searchParams.get('tab') as StudyTab) || 'overview';
  const [activeTab, setActiveTab] = useState<StudyTab>(
    ['overview', 'guide', 'chapters', 'characters', 'analysis', 'notes'].includes(initialTab)
      ? initialTab
      : 'overview'
  );
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteChapter, setNoteChapter] = useState<string>('');
  const [highlightedCharId, setHighlightedCharId] = useState<string | null>(null);

  const switchTab = (tab: StudyTab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  if (!work) {
    return (
      <div className="card stack-md" style={{ textAlign: 'center', padding: 48 }}>
        <h1 className="serif">未找到该作品</h1>
        <p className="secondary">该书目链接可能已失效，请返回书库重新选择。</p>
        <div>
          <Link to="/books" className="btn btn-primary">
            返回名著书库
          </Link>
        </div>
      </div>
    );
  }

  const author = AUTHORS_BY_ID[work.authorId];
  const movement = MOVEMENTS_BY_ID[work.movementId];
  const progress = getBookProgress(work.id);
  const strict = state.strictSpoilerGuard;
  const pct = getProgressPercent(work, progress);
  const fav = isFavorite(work.id);

  const chapterViews = useMemo(
    () => projectChapters(work, progress, strict),
    [work, progress, strict]
  );
  const characterViews = useMemo(
    () => projectCharacters(work, progress, strict),
    [work, progress, strict]
  );
  const relationViews = useMemo(
    () => projectRelationships(work, progress, strict),
    [work, progress, strict]
  );
  const themeViews = useMemo(
    () => projectThemes(work, progress, strict),
    [work, progress, strict]
  );
  const techniqueViews = useMemo(
    () => projectTechniques(work, progress, strict),
    [work, progress, strict]
  );
  const symbolViews = useMemo(
    () => projectSymbols(work, progress, strict),
    [work, progress, strict]
  );
  const passageViews = useMemo(
    () => projectPassages(work, progress, strict),
    [work, progress, strict]
  );
  const unlockStats = useMemo(
    () => getUnlockStats(work, progress, strict),
    [work, progress, strict]
  );

  const bookNotes = state.notes.filter((n) => n.bookId === work.id);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    addNote({
      bookId: work.id,
      chapterRef: noteChapter ? Number(noteChapter) : undefined,
      title: noteTitle || `第 ${progress.currentChapter || 1} ${work.chapterUnit} 随感`,
      content: noteContent,
    });
    setNoteTitle('');
    setNoteContent('');
    setNoteChapter('');
  };

  return (
    <div className="stack-md">
      {/* Top breadcrumb & actions */}
      <div className="row-between">
        <Link to="/books" className="btn btn-sm">
          <ArrowLeft size={15} /> 返回书库
        </Link>
        <div className="row-center">
          <div className="row-center small" aria-label="正文字号">
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                className={`chip-btn ${state.fontSize === sz ? 'active' : ''}`}
                style={{ minHeight: 30, padding: '2px 9px', fontSize: 12 }}
                onClick={() => setFontSize(sz)}
              >
                {sz === 'sm' ? '小' : sz === 'md' ? '中' : '大'}
              </button>
            ))}
          </div>
          <Link to={`/compare?a=${work.id}`} className="btn btn-sm">
            <GitCompareArrows size={14} /> 对比
          </Link>
          <button
            type="button"
            className={`btn btn-sm ${fav ? 'btn-primary' : ''}`}
            onClick={() => toggleFavorite(work.id)}
          >
            <Bookmark size={14} fill={fav ? 'currentColor' : 'none'} />
            {fav ? '已收藏' : '收藏'}
          </button>
        </div>
      </div>

      {/* Book Hero Card (100% Spoiler-Free) */}
      <section className="card">
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <BookCover work={work} size="lg" />
          <div style={{ flex: '1 1 280px' }} className="stack-sm">
            <div>
              <div className="row-center" style={{ marginBottom: 6 }}>
                <span className="badge badge-accent">{work.region}</span>
                <span className="badge">{work.difficulty}</span>
                <span className="badge badge-gold">
                  {work.copyrightStatus === 'public-domain' ? '公版经典' : '现代版权作品（原创导读）'}
                </span>
              </div>
              <h1 className="page-title" style={{ marginBottom: 4 }}>
                {work.title}
              </h1>
              <div className="secondary" style={{ fontSize: 14 }}>
                {work.originalTitle} ·{' '}
                {author ? (
                  <Link
                    to={`/authors/${author.id}`}
                    style={{ color: 'var(--accent)', fontWeight: 600 }}
                  >
                    {author.name}
                  </Link>
                ) : null}{' '}
                · {work.yearDisplay}
              </div>
            </div>

            <p className="reading-prose" style={{ margin: 0 }}>
              {work.spoilerFreePitch}
            </p>

            <div className="quote-block" style={{ margin: '4px 0' }}>
              <span className="small muted" style={{ display: 'block', marginBottom: 4 }}>
                无剧透开篇引语
              </span>
              {work.openingHook}
            </div>

            <div className="row-center small">
              <span className="badge">
                全书 {work.totalChapters} {work.chapterUnit}
              </span>
              <span className="badge">预计精读 {work.estimatedHours} 小时</span>
              {movement && (
                <Link to={`/movements#${movement.id}`} className="badge badge-gold">
                  流派：{movement.name}
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* STICKY READING PROGRESS & ANTI-SPOILER CONTROL PANEL */}
      <section className="progress-bar-panel stack-sm" aria-label="阅读进度与防剧透控制">
        <div className="row-between">
          <div className="row-center">
            <ShieldCheck size={18} color={strict ? 'var(--safe)' : 'var(--accent)'} />
            <strong style={{ fontSize: 14.5 }}>我的阅读进度（控制本书防剧透解锁）</strong>
          </div>
          <div className="row-center small">
            <span className="badge badge-safe">
              精读 {unlockStats.unlockedChapters}/{unlockStats.totalChapterBlocks}
            </span>
            <span className="badge badge-gold">
              人物 {unlockStats.unlockedCharacters}/{unlockStats.totalCharacters}
            </span>
            <span className="badge">
              {unlockStats.fateUnlocked ? '结局命运已解锁' : '结局命运已锁定'}
            </span>
          </div>
        </div>

        <div className="status-segmented" role="group" aria-label="选择阅读状态">
          <button
            type="button"
            className={progress.status === 'unread' ? 'active' : ''}
            onClick={() => setBookStatus(work.id, 'unread', work.totalChapters)}
          >
            尚未开始阅读
          </button>
          <button
            type="button"
            className={progress.status === 'reading' ? 'active' : ''}
            onClick={() => setBookStatus(work.id, 'reading', work.totalChapters)}
          >
            正在阅读
          </button>
          <button
            type="button"
            className={progress.status === 'finished' ? 'active' : ''}
            onClick={() => setBookStatus(work.id, 'finished', work.totalChapters)}
          >
            已经读完
          </button>
        </div>

        {progress.status === 'reading' && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--bg-muted)',
            }}
            className="stack-xs"
          >
            <div className="row-between small">
              <span>
                当前已读至：
                <strong style={{ color: 'var(--accent)', fontSize: 15 }}>
                  {' '}
                  第 {progress.currentChapter} {work.chapterUnit}
                </strong>{' '}
                / 共 {work.totalChapters} {work.chapterUnit}（{pct}%）
              </span>
              <div className="row-center">
                <button
                  type="button"
                  className="btn btn-sm"
                  aria-label="减少一章"
                  onClick={() =>
                    setBookChapter(work.id, progress.currentChapter - 1, work.totalChapters)
                  }
                >
                  <Minus size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  aria-label="推进一章"
                  onClick={() =>
                    setBookChapter(work.id, progress.currentChapter + 1, work.totalChapters)
                  }
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
            <input
              type="range"
              className="range-slider"
              min={1}
              max={work.totalChapters}
              value={progress.currentChapter}
              onChange={(e) =>
                setBookChapter(work.id, Number(e.target.value), work.totalChapters)
              }
              aria-label="拖动设置当前阅读章节"
            />
          </div>
        )}

        {progress.status === 'unread' && strict && (
          <div className="small secondary">
            当前为<strong>「尚未开始阅读」</strong>：可放心阅读背景知识与无剧透指南；点击「正在阅读」设置当前
            {work.chapterUnit}数后，将逐阶段解锁精读、人物成长与关系图。
          </div>
        )}
      </section>

      {/* Study Workspace Tabs */}
      <div className="tabs-scroll" role="tablist">
        {[
          { id: 'overview', label: '概览与背景' },
          { id: 'guide', label: '无剧透指南' },
          {
            id: 'chapters',
            label: `章节精读 (${unlockStats.unlockedChapters}/${unlockStats.totalChapterBlocks})`,
          },
          {
            id: 'characters',
            label: `人物与关系图 (${unlockStats.unlockedCharacters}/${unlockStats.totalCharacters})`,
          },
          { id: 'analysis', label: '主题·手法·赏析' },
          { id: 'notes', label: `我的笔记 (${bookNotes.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => switchTab(t.id as StudyTab)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview & Background (4 modules + Legal Links) */}
      {activeTab === 'overview' && (
        <div className="stack-md">
          {author && (
            <article className="card stack-sm">
              <div className="row-between">
                <h2 className="serif" style={{ margin: 0, fontSize: 20 }}>
                  1. 作者介绍：{author.name}
                </h2>
                <Link to={`/authors/${author.id}`} className="btn btn-sm">
                  作家完整档案 →
                </Link>
              </div>
              <div className="small muted">
                {author.originalName}（{author.lifespan}）· {author.epithet}
              </div>
              <p className="reading-prose" style={{ margin: 0 }}>
                {author.bio}
              </p>
              <div className="row-center">
                {author.styleDNA.map((dna) => (
                  <span key={dna} className="badge badge-gold">
                    {dna}
                  </span>
                ))}
              </div>
            </article>
          )}

          <div className="grid-2">
            <article className="card stack-sm">
              <h2 className="serif" style={{ margin: 0, fontSize: 19 }}>
                2. 创作背景
              </h2>
              <p className="reading-prose" style={{ margin: 0 }}>
                {work.creationBackground}
              </p>
            </article>

            <article className="card stack-sm">
              <h2 className="serif" style={{ margin: 0, fontSize: 19 }}>
                3. 时代与社会背景
              </h2>
              <p className="reading-prose" style={{ margin: 0 }}>
                {work.historicalContext}
              </p>
            </article>
          </div>

          <article className="card stack-sm">
            <h2 className="serif" style={{ margin: 0, fontSize: 19 }}>
              4. 文学史地位与影响
            </h2>
            <p className="reading-prose" style={{ margin: 0 }}>
              {work.literarySignificance}
            </p>
          </article>

          <article className="card stack-sm">
            <h2 className="serif" style={{ margin: 0, fontSize: 18 }}>
              合法阅读与权威资料链接（版权合规）
            </h2>
            <p className="small secondary" style={{ margin: 0 }}>
              {work.copyrightStatus === 'public-domain'
                ? '本作原著已进入全球或主要法域公版领域，以下提供正规公益公版图书馆与权威百科入口。'
                : '本作原著或主流现代中译本仍受版权保护。本站严格尊重著作权，仅提供原创分析，请通过正规书店、公共图书馆或授权电子书平台阅读原著。'}
            </p>
            <div className="chip-row">
              {work.externalLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                >
                  <ExternalLink size={14} /> {link.label}（{link.kind}）
                </a>
              ))}
            </div>
          </article>
        </div>
      )}

      {/* TAB 2: Spoiler-Free Reading Guide */}
      {activeTab === 'guide' && (
        <div className="stack-md">
          <div
            className="card"
            style={{
              background: 'var(--safe-soft)',
              borderColor: 'color-mix(in srgb, var(--safe) 35%, transparent)',
            }}
          >
            <div className="row-center" style={{ color: 'var(--safe)', fontWeight: 700, marginBottom: 6 }}>
              <ShieldCheck size={18} /> 5. 无剧透阅读指南（翻开第一页前放心读）
            </div>
            <p className="small secondary" style={{ margin: 0 }}>
              本页面所有内容经过防剧透审查，绝不剧透结局、凶手、死亡与中后期反转，帮助你以最佳状态进入原著。
            </p>
          </div>

          <div className="grid-2">
            <article className="card stack-sm">
              <h3 className="serif" style={{ margin: 0, fontSize: 18 }}>
                入坑建议与阅读心态
              </h3>
              <p className="reading-prose" style={{ margin: 0 }}>
                {work.spoilerFreeGuide.entryTips}
              </p>
            </article>

            <article className="card stack-sm">
              <h3 className="serif" style={{ margin: 0, fontSize: 18 }}>
                阅读节奏与时间安排
              </h3>
              <p className="reading-prose" style={{ margin: 0 }}>
                {work.spoilerFreeGuide.readingPacing}
              </p>
            </article>
          </div>

          <article className="card stack-sm">
            <h3 className="serif" style={{ margin: 0, fontSize: 18 }}>
              全书结构地图（无剧透版）
            </h3>
            <p className="reading-prose" style={{ margin: 0 }}>
              {work.spoilerFreeGuide.structureOverview}
            </p>
          </article>

          <article className="card stack-sm">
            <h3 className="serif" style={{ margin: 0, fontSize: 18 }}>
              阅读时值得留意的线索
            </h3>
            <ul className="reading-prose" style={{ margin: 0, paddingLeft: 20 }}>
              {work.spoilerFreeGuide.watchFor.map((item) => (
                <li key={item} style={{ marginBottom: 8 }}>
                  {item}
                </li>
              ))}
            </ul>
          </article>
        </div>
      )}

      {/* TAB 3: Chapter-by-Chapter Close Reading */}
      {activeTab === 'chapters' && (
        <div className="stack-md">
          <div className="row-between">
            <div>
              <h2 className="serif" style={{ margin: 0, fontSize: 20 }}>
                6. 章节精读（按进度逐段解锁）
              </h2>
              <p className="small secondary" style={{ margin: '2px 0 0' }}>
                未达章节仅显示无剧透导读提问；读到对应章节后点击按钮即可即时解锁深度解析。
              </p>
            </div>
          </div>

          {chapterViews.map(({ chapter, unlocked, lockReason }) => (
            <article key={chapter.id} className="card stack-sm">
              <div className="row-between">
                <div className="row-center">
                  <span className="badge badge-accent">{chapter.rangeLabel}</span>
                  <h3 className="serif" style={{ margin: 0, fontSize: 18 }}>
                    {chapter.safeTitle}
                  </h3>
                </div>
                {unlocked ? (
                  <span className="badge badge-safe">
                    <Unlock size={13} /> 已解锁
                  </span>
                ) : (
                  <span className="badge">
                    <Lock size={13} /> 第 {chapter.unlockChapter} {work.chapterUnit}解锁
                  </span>
                )}
              </div>

              <div
                className="small"
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--bg-muted)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <strong>无剧透阅读前提示：</strong>
                {chapter.beforeReadingHint}
              </div>

              {unlocked ? (
                <div className="stack-sm">
                  <div>
                    <div className="small muted" style={{ fontWeight: 600, marginBottom: 4 }}>
                      阶段脉络与情节梳理
                    </div>
                    <p className="reading-prose" style={{ margin: 0 }}>
                      {chapter.summary}
                    </p>
                  </div>
                  <div>
                    <div className="small muted" style={{ fontWeight: 600, marginBottom: 4 }}>
                      深度文本细读
                    </div>
                    <p className="reading-prose" style={{ margin: 0 }}>
                      {chapter.closeReading}
                    </p>
                  </div>
                  <div className="grid-2">
                    <div
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        background: 'var(--bg-muted)',
                      }}
                    >
                      <div className="small" style={{ color: 'var(--gold)', fontWeight: 700, marginBottom: 4 }}>
                        <Sparkles size={13} style={{ verticalAlign: -2 }} /> 叙事与修辞亮点
                      </div>
                      <p className="small secondary" style={{ margin: 0 }}>
                        {chapter.craftHighlight}
                      </p>
                    </div>
                    <div
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        background: 'var(--accent-soft)',
                      }}
                    >
                      <div className="small" style={{ color: 'var(--accent)', fontWeight: 700, marginBottom: 4 }}>
                        <BookOpen size={13} style={{ verticalAlign: -2 }} /> 精读思考题
                      </div>
                      <p className="small" style={{ margin: 0 }}>
                        {chapter.keyQuestion}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="spoiler-lock">
                  <div className="spoiler-lock-header">
                    <Lock size={15} />
                    <span>精读解析已锁定（严格防剧透）</span>
                  </div>
                  <p className="spoiler-lock-hint">{lockReason}</p>
                  <div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        setBookChapter(work.id, chapter.unlockChapter, work.totalChapters)
                      }
                    >
                      我已读到第 {chapter.unlockChapter} {work.chapterUnit}，立即解锁
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* TAB 4: Characters & Interactive Relationship Graph */}
      {activeTab === 'characters' && (
        <div className="stack-md">
          <CharacterGraph
            work={work}
            characters={characterViews}
            relations={relationViews}
            onSelectCharacter={(cid) => setHighlightedCharId(cid)}
          />

          <h2 className="serif" style={{ margin: '6px 0 0', fontSize: 20 }}>
            7 & 8. 人物档案与阶段成长（按进度解锁）
          </h2>

          <div className="grid-2">
            {characterViews.map((cv) => {
              const c = cv.character;
              const isHighlighted = highlightedCharId === c.id;

              if (!cv.introduced) {
                return (
                  <article key={c.id} className="spoiler-lock">
                    <div className="spoiler-lock-header">
                      <Lock size={15} />
                      <span>尚未登场的重要人物</span>
                    </div>
                    <p className="spoiler-lock-hint">
                      为防止提前泄露关键人物身份，该档案将在阅读至第 {c.introChapter}{' '}
                      {work.chapterUnit} 后自动解锁。
                    </p>
                  </article>
                );
              }

              return (
                <article
                  key={c.id}
                  className="card stack-sm"
                  style={{
                    borderColor: isHighlighted ? 'var(--accent)' : undefined,
                    boxShadow: isHighlighted ? '0 0 0 2px var(--accent-soft)' : undefined,
                  }}
                >
                  <div className="row-between">
                    <div>
                      <h3 className="serif" style={{ margin: 0, fontSize: 18 }}>
                        {c.name}
                      </h3>
                      {c.originalName && (
                        <div className="small muted">{c.originalName}</div>
                      )}
                    </div>
                    <div className="row-center">
                      <span className="badge badge-accent">{c.importance}</span>
                      <span className="badge">
                        第 {c.introChapter} {work.chapterUnit}登场
                      </span>
                    </div>
                  </div>

                  <div className="small secondary">
                    <strong>初始身份：</strong>
                    {c.safeRole}
                  </div>

                  <div className="row-center">
                    {c.safeTraits.map((trait) => (
                      <span key={trait} className="badge">
                        {trait}
                      </span>
                    ))}
                  </div>

                  {cv.unlockedStages.length > 0 && (
                    <div className="stack-xs" style={{ marginTop: 4 }}>
                      <div className="small muted" style={{ fontWeight: 600 }}>
                        已解锁人物演变轨迹
                      </div>
                      {cv.unlockedStages.map((st) => (
                        <div
                          key={`${c.id}-${st.unlockChapter}`}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 8,
                            background: 'var(--bg-muted)',
                          }}
                          className="small"
                        >
                          <strong>
                            [第 {st.unlockChapter} {work.chapterUnit}] {st.title}：
                          </strong>
                          <span className="secondary">{st.development}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {cv.lockedStagesCount > 0 && (
                    <div className="small muted row-center">
                      <Lock size={13} /> 还有 {cv.lockedStagesCount} 段后续转变待第{' '}
                      {cv.nextUnlockChapter} {work.chapterUnit} 起解锁
                    </div>
                  )}

                  {cv.fateUnlocked ? (
                    <div
                      style={{
                        padding: '10px 12px',
                        borderRadius: 8,
                        background: 'var(--safe-soft)',
                      }}
                      className="small"
                    >
                      <div style={{ color: 'var(--safe)', fontWeight: 700, marginBottom: 3 }}>
                        <CheckCircle2 size={13} style={{ verticalAlign: -2 }} /> 人物最终命运与弧光（已读完解锁）
                      </div>
                      <span className="secondary">{c.fate}</span>
                    </div>
                  ) : (
                    <div className="spoiler-lock" style={{ padding: '10px 12px' }}>
                      <div className="spoiler-lock-header" style={{ fontSize: 12.5 }}>
                        <Lock size={13} />
                        <span>人物最终命运已锁定</span>
                      </div>
                      <p className="spoiler-lock-hint" style={{ fontSize: 12 }}>
                        标记「已经读完」（或读完第 {work.totalChapters} {work.chapterUnit}）后自动解锁结局归宿。
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: Themes, Craft, Symbols, Classic Passages (Modules 9-12) */}
      {activeTab === 'analysis' && (
        <div className="stack-lg">
          {/* Themes */}
          <section className="stack-sm">
            <h2 className="serif" style={{ margin: 0, fontSize: 20 }}>
              9. 主题思想
            </h2>
            <div className="stack-sm">
              {themeViews.map(({ theme, deepUnlocked }) => (
                <article key={theme.id} className="card stack-sm">
                  <div className="row-between">
                    <h3 className="serif" style={{ margin: 0, fontSize: 17.5 }}>
                      {theme.title}
                    </h3>
                    <span className={`badge ${deepUnlocked ? 'badge-safe' : ''}`}>
                      {deepUnlocked
                        ? '深度解读已解锁'
                        : `深度剖析第 ${theme.unlockChapter} ${work.chapterUnit}解锁`}
                    </span>
                  </div>
                  <p className="reading-prose" style={{ margin: 0 }}>
                    <strong>无剧透导引：</strong>
                    {theme.safeIntro}
                  </p>
                  {deepUnlocked ? (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: 10,
                        background: 'var(--bg-muted)',
                      }}
                    >
                      <p className="reading-prose" style={{ margin: 0 }}>
                        {theme.deepAnalysis}
                      </p>
                    </div>
                  ) : (
                    <div className="spoiler-lock">
                      <div className="spoiler-lock-header">
                        <Lock size={14} /> 涉及中后期剧情的主题深挖已隐藏
                      </div>
                      <p className="spoiler-lock-hint">
                        读至第 {theme.unlockChapter} {work.chapterUnit} 后解锁完整思想剖析。
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* Writing Techniques */}
          <section className="stack-sm">
            <h2 className="serif" style={{ margin: 0, fontSize: 20 }}>
              10. 写作手法与叙事技艺
            </h2>
            <div className="grid-2">
              {techniqueViews.map(({ technique, unlocked }) => (
                <article key={technique.id} className="card stack-sm">
                  <h3 className="serif" style={{ margin: 0, fontSize: 17 }}>
                    {technique.name}
                  </h3>
                  <p className="reading-prose" style={{ margin: 0 }}>
                    {technique.explanation}
                  </p>
                  {unlocked ? (
                    <div
                      className="small secondary"
                      style={{
                        padding: '10px 12px',
                        borderRadius: 8,
                        background: 'var(--bg-muted)',
                      }}
                    >
                      <strong>文本实例：</strong>
                      {technique.exampleNote}
                    </div>
                  ) : (
                    <div className="small muted row-center">
                      <Lock size={13} /> 实例解析涉及第 {technique.unlockChapter}{' '}
                      {work.chapterUnit} 情节，到达后解锁
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* Symbols & Metaphors */}
          <section className="stack-sm">
            <h2 className="serif" style={{ margin: 0, fontSize: 20 }}>
              11. 象征与隐喻体系
            </h2>
            <div className="grid-3">
              {symbolViews.map(({ symbol, deepUnlocked }) => (
                <article key={symbol.id} className="card stack-sm">
                  <div className="row-between">
                    <h3 className="serif" style={{ margin: 0, fontSize: 17, color: 'var(--accent)' }}>
                      {symbol.symbol}
                    </h3>
                    {!deepUnlocked && <Lock size={14} color="var(--ink-muted)" />}
                  </div>
                  <p className="small secondary" style={{ margin: 0 }}>
                    <strong>初读线索：</strong>
                    {symbol.earlyCue}
                  </p>
                  {deepUnlocked ? (
                    <p
                      className="small"
                      style={{
                        margin: 0,
                        padding: '9px 11px',
                        borderRadius: 8,
                        background: 'var(--bg-muted)',
                      }}
                    >
                      <strong>深层象征：</strong>
                      {symbol.deepMeaning}
                    </p>
                  ) : (
                    <div className="small muted">
                      深层寓意将在第 {symbol.unlockChapter} {work.chapterUnit} 解锁
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* Classic Passages */}
          <section className="stack-sm">
            <h2 className="serif" style={{ margin: 0, fontSize: 20 }}>
              12. 经典片段赏析
            </h2>
            <div className="stack-sm">
              {passageViews.map(({ passage, unlocked }) => (
                <article key={passage.id} className="card stack-sm">
                  <div className="row-between">
                    <span className="badge badge-gold">{passage.chapterRef}</span>
                    <span className="small muted">
                      {passage.isPublicDomainQuote
                        ? '公版原著精要引文'
                        : '原创剧情意译与文本赏析（版权合规）'}
                    </span>
                  </div>
                  {unlocked ? (
                    <>
                      <div className="small secondary">{passage.context}</div>
                      <blockquote className="quote-block" style={{ margin: 0 }}>
                        {passage.excerptOrParaphrase}
                      </blockquote>
                      <p className="reading-prose" style={{ margin: 0 }}>
                        {passage.commentary}
                      </p>
                    </>
                  ) : (
                    <div className="spoiler-lock">
                      <div className="spoiler-lock-header">
                        <Lock size={14} /> 经典片段赏析已锁（第 {passage.unlockChapter}{' '}
                        {work.chapterUnit}解锁）
                      </div>
                      <p className="spoiler-lock-hint">
                        为避免关键台词与高潮场面提前泄露，读至对应进度后自动开放赏析。
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 6: Personal Reading Notes (Module 13) */}
      {activeTab === 'notes' && (
        <div className="stack-md">
          <div className="card stack-md">
            <div className="row-between">
              <h2 className="serif" style={{ margin: 0, fontSize: 20 }}>
                13. 我的《{work.title}》精读笔记
              </h2>
              <Link to="/diary" className="btn btn-sm">
                <NotebookPen size={14} /> 前往全局阅读日记
              </Link>
            </div>

            <form onSubmit={handleSaveNote} className="stack-sm">
              <div className="grid-2">
                <input
                  className="input"
                  placeholder="笔记标题（如：对人物动机的思考）"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                />
                <input
                  type="number"
                  min={1}
                  max={work.totalChapters}
                  className="input"
                  placeholder={`关联${work.chapterUnit}数（选填，1–${work.totalChapters}）`}
                  value={noteChapter}
                  onChange={(e) => setNoteChapter(e.target.value)}
                />
              </div>
              <textarea
                className="textarea"
                placeholder="写下你的批注、质疑、人物印象或摘录思考（仅保存在本机浏览器）…"
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                required
              />
              <div>
                <button type="submit" className="btn btn-primary">
                  保存本地笔记
                </button>
              </div>
            </form>
          </div>

          {bookNotes.length === 0 ? (
            <div className="card small secondary" style={{ textAlign: 'center', padding: 32 }}>
              你还没有为《{work.title}》写过笔记。边读边记下你的第一印象，读完后再回头对照会非常有意思。
            </div>
          ) : (
            <div className="stack-sm">
              {bookNotes.map((note) => (
                <article key={note.id} className="card stack-xs">
                  <div className="row-between">
                    <div className="row-center">
                      <strong className="serif" style={{ fontSize: 16.5 }}>
                        {note.title}
                      </strong>
                      {note.chapterRef && (
                        <span className="badge badge-accent">
                          第 {note.chapterRef} {work.chapterUnit}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="删除笔记"
                      onClick={() => deleteNote(note.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <p className="reading-prose" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                    {note.content}
                  </p>
                  <div className="small muted">{note.createdAt.slice(0, 16).replace('T', ' ')}</div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
