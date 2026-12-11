import { useState, useEffect, useRef, useMemo } from 'react';
import {
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  Volume2,
  SlidersHorizontal,
  X,
  MessageSquarePlus,
  Search,
} from 'lucide-react';
import {
  BIBLE_BOOKS,
  BIBLE_VERSIONS,
  BibleBookMeta,
  BibleVerse,
  BibleVersionId,
  HIGHLIGHT_INKS,
  ThemeMode,
} from '../data/bibleCatalog';
import { BookmarkEntry, NoteEntry } from '../hooks/useBibleStore';
import { AudioDock } from './AudioDock';

interface BibleReaderViewProps {
  currentBook: BibleBookMeta;
  currentChapterNum: number;
  verses: BibleVerse[];
  loadingChapter: boolean;
  chapterError: string | null;
  bibleVersion: BibleVersionId;
  effectiveVersion: BibleVersionId;
  usedFallback: boolean;
  durationEstimate: string;
  themeMode: ThemeMode;
  fontSize: number;
  highlights: Record<string, string>;
  bookmarks: BookmarkEntry[];
  notes: Record<string, NoteEntry>;
  onOpenChapter: (bookId: string, chapterNum: number) => void;
  onSetBibleVersion: (version: BibleVersionId) => void;
  onSetThemeMode: (mode: ThemeMode) => void;
  onSetFontSize: (updater: number | ((prev: number) => number)) => void;
  onSetHighlight: (verseKey: string, inkId: string | null) => void;
  onToggleBookmark: (entry: Omit<BookmarkEntry, 'savedAt'>) => void;
  onSaveNote: (
    verseKey: string,
    meta: Omit<NoteEntry, 'key' | 'text' | 'updatedAt'>,
    text: string
  ) => void;
  audio: {
    isPlaying: boolean;
    activeVerseIndex: number;
    rate: number;
    sleepMinutes: number;
    voices: SpeechSynthesisVoice[];
    selectedVoiceURI: string;
    setSelectedVoiceURI: (uri: string) => void;
    togglePlay: () => void;
    playFromVerse: (idx: number) => void;
    prevVerse: () => void;
    nextVerse: () => void;
    cycleRate: () => void;
    cycleSleepTimer: () => void;
  };
}

