import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BIBLE_BOOKS, THEMES } from '../data/bibleData';

const STORAGE_KEY = '@selah_bible_state_v2';
const BibleContext = createContext(null);

export function BibleProvider({ children }) {
  const [themeId, setThemeId] = useState('light');
  const [fontSize, setFontSize] = useState(18);
  const [bibleVersion, setBibleVersion] = useState('ESV');
  const [currentBookId, setCurrentBookId] = useState('psalms');
  const [currentChapterNum, setCurrentChapterNum] = useState(23);
  const [highlights, setHighlights] = useState({});
  const [bookmarks, setBookmarks] = useState([]);
  const [notes, setNotes] = useState({});
  const [completedPlanSteps, setCompletedPlanSteps] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.themeId) setThemeId(parsed.themeId);
        if (parsed.fontSize) setFontSize(parsed.fontSize);
        if (parsed.bibleVersion) setBibleVersion(parsed.bibleVersion);
        if (parsed.currentBookId) setCurrentBookId(parsed.currentBookId);
        if (parsed.currentChapterNum) setCurrentChapterNum(parsed.currentChapterNum);
        if (parsed.highlights) setHighlights(parsed.highlights);
        if (parsed.bookmarks) setBookmarks(parsed.bookmarks);
        if (parsed.notes) setNotes(parsed.notes);
        if (parsed.completedPlanSteps) setCompletedPlanSteps(parsed.completedPlanSteps);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        themeId,
        fontSize,
        bibleVersion,
        currentBookId,
        currentChapterNum,
        highlights,
        bookmarks,
        notes,
        completedPlanSteps,
      })
    ).catch(() => {});
  }, [
    hydrated,
    themeId,
    fontSize,
    bibleVersion,
    currentBookId,
    currentChapterNum,
    highlights,
    bookmarks,
    notes,
    completedPlanSteps,
  ]);

  const theme = THEMES[themeId] || THEMES.light;
  const currentBook = BIBLE_BOOKS.find((b) => b.id === currentBookId) || BIBLE_BOOKS[0];
  const clampedChapter = Math.max(1, Math.min(currentChapterNum, currentBook.chaptersCount));

  const openChapter = useCallback((bookId, chapterNum) => {
    const targetBook = BIBLE_BOOKS.find((b) => b.id === bookId) || BIBLE_BOOKS[0];
    setCurrentBookId(targetBook.id);
    setCurrentChapterNum(Math.max(1, Math.min(chapterNum, targetBook.chaptersCount)));
  }, []);

  const setVerseHighlight = useCallback((verseKey, colorId) => {
    setHighlights((prev) => {
      const next = { ...prev };
      if (!colorId || next[verseKey] === colorId) {
        delete next[verseKey];
      } else {
        next[verseKey] = colorId;
      }
      return next;
    });
  }, []);

  const toggleBookmark = useCallback((item) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.key === item.key);
      if (exists) return prev.filter((b) => b.key !== item.key);
      return [{ ...item, savedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const saveNote = useCallback((verseKey, meta, text) => {
    setNotes((prev) => {
      const next = { ...prev };
      if (!text.trim()) {
        delete next[verseKey];
      } else {
        next[verseKey] = { ...meta, text: text.trim(), updatedAt: new Date().toISOString() };
      }
      return next;
    });
  }, []);

  const togglePlanStep = useCallback((stepKey) => {
    setCompletedPlanSteps((prev) =>
      prev.includes(stepKey) ? prev.filter((k) => k !== stepKey) : [...prev, stepKey]
    );
  }, []);

  return (
    <BibleContext.Provider
      value={{
        theme,
        themeId,
        setThemeId,
        fontSize,
        setFontSize,
        bibleVersion,
        setBibleVersion,
        currentBook,
        currentChapterNum: clampedChapter,
        openChapter,
        highlights,
        setVerseHighlight,
        bookmarks,
        toggleBookmark,
        notes,
        saveNote,
        completedPlanSteps,
        togglePlanStep,
      }}
    >
      {children}
    </BibleContext.Provider>
  );
}

export function useBible() {
  const ctx = useContext(BibleContext);
  if (!ctx) throw new Error('useBible must be used inside BibleProvider');
  return ctx;
}
