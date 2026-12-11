import { Play, Pause, SkipBack, SkipForward, Moon, Volume2 } from 'lucide-react';
import { BibleVersionId, ThemeMode } from '../data/bibleCatalog';

interface AudioDockProps {
  bookName: string;
  chapterNum: number;
  version: BibleVersionId;
  totalVerses: number;
  themeMode: ThemeMode;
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

export function AudioDock({
  bookName,
  chapterNum,
  version,
  totalVerses,
  themeMode,
  audio,
}: AudioDockProps) {
  const progressPct =
    totalVerses > 0 ? Math.round(((audio.activeVerseIndex + 1) / totalVerses) * 100) : 0;

  const surfaceClass =
    themeMode === 'sepia'
      ? 'bg-[#FBF6EA]/95 border-[#DFD1B4] text-[#2C2217]'
      : 'bg-white/95 dark:bg-[#17191E]/95 border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100';

  return (
    <div className={`border rounded-2xl transition-colors ${surfaceClass}`}>
      <div className="h-1 w-full bg-stone-200/70 dark:bg-stone-800 rounded-t-2xl overflow-hidden">
        <div
          className="h-full bg-[#8C5327] dark:bg-[#D4A359] transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
            <Volume2 className="w-3.5 h-3.5 shrink-0 text-[#8C5327] dark:text-[#D4A359]" />
            <span>Audio Narration</span>
            <span aria-hidden="true">·</span>
            <span>{version}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Verse {totalVerses > 0 ? audio.activeVerseIndex + 1 : 0} of {totalVerses}
            </span>
          </div>
          <p className="font-display font-semibold text-base truncate mt-0.5">
            {bookName} {chapterNum}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {audio.voices.length > 1 && (
            <select
              aria-label="Narrator voice"
              value={audio.selectedVoiceURI}
              onChange={(e) => audio.setSelectedVoiceURI(e.target.value)}
              className="hidden sm:block max-w-[150px] h-10 px-2.5 text-xs rounded-xl border border-stone-200 dark:border-stone-700 bg-transparent focus-visible:outline-2 focus-visible:outline-[#8C5327]"
            >
              {audio.voices.slice(0, 8).map((v) => (
                <option key={v.voiceURI} value={v.voiceURI} className="text-stone-900">
                  {v.name.replace(/Microsoft |Google /g, '')}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={audio.cycleRate}
            className="min-h-[44px] px-3 rounded-xl text-xs font-semibold tabular-nums border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
            title="Adjust narration speed"
          >
            {audio.rate}x
          </button>

          <button
            type="button"
            onClick={audio.cycleSleepTimer}
            className={`min-h-[44px] px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 ${
              audio.sleepMinutes > 0
                ? 'border-[#8C5327] text-[#8C5327] dark:border-[#D4A359] dark:text-[#D4A359]'
                : 'border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
            title="Sleep timer"
          >
            <Moon className="w-3.5 h-3.5" />
            <span className="tabular-nums">
              {audio.sleepMinutes > 0 ? `${audio.sleepMinutes}m` : 'Sleep'}
            </span>
          </button>

          <button
            type="button"
            onClick={audio.prevVerse}
            aria-label="Previous verse"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={audio.togglePlay}
            disabled={totalVerses === 0}
            aria-label={audio.isPlaying ? 'Pause narration' : 'Play narration'}
            className="min-h-[44px] px-5 rounded-xl bg-[#8C5327] hover:bg-[#74431E] dark:bg-[#D4A359] dark:hover:bg-[#C28F42] disabled:opacity-50 text-white dark:text-stone-950 font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            {audio.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{audio.isPlaying ? 'Pause' : 'Listen'}</span>
          </button>

          <button
            type="button"
            onClick={audio.nextVerse}
            aria-label="Next verse"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