export function BibleReaderView({
  currentBook,
  currentChapterNum,
  verses,
  loadingChapter,
  chapterError,
  bibleVersion,
  effectiveVersion,
  usedFallback,
  durationEstimate,
  themeMode,
  fontSize,
  highlights,
  bookmarks,
  notes,
  onOpenChapter,
  onSetBibleVersion,
  onSetThemeMode,
  onSetFontSize,
  onSetHighlight,
  onToggleBookmark,
  onSaveNote,
  audio,
}: BibleReaderViewProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [versionModalOpen, setVersionModalOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [testamentFilter, setTestamentFilter] = useState<'All' | 'Old Testament' | 'New Testament'>('All');
  const [bookSearch, setBookSearch] = useState('');
  const [expandedBookId, setExpandedBookId] = useState<string>(currentBook.id);
  const [selectedVerse, setSelectedVerse] = useState<{ verse: BibleVerse; idx: number } | null>(
    null
  );
  const [noteDraft, setNoteDraft] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const verseRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    setExpandedBookId(currentBook.id);
  }, [currentBook.id]);

  useEffect(() => {
    if (audio.isPlaying) {
      const target = verseRefs.current[audio.activeVerseIndex];
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [audio.isPlaying, audio.activeVerseIndex]);

  useEffect(() => {
    if (!selectedVerse) return;
    const key = `${currentBook.id}-${currentChapterNum}-${selectedVerse.verse.number}`;
    setNoteDraft(notes[key]?.text || '');
  }, [selectedVerse, currentBook.id, currentChapterNum, notes]);

  const filteredBooks = useMemo(() => {
    const q = bookSearch.trim().toLowerCase();
    return BIBLE_BOOKS.filter((b) => {
      if (testamentFilter !== 'All' && b.testament !== testamentFilter) return false;
      if (q && !b.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [testamentFilter, bookSearch]);

  // Previous / Next chapter navigation across all 1,189 chapters
  const bookIndex = BIBLE_BOOKS.findIndex((b) => b.id === currentBook.id);
  const prevChapterTarget = useMemo(() => {
    if (currentChapterNum > 1) {
      return { bookId: currentBook.id, bookName: currentBook.name, chapter: currentChapterNum - 1 };
    }
    if (bookIndex > 0) {
      const prevBook = BIBLE_BOOKS[bookIndex - 1];
      return { bookId: prevBook.id, bookName: prevBook.name, chapter: prevBook.chaptersCount };
    }
    return null;
  }, [bookIndex, currentBook, currentChapterNum]);

  const nextChapterTarget = useMemo(() => {
    if (currentChapterNum < currentBook.chaptersCount) {
      return { bookId: currentBook.id, bookName: currentBook.name, chapter: currentChapterNum + 1 };
    }
    if (bookIndex >= 0 && bookIndex < BIBLE_BOOKS.length - 1) {
      const nextBook = BIBLE_BOOKS[bookIndex + 1];
      return { bookId: nextBook.id, bookName: nextBook.name, chapter: 1 };
    }
    return null;
  }, [bookIndex, currentBook, currentChapterNum]);

  const readerPaperClass =
    themeMode === 'sepia'
      ? 'bg-[#FBF6EA] text-[#2C2217] border-[#DFD1B4]'
      : 'bg-white dark:bg-[#17191E] text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-800';

  const selectedVerseKey = selectedVerse
    ? `${currentBook.id}-${currentChapterNum}-${selectedVerse.verse.number}`
    : '';
  const isSelectedBookmarked = selectedVerseKey
    ? bookmarks.some((b) => b.key === selectedVerseKey)
    : false;

  const currentVersionObj =
    BIBLE_VERSIONS.find((v) => v.id === bibleVersion) || BIBLE_VERSIONS[0];

  const renderBookNavigator = (isMobile: boolean) => (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-stone-100 dark:bg-stone-800">
        {(
          [
            { id: 'All', label: 'All (66)' },
            { id: 'Old Testament', label: 'OT (39)' },
            { id: 'New Testament', label: 'NT (27)' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTestamentFilter(t.id)}
            className={`min-h-[34px] px-2 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
              testamentFilter === t.id
                ? 'bg-white dark:bg-[#17191E] text-stone-900 dark:text-stone-100 shadow-xs'
                : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 px-3 h-10 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-stone-900/60">
        <Search className="w-3.5 h-3.5 text-stone-400 shrink-0" />
        <input
          type="text"
          value={bookSearch}
          onChange={(e) => setBookSearch(e.target.value)}
          placeholder="Filter books..."
          className="w-full bg-transparent text-xs focus:outline-none"
        />
        {bookSearch && (
          <button
            type="button"
            onClick={() => setBookSearch('')}
            aria-label="Clear book filter"
            className="text-stone-400 hover:text-stone-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        {filteredBooks.map((book) => {
          const isExpanded = expandedBookId === book.id;
          const isCurrentBook = book.id === currentBook.id;
          return (
            <div
              key={book.id}
              className="rounded-xl border border-stone-200/70 dark:border-stone-800 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedBookId(isExpanded ? '' : book.id)}
                className={`w-full min-h-[42px] px-3 py-2 flex items-center justify-between text-left text-xs font-semibold transition-colors ${
                  isCurrentBook
                    ? 'bg-[#8C5327]/10 dark:bg-[#D4A359]/15 text-[#8C5327] dark:text-[#D4A359]'
                    : 'hover:bg-stone-100/70 dark:hover:bg-stone-800/60'
                }`}
              >
                <span className="truncate">{book.name}</span>
                <span className="flex items-center gap-1.5 text-[11px] font-normal text-stone-400 tabular-nums shrink-0">
                  {book.chaptersCount} ch
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>

              {isExpanded && (
                <div className="p-2.5 pt-1.5 bg-stone-50/60 dark:bg-stone-900/40 grid grid-cols-5 gap-1.5">
                  {Array.from({ length: book.chaptersCount }, (_, idx) => idx + 1).map((chNum) => {
                    const active = isCurrentBook && chNum === currentChapterNum;
                    return (
                      <button
                        key={chNum}
                        type="button"
                        onClick={() => {
                          onOpenChapter(book.id, chNum);
                          if (isMobile) setDrawerOpen(false);
                        }}
                        className={`min-h-[36px] rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                          active
                            ? 'bg-[#8C5327] dark:bg-[#D4A359] text-white dark:text-stone-950'
                            : 'bg-white dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 border border-stone-200/60 dark:border-stone-700/60'
                        }`}
                      >
                        {chNum}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start">
      {/* Desktop Complete 66-Book & Chapter Sidebar */}
      <aside
        className={`hidden lg:block rounded-2xl border p-4 sticky top-20 max-h-[calc(100vh-7rem)] overflow-y-auto ${readerPaperClass}`}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Old & New Testaments</h2>
          <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
            1,189 chapters
          </span>
        </div>
        {renderBookNavigator(false)}
      </aside>

      {/* Main Reader Column */}
      <div className="space-y-4 min-w-0">
        {/* Reader Toolbar with Version Selector + Chapter Picker + Appearance */}
        <div
          className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${readerPaperClass}`}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden min-h-[44px] px-3.5 rounded-xl bg-stone-100 dark:bg-stone-800 font-semibold text-sm flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-[#8C5327] dark:text-[#D4A359]" />
              <span>
                {currentBook.name} {currentChapterNum}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
            </button>

            <button
              type="button"
              onClick={() => setVersionModalOpen(true)}
              className="min-h-[44px] px-3.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              title={currentVersionObj.name}
            >
              <span className="text-[#8C5327] dark:text-[#D4A359]">{bibleVersion}</span>
              <span className="hidden sm:inline text-stone-500 dark:text-stone-400 font-normal">
                · {currentVersionObj.name}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
            </button>

            <div className="hidden xl:flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 pl-1">
              <span>{currentBook.testament}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{durationEstimate} audio</span>
            </div>
          </div>

          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAppearanceOpen((o) => !o)}
              className="min-h-[44px] px-3.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Appearance</span>
            </button>

            {appearanceOpen && (
              <div className="absolute right-0 top-14 z-30 w-72 rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1C1F26] text-stone-900 dark:text-stone-100 shadow-xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Reading Settings</span>
                  <button
                    type="button"
                    onClick={() => setAppearanceOpen(false)}
                    className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    Text Size ({fontSize}px)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onSetFontSize((s) => s - 2)}
                      className="min-h-[44px] rounded-xl bg-stone-100 dark:bg-stone-800 font-semibold text-sm hover:bg-stone-200 dark:hover:bg-stone-700"
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetFontSize((s) => s + 2)}
                      className="min-h-[44px] rounded-xl bg-stone-100 dark:bg-stone-800 font-semibold text-sm hover:bg-stone-200 dark:hover:bg-stone-700"
                    >
                      A+
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs text-stone-500 dark:text-stone-400">Paper Theme</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'light', label: 'Daylight', cls: 'bg-[#FAF9F6] text-stone-900' },
                        { id: 'sepia', label: 'Parchment', cls: 'bg-[#F4ECD8] text-[#2C2217]' },
                        { id: 'dark', label: 'Night', cls: 'bg-[#111317] text-stone-100' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onSetThemeMode(t.id)}
                        className={`min-h-[44px] rounded-xl border text-xs font-semibold transition-all ${t.cls} ${
                          themeMode === t.id
                            ? 'ring-2 ring-[#8C5327] dark:ring-[#D4A359] border-transparent'
                            : 'border-stone-300 dark:border-stone-700'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Persistent Chapter Audio Player */}
        <AudioDock
          bookName={currentBook.name}
          chapterNum={currentChapterNum}
          version={effectiveVersion}
          totalVerses={verses.length}
          themeMode={themeMode}
          audio={audio}
        />

        {/* Scripture Reading Canvas */}
        <article className={`rounded-2xl border px-6 py-8 sm:px-10 sm:py-10 ${readerPaperClass}`}>
          <header className="max-w-[68ch] mx-auto pb-6 mb-6 border-b border-stone-200/80 dark:border-stone-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#8C5327] dark:text-[#D4A359]">
                {currentBook.testament} · {effectiveVersion} · {verses.length} verses
              </p>
              {usedFallback && (
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Offline WEB fallback shown ({bibleVersion} requires connection)
                </p>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold mt-1 text-balance">
              {currentBook.name} {currentChapterNum}
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-2">
              Tap any verse to highlight, bookmark, write a reflection note, or start audio narration from that verse.
            </p>
          </header>

          {loadingChapter ? (
            <div className="max-w-[68ch] mx-auto space-y-4 py-4" aria-busy="true">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-2 animate-pulse">
                  <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded w-full" />
                  <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded w-5/6" />
                </div>
              ))}
            </div>
          ) : chapterError ? (
            <div className="max-w-[68ch] mx-auto py-8 text-center space-y-3">
              <p className="text-sm text-stone-500 dark:text-stone-400">{chapterError}</p>
              <button
                type="button"
                onClick={() => onSetBibleVersion('KJV')}
                className="min-h-[44px] px-4 rounded-xl bg-[#8C5327] text-white text-xs font-semibold"
              >
                Switch to Offline KJV
              </button>
            </div>
          ) : (
            <div className="max-w-[68ch] mx-auto space-y-1.5">
              {verses.map((verse, idx) => {
                const verseKey = `${currentBook.id}-${currentChapterNum}-${verse.number}`;
                const inkId = highlights[verseKey];
                const inkObj = HIGHLIGHT_INKS.find((i) => i.id === inkId);
                const isNarrating = audio.isPlaying && audio.activeVerseIndex === idx;
                const isSelected = selectedVerse?.verse.number === verse.number;
                const hasBookmark = bookmarks.some((b) => b.key === verseKey);
                const verseNote = notes[verseKey];

                return (
                  <div
                    key={verse.number}
                    ref={(el) => {
                      verseRefs.current[idx] = el;
                    }}
                    onClick={() => setSelectedVerse({ verse, idx })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedVerse({ verse, idx });
                      }
                    }}
                    className={`group rounded-xl px-3.5 py-2 cursor-pointer transition-colors ${
                      isNarrating
                        ? 'bg-[#8C5327]/12 dark:bg-[#D4A359]/18 ring-1 ring-[#8C5327]/40 dark:ring-[#D4A359]/40'
                        : inkObj
                          ? `${inkObj.lightClass} ${inkObj.darkClass}`
                          : isSelected
                            ? 'bg-stone-100 dark:bg-stone-800/70'
                            : 'hover:bg-stone-100/70 dark:hover:bg-stone-800/40'
                    }`}
                  >
                    <p
                      className="font-display leading-[1.72]"
                      style={{ fontSize: `${fontSize}px` }}
                    >
                      <sup className="font-sans text-xs font-bold tabular-nums text-[#8C5327] dark:text-[#D4A359] mr-2 select-none">
                        {verse.number}
                      </sup>
                      {verse.text}
                    </p>

                    {(hasBookmark || verseNote) && (
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-stone-500 dark:text-stone-400">
                        {hasBookmark && (
                          <span className="inline-flex items-center gap-1 text-[#8C5327] dark:text-[#D4A359]">
                            <Bookmark className="w-3 h-3 fill-current" />
                            Saved
                          </span>
                        )}
                        {verseNote && (
                          <span className="inline-flex items-center gap-1 truncate max-w-full">
                            <MessageSquarePlus className="w-3 h-3 shrink-0" />
                            <span className="truncate">{verseNote.text}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <footer className="max-w-[68ch] mx-auto mt-10 pt-6 border-t border-stone-200/80 dark:border-stone-800 flex items-center justify-between gap-4">
            {prevChapterTarget ? (
              <button
                type="button"
                onClick={() => onOpenChapter(prevChapterTarget.bookId, prevChapterTarget.chapter)}
                className="min-h-[44px] px-4 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-sm font-medium flex items-center gap-2 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>
                  {prevChapterTarget.bookName} {prevChapterTarget.chapter}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextChapterTarget && (
              <button
                type="button"
                onClick={() => onOpenChapter(nextChapterTarget.bookId, nextChapterTarget.chapter)}
                className="min-h-[44px] px-4 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-sm font-medium flex items-center gap-2 transition-colors"
              >
                <span>
                  {nextChapterTarget.bookName} {nextChapterTarget.chapter}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </footer>
        </article>
      </div>

      {/* Bible Version Selector Modal */}
      {versionModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setVersionModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[82vh] bg-white dark:bg-[#17191E] text-stone-900 dark:text-stone-100 rounded-t-3xl sm:rounded-2xl border border-stone-200 dark:border-stone-800 overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold">Select Bible Version</h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Complete 66 books across every translation
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVersionModalOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-2">
              {BIBLE_VERSIONS.map((v) => {
                const active = v.id === bibleVersion;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onSetBibleVersion(v.id);
                      setVersionModalOpen(false);
                    }}
                    className={`w-full min-h-[56px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                      active
                        ? 'border-[#8C5327] dark:border-[#D4A359] bg-[#8C5327]/10 dark:bg-[#D4A359]/15'
                        : 'border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-800/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">
                        {v.id} · {v.name}
                      </p>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                        {v.description}
                      </p>
                    </div>
                    {active && <Check className="w-4 h-4 text-[#8C5327] dark:text-[#D4A359] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Book/Chapter Picker Modal */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg max-h-[85vh] bg-white dark:bg-[#17191E] text-stone-900 dark:text-stone-100 rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold">Select Book & Chapter</h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  66 Books · 1,189 Chapters
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto">{renderBookNavigator(true)}</div>
          </div>
        </div>
      )}

      {/* Verse Action Sheet */}
      {selectedVerse && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedVerse(null)}
        >
          <div
            className="w-full sm:max-w-lg bg-white dark:bg-[#17191E] text-stone-900 dark:text-stone-100 rounded-t-3xl sm:rounded-2xl border border-stone-200 dark:border-stone-800 p-5 sm:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#8C5327] dark:text-[#D4A359]">
                  {currentBook.name} {currentChapterNum}:{selectedVerse.verse.number} · {effectiveVersion}
                </p>
                <p className="font-display text-base mt-1 text-stone-600 dark:text-stone-300 line-clamp-2">
                  “{selectedVerse.verse.text}”
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVerse(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-stone-500 dark:text-stone-400">Highlight Ink</p>
              <div className="grid grid-cols-4 gap-2">
                {HIGHLIGHT_INKS.map((ink) => {
                  const active = highlights[selectedVerseKey] === ink.id;
                  return (
                    <button
                      key={ink.id}
                      type="button"
                      onClick={() => onSetHighlight(selectedVerseKey, ink.id)}
                      style={{ backgroundColor: ink.swatch }}
                      className={`min-h-[44px] rounded-xl text-xs font-semibold text-stone-900 transition-transform active:scale-95 ${
                        active ? 'ring-2 ring-stone-900 dark:ring-white' : ''
                      }`}
                    >
                      {ink.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() =>
                  onToggleBookmark({
                    key: selectedVerseKey,
                    bookId: currentBook.id,
                    bookName: currentBook.name,
                    chapter: currentChapterNum,
                    verse: selectedVerse.verse.number,
                    text: selectedVerse.verse.text,
                  })
                }
                className="min-h-[44px] px-3 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Bookmark
                  className={`w-4 h-4 ${
                    isSelectedBookmarked
                      ? 'fill-[#8C5327] text-[#8C5327] dark:fill-[#D4A359] dark:text-[#D4A359]'
                      : ''
                  }`}
                />
                <span>{isSelectedBookmarked ? 'Saved' : 'Bookmark'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audio.playFromVerse(selectedVerse.idx);
                  setSelectedVerse(null);
                }}
                className="min-h-[44px] px-3 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Volume2 className="w-4 h-4 text-[#8C5327] dark:text-[#D4A359]" />
                <span>Listen Here</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `"${selectedVerse.verse.text}" — ${currentBook.name} ${currentChapterNum}:${selectedVerse.verse.number} (${effectiveVersion})`
                  );
                  setCopiedKey(selectedVerseKey);
                  setTimeout(() => setCopiedKey(null), 1500);
                }}
                className="min-h-[44px] px-3 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                {copiedKey === selectedVerseKey ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{copiedKey === selectedVerseKey ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="verse-note-input"
                className="block text-xs font-medium text-stone-500 dark:text-stone-400"
              >
                Personal Reflection Note
              </label>
              <textarea
                id="verse-note-input"
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Write a reflection, prayer, or cross-reference..."
                className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-[#8C5327]"
              />
              <button
                type="button"
                onClick={() => {
                  onSaveNote(
                    selectedVerseKey,
                    {
                      bookId: currentBook.id,
                      bookName: currentBook.name,
                      chapter: currentChapterNum,
                      verse: selectedVerse.verse.number,
                      quote: selectedVerse.verse.text,
                    },
                    noteDraft
                  );
                  setSelectedVerse(null);
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#8C5327] hover:bg-[#74431E] dark:bg-[#D4A359] dark:hover:bg-[#C28F42] text-white dark:text-stone-950 font-semibold text-sm transition-colors"
              >
                Save Reflection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
