import { useState, useMemo } from 'react';
import { Play, Volume2, BookOpen } from 'lucide-react';
import { BIBLE_STORIES, BibleStory, ThemeMode } from '../data/bibleCatalog';

interface StoriesViewProps {
  themeMode: ThemeMode;
  onPlayStory: (story: BibleStory) => void;
  onOpenChapter: (bookId: string, chapter: number, autoPlay?: boolean) => void;
}

export function StoriesView({ themeMode, onPlayStory, onOpenChapter }: StoriesViewProps) {
  const [filter, setFilter] = useState<'All' | 'Old Testament' | 'New Testament'>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const stories = useMemo(() => {
    if (filter === 'All') return BIBLE_STORIES;
    return BIBLE_STORIES.filter((s) => s.testament === filter);
  }, [filter]);

  const cardSurface =
    themeMode === 'sepia'
      ? 'bg-[#FBF6EA] border-[#DFD1B4] text-[#2C2217]'
      : 'bg-white dark:bg-[#17191E] border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold">Story Cinema</h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            Animated visual stories paired with spoken narration and full scripture chapters.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800 self-start">
          {(['All', 'Old Testament', 'New Testament'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === tab
                  ? 'bg-white dark:bg-[#17191E] text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stories.map((story) => {
          const showImg = Boolean(story.imagePath) && !failedImages[story.id];

          return (
            <article
              key={story.id}
              className={`rounded-2xl border overflow-hidden flex flex-col ${cardSurface}`}
            >
              <div
                className="relative aspect-video overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${story.palette[0]}, ${story.palette[1]}, ${story.palette[2]})`,
                }}
              >
                {showImg ? (
                  <img
                    src={story.imagePath!}
                    alt={story.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [story.id]: true }))
                    }
                    className={`w-full h-full object-cover ${story.cropZoom ? 'scale-125' : ''}`}
                  />
                ) : (
                  <svg
                    viewBox="0 0 640 360"
                    className="w-full h-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id={`glow-${story.id}`} cx="50%" cy="35%" r="60%">
                        <stop offset="0%" stopColor={story.palette[2]} stopOpacity="0.55" />
                        <stop offset="100%" stopColor={story.palette[0]} stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <rect width="640" height="360" fill={`url(#glow-${story.id})`} />
                    <path
                      d="M0 245 Q160 215 320 245 T640 235 L640 360 L0 360 Z"
                      fill="rgba(255,255,255,0.08)"
                    />
                    <path
                      d="M0 285 Q180 265 360 285 T640 275 L640 360 L0 360 Z"
                      fill="rgba(255,255,255,0.12)"
                    />
                  </svg>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-white">
                  <span className="text-xs text-stone-200 tabular-nums">
                    {story.scenes.length} Acts · {story.durationLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onPlayStory(story)}
                    className="min-h-[44px] px-4 rounded-xl bg-white/95 hover:bg-white text-stone-950 font-semibold text-xs flex items-center gap-1.5 shadow transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play Video</span>
                  </button>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {story.reference} · {story.testament}
                  </p>
                  <h2 className="font-display text-xl font-semibold mt-1">{story.title}</h2>
                  <p className="text-sm text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed">
                    {story.summary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenChapter(story.bookId, story.chapter, false)}
                    className="min-h-[44px] px-3 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Read</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChapter(story.bookId, story.chapter, true)}
                    className="min-h-[44px] px-3 rounded-xl bg-[#8C5327]/12 dark:bg-[#D4A359]/15 text-[#8C5327] dark:text-[#D4A359] hover:bg-[#8C5327]/20 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Audio</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
