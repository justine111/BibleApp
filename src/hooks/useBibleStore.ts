import { useState, useEffect, useCallback } from 'react';
import { BIBLE_BOOKS, BibleVersionId, ThemeMode } from '../data/bibleCatalog';

export interface BookmarkEntry {
  key: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  savedAt: string;
}

export interface NoteEntry {
  key: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  quote: string;
  text: string;
  updatedAt: string;
}

const STORAGE_KEY = 'selah_bible_companion_v2';

interface StoredState {
  themeMode: ThemeMode;
  fontSize: number;
  bibleVersion: BibleVersionId;
  currentBookId: string;
  currentChapterNum: number;
  highlights: Record<string, string>;
  bookmarks: BookmarkEntry[];
  notes: Record<string, NoteEntry>;
  completedSteps: string[];
}

const DEFAULT_STATE: StoredState = {
  themeMode: 'light',
  fontSize: 18,
  bibleVersion: 'ESV',
  currentBookId: 'psalms',
  currentChapterNum: 23,
  highlights: {
    'psalms-23-2': 'olive',
    'john-1-5': 'amber',
  },
  bookmarks: [
    {
      key: 'psalms-23-1',
      bookId: 'psalms',
      bookName: 'Psalms',
      chapter: 23,
      verse: 1,
      text: 'The LORD is my shepherd; I shall not want.',
      savedAt: '2026-12-10T08:00:00.000Z',
    },
  ],
  notes: {
    'psalms-23-2': {
      key: 'psalms-23-2',
      bookId: 'psalms',
      bookName: 'Psalms',
      chapter: 23,
      verse: 2,
      quote: 'He makes me lie down in green pastures. He leads me beside still waters.',
      text: 'A reminder to slow down before starting the morning.',
      updatedAt: '2026-12-10T08:05:00.000Z',
    },
  },
  completedSteps: ['peace-refuge-1'],
};

function readInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useBibleStore() {
  const [state, setState] = useState<StoredState>(readInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.themeMode]);

  const currentBook =
    BIBLE_BOOKS.find((b) => b.id === state.currentBookId) || BIBLE_BOOKS[0];
  const currentChapterNum = Math.max(
    1,
    Math.min(state.currentChapterNum, currentBook.chaptersCount)
  );

  const setThemeMode = useCallback((themeMode: ThemeMode) => {
    setState((prev) => ({ ...prev, themeMode }));
  }, []);

  const setBibleVersion = useCallback((bibleVersion: BibleVersionId) => {
    setState((prev) => ({ ...prev, bibleVersion }));
  }, []);

  const setFontSize = useCallback((updater: number | ((prev: number) => number)) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev.fontSize) : updater;
      return { ...prev, fontSize: Math.max(15, Math.min(26, next)) };
    });
  }, []);

  const openChapter = useCallback((bookId: string, chapterNum: number) => {
    const book = BIBLE_BOOKS.find((b) => b.id === bookId) || BIBLE_BOOKS[0];
    const clamped = Math.max(1, Math.min(chapterNum, book.chaptersCount));
    setState((prev) => ({
      ...prev,
      currentBookId: book.id,
      currentChapterNum: clamped,
    }));
  }, []);

  const setVerseHighlight = useCallback((verseKey: string, inkId: string | null) => {
    setState((prev) => {
      const nextHighlights = { ...prev.highlights };
      if (!inkId || nextHighlights[verseKey] === inkId) {
        delete nextHighlights[verseKey];
      } else {
        nextHighlights[verseKey] = inkId;
      }
      return { ...prev, highlights: nextHighlights };
    });
  }, []);

  const toggleBookmark = useCallback((entry: Omit<BookmarkEntry, 'savedAt'>) => {
    setState((prev) => {
      const exists = prev.bookmarks.some((b) => b.key === entry.key);
      const bookmarks = exists
        ? prev.bookmarks.filter((b) => b.key !== entry.key)
        : [{ ...entry, savedAt: new Date().toISOString() }, ...prev.bookmarks];
      return { ...prev, bookmarks };
    });
  }, []);

  const saveNote = useCallback(
    (verseKey: string, meta: Omit<NoteEntry, 'key' | 'text' | 'updatedAt'>, text: string) => {
      setState((prev) => {
        const nextNotes = { ...prev.notes };
        if (!text.trim()) {
          delete nextNotes[verseKey];
        } else {
          nextNotes[verseKey] = {
            ...meta,
            key: verseKey,
            text: text.trim(),
            updatedAt: new Date().toISOString(),
          };
        }
        return { ...prev, notes: nextNotes };
      });
    },
    []
  );

  const togglePlanStep = useCallback((stepKey: string) => {
    setState((prev) => {
      const exists = prev.completedSteps.includes(stepKey);
      const completedSteps = exists
        ? prev.completedSteps.filter((k) => k !== stepKey)
        : [...prev.completedSteps, stepKey];
      return { ...prev, completedSteps };
    });
  }, []);

  return {
    themeMode: state.themeMode,
    fontSize: state.fontSize,
    bibleVersion: state.bibleVersion,
    currentBook,
    currentChapterNum,
    highlights: state.highlights,
    bookmarks: state.bookmarks,
    notes: state.notes,
    completedSteps: state.completedSteps,
    setThemeMode,
    setBibleVersion,
    setFontSize,
    openChapter,
    setVerseHighlight,
    toggleBookmark,
    saveNote,
    togglePlanStep,
  };
}
