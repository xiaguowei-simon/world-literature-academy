import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Download,
  NotebookPen,
  Trash2,
  Upload,
} from 'lucide-react';
import { ALL_WORKS, WORKS_BY_ID } from '../data';
import { useReader } from '../context/ReaderContext';
import { BookCover } from '../components/BookCover';
import { getProgressPercent } from '../engine/spoilerGuard';
import type { DiaryEntry } from '../types/literature';

type DiaryTab = 'diary' | 'progress' | 'favorites' | 'notes' | 'backup';

export const DiaryPage: React.FC = () => {
  const {
    state,
    addDiaryEntry,
    deleteDiaryEntry,
    deleteNote,
    exportBackup,
    importBackup,
  } = useReader();

  const [tab, setTab] = useState<DiaryTab>('diary');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [bookId, setBookId] = useState('');
  const [chapterLabel, setChapterLabel] = useState('');
  const [mood, setMood] = useState<DiaryEntry['mood']>('沉浸');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [importText, setImportText] = useState('');
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);

  const trackedProgress = Object.values(state.progressByBook)
    .filter((p) => p.status !== 'unread')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const favoriteWorks = state.favorites
    .map((id) => WORKS_BY_ID[id])
    .filter((w): w is NonNullable<typeof w> => Boolean(w));

  const handleDiarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    addDiaryEntry({
      date,
      bookId: bookId || undefined,
      chapterLabel: chapterLabel.trim() || undefined,
      mood,
      title: title.trim() || `${date} 阅读随笔`,
      content: content.trim(),
    });
    setTitle('');
    setContent('');
    setChapterLabel('');
  };

  const handleDownloadBackup = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `world-literature-academy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupFeedback('已导出本地阅读备份 JSON 文件。');
  };

  const handleImport = () => {
    const ok = importBackup(importText);
    setBackupFeedback(
      ok ? '恢复成功！你的阅读进度、收藏、笔记与日记已还原。' : '导入失败：请检查是否为有效的备份 JSON。'
    );
    if (ok) setImportText('');
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div className="eyebrow">
          <NotebookPen size={14} /> Personal Literary Study
        </div>
        <h1 className="page-title">我的书架、阅读日记与本地笔记</h1>
        <p className="page-subtitle">
          所有阅读进度、收藏、章节批注与阅读日记均离线保存在本机浏览器中，零账号门槛、隐私自主可控。
        </p>
      </div>

      <div className="tabs-scroll">
        {[
          { id: 'diary', label: `阅读日记 (${state.diary.length})` },
          { id: 'progress', label: `阅读进度 (${trackedProgress.length})` },
          { id: 'favorites', label: `我的收藏 (${favoriteWorks.length})` },
          { id: 'notes', label: `全书笔记 (${state.notes.length})` },
          { id: 'backup', label: '备份与恢复' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id as DiaryTab)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'diary' && (
        <div className="stack-md">
          <form onSubmit={handleDiarySubmit} className="card stack-sm">
            <h2 className="serif" style={{ margin: 0, fontSize: 19 }}>
              写一篇今日阅读日记
            </h2>
            <div className="grid-3">
              <input
                type="date"
                className="input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <select
                className="select"
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
              >
                <option value="">关联作品（选填）</option>
                {ALL_WORKS.map((w) => (
                  <option key={w.id} value={w.id}>
                    《{w.title}》
                  </option>
                ))}
              </select>
              <select
                className="select"
                value={mood}
                onChange={(e) => setMood(e.target.value as DiaryEntry['mood'])}
              >
                {(['沉浸', '震撼', '思辨', '治愈', '重读'] as const).map((m) => (
                  <option key={m} value={m}>
                    心境：{m}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid-2">
              <input
                className="input"
                placeholder="日记标题（例如：雨夜初读《呼啸山庄》）"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <input
                className="input"
                placeholder="今日读到哪一章（选填，如：第12章）"
                value={chapterLabel}
                onChange={(e) => setChapterLabel(e.target.value)}
              />
            </div>
            <textarea
              className="textarea"
              placeholder="记录此刻打动你的一段描写、一次共鸣或一个悬念猜想…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
            <div>
              <button type="submit" className="btn btn-primary">
                保存阅读日记
              </button>
            </div>
          </form>

          {state.diary.length === 0 ? (
            <div className="card small secondary" style={{ textAlign: 'center', padding: 36 }}>
              还没有阅读日记。记录每天翻过的一小段文字，几个月后回望便是独一无二的个人文学年表。
            </div>
          ) : (
            <div className="stack-sm">
              {state.diary.map((entry) => {
                const linkedBook = entry.bookId ? WORKS_BY_ID[entry.bookId] : undefined;
                return (
                  <article key={entry.id} className="card stack-xs">
                    <div className="row-between">
                      <div className="row-center">
                        <span className="badge badge-gold">{entry.date}</span>
                        <span className="badge badge-accent">{entry.mood}</span>
                        {linkedBook && (
                          <Link to={`/book/${linkedBook.id}`} className="badge">
                            《{linkedBook.title}》
                          </Link>
                        )}
                        {entry.chapterLabel && <span className="badge">{entry.chapterLabel}</span>}
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="删除日记"
                        onClick={() => deleteDiaryEntry(entry.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <h3 className="serif" style={{ margin: '4px 0', fontSize: 18 }}>
                      {entry.title}
                    </h3>
                    <p className="reading-prose" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                      {entry.content}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'progress' && (
        <div className="stack-sm">
          {trackedProgress.length === 0 ? (
            <div className="card small secondary" style={{ textAlign: 'center', padding: 36 }}>
              尚未开始记录任何名著进度。去{' '}
              <Link to="/books" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                名著书库
              </Link>{' '}
              挑一本书开启防剧透精读之旅吧。
            </div>
          ) : (
            <div className="grid-2">
              {trackedProgress.map((p) => {
                const work = WORKS_BY_ID[p.bookId];
                if (!work) return null;
                const pct = getProgressPercent(work, p);
                return (
                  <Link
                    key={p.bookId}
                    to={`/book/${work.id}`}
                    className="card card-hover"
                    style={{ display: 'flex', gap: 14, alignItems: 'center' }}
                  >
                    <BookCover work={work} size="sm" />
                    <div style={{ flex: 1, minWidth: 0 }} className="stack-xs">
                      <div className="row-between">
                        <strong className="serif" style={{ fontSize: 16.5 }}>
                          {work.title}
                        </strong>
                        {p.status === 'finished' ? (
                          <span className="badge badge-safe">
                            <CheckCircle2 size={12} /> 已读完
                          </span>
                        ) : (
                          <span className="badge badge-accent">{pct}%</span>
                        )}
                      </div>
                      <div className="small secondary">
                        第 {p.currentChapter} / {work.totalChapters} {work.chapterUnit}
                      </div>
                      <div className="meter-track">
                        <div className="meter-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div className="stack-sm">
          {favoriteWorks.length === 0 ? (
            <div className="card small secondary" style={{ textAlign: 'center', padding: 36 }}>
              暂无收藏名著。在任意作品页点击右上角「收藏」即可加入书架。
            </div>
          ) : (
            <div className="grid-2">
              {favoriteWorks.map((work) => (
                <Link
                  key={work.id}
                  to={`/book/${work.id}`}
                  className="card card-hover"
                  style={{ display: 'flex', gap: 14 }}
                >
                  <BookCover work={work} size="sm" />
                  <div className="stack-xs">
                    <div className="row-center">
                      <Bookmark size={14} fill="var(--gold)" color="var(--gold)" />
                      <strong className="serif" style={{ fontSize: 16.5 }}>
                        {work.title}
                      </strong>
                    </div>
                    <p className="small secondary" style={{ margin: 0 }}>
                      {work.spoilerFreePitch}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'notes' && (
        <div className="stack-sm">
          {state.notes.length === 0 ? (
            <div className="card small secondary" style={{ textAlign: 'center', padding: 36 }}>
              还没有书籍精读笔记。在任意名著详情页切换到「我的笔记」即可记录。
            </div>
          ) : (
            state.notes.map((note) => {
              const work = WORKS_BY_ID[note.bookId];
              return (
                <article key={note.id} className="card stack-xs">
                  <div className="row-between">
                    <div className="row-center">
                      {work && (
                        <Link to={`/book/${work.id}?tab=notes`} className="badge badge-accent">
                          《{work.title}》
                        </Link>
                      )}
                      {note.chapterRef && work && (
                        <span className="badge">
                          第 {note.chapterRef} {work.chapterUnit}
                        </span>
                      )}
                      <strong className="serif">{note.title}</strong>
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
                </article>
              );
            })
          )}
        </div>
      )}

      {tab === 'backup' && (
        <div className="card stack-md">
          <h2 className="serif" style={{ margin: 0, fontSize: 19 }}>
            本地数据导出与迁移
          </h2>
          <p className="small secondary" style={{ margin: 0 }}>
            因为本站为纯前端离线 PWA，换设备或清理浏览器缓存前可随时一键导出全部阅读进度、收藏、笔记与阅读日记。
          </p>
          <div>
            <button type="button" className="btn btn-primary" onClick={handleDownloadBackup}>
              <Download size={16} /> 导出 JSON 备份文件
            </button>
          </div>
          <hr className="divider" />
          <div className="stack-sm">
            <label className="small muted" htmlFor="import-json">
              粘贴先前导出的 JSON 内容以恢复数据：
            </label>
            <textarea
              id="import-json"
              className="textarea"
              placeholder='{"app":"World Literature Academy",...}'
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
            />
            <div>
              <button
                type="button"
                className="btn"
                onClick={handleImport}
                disabled={!importText.trim()}
              >
                <Upload size={15} /> 导入并还原
              </button>
            </div>
          </div>
          {backupFeedback && (
            <div className="badge badge-safe" style={{ alignSelf: 'flex-start', padding: '6px 12px' }}>
              {backupFeedback}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
