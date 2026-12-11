import { Play, BookOpen, CheckCircle2, Circle, Volume2, ArrowRight } from 'lucide-react';
import {
  BIBLE_STORIES,
  BibleBookMeta,
  BibleStory,
  READING_PLANS,
  ThemeMode,
} from '../data/bibleCatalog';

interface TodayViewProps {
  currentBook: BibleBookMeta;
  currentChapterNum: number;
  themeMode: ThemeMode;
  completedSteps: string[];
  onTogglePlanStep: (stepKey: string) => void;
  onOpenChapter: (bookId: string, chapter: number, autoPlay?: boolean) => void;
  onPlayStory: (story: BibleStory) => void;
  onNavigateTab: (tab: 'today' | 'read' | 'stories' | 'library' | 'expo') => void;
}

export function TodayView({
  currentBook,
  currentChapterNum,
  themeMode,
  completedSteps,
  onTogglePlanStep,
  onOpenChapter,
  onPlayStory,
  onNavigateTab,
}: TodayViewProps) {
  const featuredStory = BIBLE_STORIES[2];
  const secondaryStory = BIBLE_STORIES[4];

  const cardSurface =
    themeMode === 'sepia'
      ? 'bg-[#FBF6EA] border-[#DFD1B4] text-[#2C2217]'
      : 'bg-white dark:bg-[#17191E] border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100';

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className={`lg:col-span-7 rounded-2xl border p-6 sm:p-8 flex flex-col justify-between gap-6 ${cardSurface}`}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span className="font-semibold text-[#8C5327] dark:text-[#D4A359]">
                Verse of the Day
              </span>
              <span aria-hidden="true">·</span>
              <span>Psalm 23:2</span>
              <span aria-hidden="true">·</span>
              <span>66 Books · 9 Translations</span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-semibold leading-tight text-balance">
              “He maketh me to lie down in green pastures: he leadeth me beside the still waters.”
            </h1>

            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 max-w-xl leading-relaxed">
              Read all 1,189 chapters across Old and New Testaments in ESV, NKJV, NLT, NASB, KJV,
              WEB, and more—with chapter audio narration and Story Cinema.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenChapter('psalms', 23, true)}
              className="min-h-[44px] px-5 rounded-xl bg-[#8C5327] hover:bg-[#74431E] dark:bg-[#D4A359] dark:hover:bg-[#C28F42] text-white dark:text-stone-950 font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen to Psalm 23</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenChapter(currentBook.id, currentChapterNum, false)}
              className="min-h-[44px] px-4 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-[#8C5327] dark:text-[#D4A359]" />
              <span>
                Continue {currentBook.name} {currentChapterNum}
              </span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 relative min-h-[280px] group bg-stone-900">
          {featuredStory.imagePath && (
            <img
              src={featuredStory.imagePath}
              alt={featuredStory.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover lg:h-full transition-transform duration-500 group-hover:scale-[1.03]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

          <div className="absolute inset-0 p-6 flex flex-col justify-between text-white">
            <div className="flex items-center justify-between text-xs text-stone-200">
              <span>Featured Story Video</span>
              <span className="tabular-nums">{featuredStory.durationLabel}</span>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-[#E6B873]">{featuredStory.reference}</p>
                <h2 className="font-display text-2xl font-semibold mt-0.5">
                  {featuredStory.title}
                </h2>
                <p className="text-sm text-stone-200 mt-1 line-clamp-2">
                  {featuredStory.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onPlayStory(featuredStory)}
                className="min-h-[44px] px-4 rounded-xl bg-white/95 hover:bg-white text-stone-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Watch Story</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold">
              Story Cinema & Audio Chapters
            </h2>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Every story includes an animated video telling and direct chapter audio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('stories')}
            className="min-h-[44px] px-3 text-sm font-semibold text-[#8C5327] dark:text-[#D4A359] flex items-center gap-1.5 hover:underline whitespace-nowrap shrink-0"
          >
            <span>All Stories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[BIBLE_STORIES[0], BIBLE_STORIES[1], secondaryStory].map((story) => (
            <div
              key={story.id}
              className={`rounded-2xl border overflow-hidden flex flex-col ${cardSurface}`}
            >
              <div className="relative aspect-video bg-stone-900 overflow-hidden">
                {story.imagePath && (
                  <img
                    src={story.imagePath}
                    alt={story.title}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover ${story.cropZoom ? 'scale-125' : ''}`}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <button
                  type="button"
                  onClick={() => onPlayStory(story)}
                  aria-label={`Play story ${story.title}`}
                  className="absolute bottom-3 right-3 min-h-[44px] px-3.5 rounded-xl bg-white/95 hover:bg-white text-stone-950 font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch · {story.durationLabel}</span>
                </button>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {story.reference} · {story.testament}
                  </p>
                  <h3 className="font-display text-lg font-semibold mt-0.5">{story.title}</h3>
                  <p className="text-sm text-stone-600 dark:text-stone-300 mt-1 line-clamp-2">
                    {story.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenChapter(story.bookId, story.chapter, true)}
                  className="min-h-[44px] w-full rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#8C5327] dark:text-[#D4A359]" />
                  <span>Listen to Chapter</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold">Guided Reading Plans</h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Track daily chapters and jump directly into audio reading.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {READING_PLANS.map((plan) => {
            const doneCount = plan.steps.filter((s) =>
              completedSteps.includes(`${plan.id}-${s.day}`)
            ).length;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${cardSurface}`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                    <span>{plan.days}-Day Plan</span>
                    <span className="tabular-nums font-semibold text-[#8C5327] dark:text-[#D4A359]">
                      {doneCount}/{plan.days} completed
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold mt-1">{plan.title}</h3>
                  <p className="text-sm text-stone-600 dark:text-stone-300 mt-1">
                    {plan.subtitle}
                  </p>
                </div>

                <div className="divide-y divide-stone-200/70 dark:divide-stone-800">
                  {plan.steps.map((step) => {
                    const key = `${plan.id}-${step.day}`;
                    const checked = completedSteps.includes(key);
                    return (
                      <div key={key} className="py-2 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onTogglePlanStep(key)}
                          aria-label={`Mark day ${step.day} complete`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 shrink-0"
                        >
                          {checked ? (
                            <CheckCircle2 className="w-5 h-5 text-[#8C5327] dark:text-[#D4A359]" />
                          ) : (
                            <Circle className="w-5 h-5 text-stone-400" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenChapter(step.bookId, step.chapter, false)}
                          className="flex-1 min-h-[44px] text-left flex items-center justify-between gap-2 rounded-xl px-2 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-xs text-stone-500 dark:text-stone-400">
                              Day {step.day} · {step.reference}
                            </p>
                            <p className="text-sm font-medium truncate">{step.title}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
