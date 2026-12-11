import { useState, useEffect, useRef } from 'react';
import { Home, BookOpen, Film, Bookmark, Code2, Volume2 } from 'lucide-react';
import { BibleStory } from './data/bibleCatalog';
import { useBibleStore } from './hooks/useBibleStore';
import { useBibleChapter } from './hooks/useBibleChapter';
import { useChapterAudio } from './hooks/useChapterAudio';
import { TodayView } from './components/TodayView';
import { BibleReaderView } from './components/BibleReaderView';
import { StoriesView } from './components/StoriesView';
import { LibrarySearchView } from './components/LibrarySearchView';
import { ExpoCodeView } from './components/ExpoCodeView';
import { StoryVideoModal } from './components/StoryVideoModal';

type ActiveTab = 'today' | 'read' | 'stories' | 'library' | 'expo';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [activeStory, setActiveStory] = useState<BibleStory | null>(null);
  const pendingAutoPlayRef = useRef(false);

  const store = useBibleStore();
  const chapterState = useBibleChapter(
    store.currentBook,
    store.currentChapterNum,
    store.bibleVersion
  );

  const audio = useChapterAudio({
    bookName: store.currentBook.name,
    chapterNum: store.currentChapterNum,
    verses: chapterState.verses,
  });

  useEffect(() => {
    if (pendingAutoPlayRef.current && !chapterState.loading && chapterState.verses.length > 0) {
      pendingAutoPlayRef.current = false;
      audio.playFromVerse(0);
    }
  }, [chapterState.loading, chapterState.verses.length, audio]);

  const handleOpenChapter = (bookId: string, chapterNum: number, autoPlay = false) => {
    pendingAutoPlayRef.current = autoPlay;
    store.openChapter(bookId, chapterNum);
    setActiveTab('read');
    if (
      autoPlay &&
      bookId === store.currentBook.id &&
      chapterNum === store.currentChapterNum &&
      !chapterState.loading &&
      chapterState.verses.length > 0
    ) {
      pendingAutoPlayRef.current = false;
      audio.playFromVerse(0);
    }
  };

  const pageShellClass =
    store.themeMode === 'sepia'
      ? 'bg-[#F4ECD8] text-[#2C2217]'
      : 'bg-[#FAF9F6] dark:bg-[#111317] text-stone-900 dark:text-stone-100';

  const headerSurfaceClass =
    store.themeMode === 'sepia'
      ? 'bg-[#FBF6EA]/90 border-[#DFD1B4]'
      : 'bg-white/90 dark:bg-[#17191E]/90 border-stone-200 dark:border-stone-800';

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${pageShellClass}`}>
      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (5 single-line nav links) — Zone 3 (1 primary CTA) */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-md ${headerSurfaceClass}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          <a
            href="#today"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('today');
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            Selah Bible
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600 dark:text-stone-300"
          >
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'read', label: 'Scripture' },
                { id: 'stories', label: 'Stories' },
                { id: 'library', label: 'Library' },
                { id: 'expo', label: 'Expo JS' },
              ] as const
            ).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'border-[#8C5327] dark:border-[#D4A359] text-stone-900 dark:text-white font-semibold'
                      : 'border-transparent hover:text-stone-900 dark:hover:text-white hover:border-stone-300 dark:hover:border-stone-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('read');
                audio.togglePlay();
              }}
              className="min-h-[40px] px-4 rounded-xl bg-[#8C5327] hover:bg-[#74431E] dark:bg-[#D4A359] dark:hover:bg-[#C28F42] text-white dark:text-stone-950 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              <span>{audio.isPlaying ? 'Pause Audio' : 'Listen Now'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {activeTab === 'today' && (
          <TodayView
            currentBook={store.currentBook}
            currentChapterNum={store.currentChapterNum}
            themeMode={store.themeMode}
            completedSteps={store.completedSteps}
            onTogglePlanStep={store.togglePlanStep}
            onOpenChapter={handleOpenChapter}
            onPlayStory={setActiveStory}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'read' && (
          <BibleReaderView
            currentBook={store.currentBook}
            currentChapterNum={store.currentChapterNum}
            verses={chapterState.verses}
            loadingChapter={chapterState.loading}
            chapterError={chapterState.error}
            bibleVersion={store.bibleVersion}
            effectiveVersion={chapterState.effectiveVersion}
            usedFallback={chapterState.usedFallback}
            durationEstimate={chapterState.durationEstimate}
            themeMode={store.themeMode}
            fontSize={store.fontSize}
            highlights={store.highlights}
            bookmarks={store.bookmarks}
            notes={store.notes}
            onOpenChapter={(bookId, ch) => handleOpenChapter(bookId, ch, false)}
            onSetBibleVersion={store.setBibleVersion}
            onSetThemeMode={store.setThemeMode}
            onSetFontSize={store.setFontSize}
            onSetHighlight={store.setVerseHighlight}
            onToggleBookmark={store.toggleBookmark}
            onSaveNote={store.saveNote}
            audio={audio}
          />
        )}

        {activeTab === 'stories' && (
          <StoriesView
            themeMode={store.themeMode}
            onPlayStory={setActiveStory}
            onOpenChapter={handleOpenChapter}
          />
        )}

        {activeTab === 'library' && (
          <LibrarySearchView
            themeMode={store.themeMode}
            bibleVersion={store.bibleVersion}
            highlights={store.highlights}
            bookmarks={store.bookmarks}
            notes={store.notes}
            onOpenChapter={(bookId, ch) => handleOpenChapter(bookId, ch, false)}
            onRemoveBookmark={(entry) => store.toggleBookmark(entry)}
            onClearHighlight={(key) => store.setVerseHighlight(key, null)}
          />
        )}

        {activeTab === 'expo' && <ExpoCodeView themeMode={store.themeMode} />}
      </main>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      <nav
        aria-label="Mobile navigation"
        className={`md:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md ${headerSurfaceClass}`}
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {(
            [
              { id: 'today', label: 'Today', Icon: Home },
              { id: 'read', label: 'Read', Icon: BookOpen },
              { id: 'stories', label: 'Stories', Icon: Film },
              { id: 'library', label: 'Library', Icon: Bookmark },
              { id: 'expo', label: 'Expo JS', Icon: Code2 },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'text-[#8C5327] dark:text-[#D4A359]'
                    : 'text-stone-500 dark:text-stone-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Story Video Theater Modal */}
      <StoryVideoModal
        story={activeStory}
        onClose={() => setActiveStory(null)}
        onReadChapter={(bookId, ch) => handleOpenChapter(bookId, ch, false)}
      />
    </div>
  );
}
