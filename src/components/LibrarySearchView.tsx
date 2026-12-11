import { useState, useEffect, useMemo } from 'react';
import { Search, X, Bookmark, MessageSquare, Highlighter, ArrowRight } from 'lucide-react';
import { BIBLE_BOOKS, BibleVerse, BibleVersionId, HIGHLIGHT_INKS, ThemeMode } from '../data/bibleCatalog';
import { BookmarkEntry, NoteEntry } from '../hooks/useBibleStore';
import { loadLocalBibleBundle } from '../hooks/useBibleChapter';

interface LibrarySearchViewProps {
  themeMode: ThemeMode;
  bibleVersion: BibleVersionId;
  highlights: Record<string, string>;
  bookmarks: BookmarkEntry[];
  notes: Record<string, NoteEntry>;
  onOpenChapter: (bookId: string, chapter: number) => void;
  onRemoveBookmark: (entry: BookmarkEntry) => void;
  onClearHighlight: (verseKey: string) => void;
}

export function LibrarySearchView({
  themeMode,
  bibleVersion,
  highlights,
  bookmarks,
  notes,
  onOpenChapter,
  onRemoveBookmark,
  onClearHighlight,
}: LibrarySearchViewProps) {
  const [query, setQuery] = useState('');
  const [subTab, setSubTab] = useState<'search' | 'bookmarks' | 'notes' | 'highlights'>('search');
  const [bundle, setBundle] = useState<Record<string, Record<string, BibleVerse[]>> | null>(null);
  const [loadingIndex, setLoadingIndex] = useState(false);

  const searchTranslation = bibleVersion === 'KJV' ? 'KJV' : 'WEB';

  useEffect(() => {
    let active = true;
    setLoadingIndex(true);
    loadLocalBibleBundle(searchTranslation)
      .then((data) => {
        if (active) setBundle(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingIndex(false);
      });
    return () => {
      active = false;
    };
  }, [searchTranslation]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !bundle) return [];
    const matches: {
      key: string;
      bookId: string;
      bookName: string;
      chapter: number;
      verse: number;
      text: string;
    }[] = [];

    for (const book of BIBLE_BOOKS) {
      const bookChapters = bundle[String(book.number)];
      if (!bookChapters) continue;
      for (let chNum = 1; chNum <= book.chaptersCount; chNum++) {
        const verses = bookChapters[String(chNum)];
        if (!verses) continue;
        for (const v of verses) {
          const ref = `${book.name} ${chNum}:${v.number}`.toLowerCase();
          if (v.text.toLowerCase().includes(q) || ref.includes(q)) {
            matches.push({
              key: `${book.id}-${chNum}-${v.number}`,
              bookId: book.id,
              bookName: book.name,
              chapter: chNum,
              verse: v.number,
              text: v.text,
            });
            if (matches.length >= 60) return matches;
          }
        }
      }
    }
    return matches;
  }, [query, bundle]);

  const highlightEntries = useMemo(() => {
    return Object.entries(highlights)
      .map(([key, inkId]) => {
        const [bookId, chStr, vStr] = key.split('-');
        const chapter = Number(chStr);
        const verseNum = Number(vStr);
        const book = BIBLE_BOOKS.find((b) => b.id === bookId);
        const ink = HIGHLIGHT_INKS.find((i) => i.id === inkId);
        if (!book) return null;
        const verseObj = bundle?.[String(book.number)]?.[String(chapter)]?.find(
          (v) => v.number === verseNum
        );
        return {
          key,
          bookId,
          bookName: book.name,
          chapter,
          verseNum,
          text: verseObj?.text || `${book.name} ${chapter}:${verseNum}`,
          ink,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [highlights, bundle]);

  const noteEntries = Object.values(notes);

  const cardSurface =
    themeMode === 'sepia'
      ? 'bg-[#FBF6EA] border-[#DFD1B4] text-[#2C2217]'
      : 'bg-white dark:bg-[#17191E] border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold">
            Scripture Search & Study Library
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            Search all 66 books (31,100+ verses) or revisit your bookmarks, highlights, and notes.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800 self-start">
          {(
            [
              { id: 'search', label: 'Search' },
              { id: 'bookmarks', label: `Bookmarks (${bookmarks.length})` },
              { id: 'highlights', label: `Highlights (${highlightEntries.length})` },
              { id: 'notes', label: `Notes (${noteEntries.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                subTab === t.id
                  ? 'bg-white dark:bg-[#17191E] text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'search' && (
        <div className="space-y-5">
          <div className={`rounded-2xl border px-4 flex items-center gap-3 ${cardSurface}`}>
            <Search className="w-5 h-5 text-stone-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search all 66 books (${searchTranslation})...`}
              className="w-full h-13 bg-transparent text-sm sm:text-base focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-400 hover:text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {loadingIndex ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Loading full 66-book concordance...
            </p>
          ) : !query.trim() ? (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-stone-500 dark:text-stone-400">Try searching:</span>
              {['shepherd', 'covenant', 'grace', 'Revelation 21', 'Psalm 119', 'mustard seed'].map(
                (sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setQuery(sample)}
                    className="min-h-[38px] px-3 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-medium"
                  >
                    {sample}
                  </button>
                )
              )}
            </div>
          ) : searchResults.length === 0 ? (
            <div className={`rounded-2xl border p-8 text-center ${cardSurface}`}>
              <p className="text-sm text-stone-500 dark:text-stone-400">
                No verses matched “{query}”. Try another keyword or book reference.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {searchResults.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onOpenChapter(item.bookId, item.chapter)}
                  className={`text-left rounded-2xl border p-5 hover:border-[#8C5327] dark:hover:border-[#D4A359] transition-colors flex flex-col justify-between gap-3 ${cardSurface}`}
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#8C5327] dark:text-[#D4A359]">
                      {item.bookName} {item.chapter}:{item.verse}
                    </p>
                    <p className="font-display text-base leading-relaxed">{item.text}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 dark:text-stone-400">
                    Open chapter <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'bookmarks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookmarks.length === 0 ? (
            <div className={`md:col-span-2 rounded-2xl border p-10 text-center ${cardSurface}`}>
              <Bookmark className="w-6 h-6 mx-auto text-stone-400 mb-2" />
              <p className="text-sm text-stone-500 dark:text-stone-400">
                No bookmarks saved yet. Tap any verse in the reader to bookmark it.
              </p>
            </div>
          ) : (
            bookmarks.map((b) => (
              <div
                key={b.key}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${cardSurface}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#8C5327] dark:text-[#D4A359]">
                      {b.bookName} {b.chapter}:{b.verse}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(b)}
                      className="text-xs text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 min-h-[36px] px-2"
                    >
                      Remove
                    </button>
                  </div>
                  <p className="font-display text-base mt-1.5 leading-relaxed">{b.text}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChapter(b.bookId, b.chapter)}
                  className="min-h-[40px] self-start text-xs font-semibold text-[#8C5327] dark:text-[#D4A359] flex items-center gap-1 hover:underline"
                >
                  Open in Reader <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'highlights' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {highlightEntries.length === 0 ? (
            <div className={`md:col-span-2 rounded-2xl border p-10 text-center ${cardSurface}`}>
              <Highlighter className="w-6 h-6 mx-auto text-stone-400 mb-2" />
              <p className="text-sm text-stone-500 dark:text-stone-400">
                No highlighted verses yet. Tap a verse while reading to apply Amber, Olive, Sky, or Rose ink.
              </p>
            </div>
          ) : (
            highlightEntries.map((h) => (
              <div
                key={h.key}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${cardSurface}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className="w-3 h-3 rounded-sm inline-block border border-stone-300"
                        style={{ backgroundColor: h.ink?.swatch }}
                      />
                      <span className="font-semibold">
                        {h.bookName} {h.chapter}:{h.verseNum}
                      </span>
                      <span className="text-stone-400">· {h.ink?.label} Ink</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onClearHighlight(h.key)}
                      className="text-xs text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 min-h-[36px] px-2"
                    >
                      Clear
                    </button>
                  </div>
                  <p className="font-display text-base mt-2 leading-relaxed">{h.text}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChapter(h.bookId, h.chapter)}
                  className="min-h-[40px] self-start text-xs font-semibold text-[#8C5327] dark:text-[#D4A359] flex items-center gap-1 hover:underline"
                >
                  Open in Reader <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'notes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {noteEntries.length === 0 ? (
            <div className={`md:col-span-2 rounded-2xl border p-10 text-center ${cardSurface}`}>
              <MessageSquare className="w-6 h-6 mx-auto text-stone-400 mb-2" />
              <p className="text-sm text-stone-500 dark:text-stone-400">
                No personal reflection notes yet.
              </p>
            </div>
          ) : (
            noteEntries.map((n) => (
              <div
                key={n.key}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${cardSurface}`}
              >
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#8C5327] dark:text-[#D4A359]">
                    {n.bookName} {n.chapter}:{n.verse}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400 italic line-clamp-2">
                    “{n.quote}”
                  </p>
                  <p className="text-sm leading-relaxed pt-1">{n.text}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChapter(n.bookId, n.chapter)}
                  className="min-h-[40px] self-start text-xs font-semibold text-[#8C5327] dark:text-[#D4A359] flex items-center gap-1 hover:underline"
                >
                  Open in Reader <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
