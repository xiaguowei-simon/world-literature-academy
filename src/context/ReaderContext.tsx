import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  BookNote,
  BookProgress,
  DiaryEntry,
  ReaderState,
  ReadingStatus,
  ThemeMode,
} from '../types/literature';
import {
  exportReaderStateJSON,
  loadReaderState,
  parseImportedReaderState,
  saveReaderState,
} from '../storage/readerStorage';
import { getDefaultProgress } from '../engine/spoilerGuard';

interface ReaderContextValue {
  state: ReaderState;
  toggleStrictSpoilerGuard: () => void;
  setTheme: (theme: ThemeMode) => void;
  setFontSize: (size: ReaderState['fontSize']) => void;
  getBookProgress: (bookId: string) => BookProgress;
  setBookStatus: (bookId: string, status: ReadingStatus, totalChapters: number) => void;
  setBookChapter: (bookId: string, chapter: number, totalChapters: number) => void;
  toggleFavorite: (bookId: string) => void;
  isFavorite: (bookId: string) => boolean;
  addNote: (input: { bookId: string; chapterRef?: number; title: string; content: string }) => void;
  deleteNote: (noteId: string) => void;
  addDiaryEntry: (input: Omit<DiaryEntry, 'id' | 'createdAt'>) => void;
  deleteDiaryEntry: (entryId: string) => void;
  exportBackup: () => string;
  importBackup: (rawJson: string) => boolean;
}

const ReaderContext = createContext<ReaderContextValue | null>(null);

export const ReaderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ReaderState>(() => loadReaderState());

  useEffect(() => {
    saveReaderState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-font', state.fontSize);
  }, [state.theme, state.fontSize]);

  const value = useMemo<ReaderContextValue>(() => {
    const getBookProgress = (bookId: string): BookProgress =>
      state.progressByBook[bookId] ?? getDefaultProgress(bookId);

    return {
      state,
      toggleStrictSpoilerGuard: () =>
        setState((prev) => ({
          ...prev,
          strictSpoilerGuard: !prev.strictSpoilerGuard,
        })),

      setTheme: (theme) => setState((prev) => ({ ...prev, theme })),

      setFontSize: (fontSize) => setState((prev) => ({ ...prev, fontSize })),

      getBookProgress,

      setBookStatus: (bookId, status, totalChapters) => {
        const now = new Date().toISOString();
        setState((prev) => {
          const existing = prev.progressByBook[bookId];
          let currentChapter = existing?.currentChapter ?? 0;
          if (status === 'unread') currentChapter = 0;
          if (status === 'reading' && currentChapter <= 0) currentChapter = 1;
          if (status === 'reading' && currentChapter >= totalChapters) {
            currentChapter = Math.max(1, totalChapters - 1);
          }
          if (status === 'finished') currentChapter = totalChapters;

          return {
            ...prev,
            progressByBook: {
              ...prev.progressByBook,
              [bookId]: {
                bookId,
                status,
                currentChapter,
                updatedAt: now,
                startedAt:
                  existing?.startedAt ?? (status !== 'unread' ? now : undefined),
                finishedAt: status === 'finished' ? now : existing?.finishedAt,
              },
            },
          };
        });
      },

      setBookChapter: (bookId, chapter, totalChapters) => {
        const clamped = Math.max(0, Math.min(totalChapters, Math.round(chapter)));
        const now = new Date().toISOString();
        setState((prev) => {
          const existing = prev.progressByBook[bookId];
          const status: ReadingStatus =
            clamped <= 0 ? 'unread' : clamped >= totalChapters ? 'finished' : 'reading';
          return {
            ...prev,
            progressByBook: {
              ...prev.progressByBook,
              [bookId]: {
                bookId,
                status,
                currentChapter: clamped,
                updatedAt: now,
                startedAt: existing?.startedAt ?? (clamped > 0 ? now : undefined),
                finishedAt: status === 'finished' ? now : existing?.finishedAt,
              },
            },
          };
        });
      },

      toggleFavorite: (bookId) => {
        setState((prev) => {
          const exists = prev.favorites.includes(bookId);
          return {
            ...prev,
            favorites: exists
              ? prev.favorites.filter((id) => id !== bookId)
              : [bookId, ...prev.favorites],
          };
        });
      },

      isFavorite: (bookId) => state.favorites.includes(bookId),

      addNote: ({ bookId, chapterRef, title, content }) => {
        const now = new Date().toISOString();
        const note: BookNote = {
          id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          bookId,
          chapterRef,
          title: title.trim() || '精读笔记',
          content: content.trim(),
          createdAt: now,
          updatedAt: now,
        };
        if (!note.content) return;
        setState((prev) => ({ ...prev, notes: [note, ...prev.notes] }));
      },

      deleteNote: (noteId) => {
        setState((prev) => ({
          ...prev,
          notes: prev.notes.filter((n) => n.id !== noteId),
        }));
      },

      addDiaryEntry: (input) => {
        const now = new Date().toISOString();
        const entry: DiaryEntry = {
          ...input,
          id: `diary-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: now,
        };
        if (!entry.content.trim()) return;
        setState((prev) => ({ ...prev, diary: [entry, ...prev.diary] }));
      },

      deleteDiaryEntry: (entryId) => {
        setState((prev) => ({
          ...prev,
          diary: prev.diary.filter((d) => d.id !== entryId),
        }));
      },

      exportBackup: () => exportReaderStateJSON(state),

      importBackup: (rawJson) => {
        const parsed = parseImportedReaderState(rawJson);
        if (!parsed) return false;
        setState(parsed);
        return true;
      },
    };
  }, [state]);

  return <ReaderContext.Provider value={value}>{children}</ReaderContext.Provider>;
};

export function useReader(): ReaderContextValue {
  const ctx = useContext(ReaderContext);
  if (!ctx) throw new Error('useReader must be used inside ReaderProvider');
  return ctx;
}
