import { useState, useEffect, useRef, useCallback } from 'react';
import { BibleVerse } from '../data/bibleCatalog';

interface UseChapterAudioOptions {
  bookName: string;
  chapterNum: number;
  verses: BibleVerse[];
  onChapterComplete?: () => void;
}

export function useChapterAudio({
  bookName,
  chapterNum,
  verses,
  onChapterComplete,
}: UseChapterAudioOptions) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeVerseIndex, setActiveVerseIndex] = useState(0);
  const [rate, setRate] = useState(1.0);
  const [sleepMinutes, setSleepMinutes] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');

  const isPlayingRef = useRef(false);
  const rateRef = useRef(rate);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const versesRef = useRef(verses);
  const fallbackTimerRef = useRef<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);
  const sessionTokenRef = useRef(0);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    versesRef.current = verses;
  }, [verses]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
      setVoices(list);
      if (!selectedVoiceURI && list.length > 0) {
        const preferred =
          list.find((v) => /natural|neural|samantha|daniel|google/i.test(v.name)) || list[0];
        setSelectedVoiceURI(preferred.voiceURI);
        voiceRef.current = preferred;
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [selectedVoiceURI]);

  useEffect(() => {
    voiceRef.current = voices.find((v) => v.voiceURI === selectedVoiceURI) || null;
  }, [voices, selectedVoiceURI]);

  const clearTimers = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    sessionTokenRef.current += 1;
    isPlayingRef.current = false;
    setIsPlaying(false);
    clearTimers();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [clearTimers]);

  useEffect(() => {
    stop();
    setActiveVerseIndex(0);
  }, [bookName, chapterNum, stop]);

  useEffect(() => {
    return () => {
      stop();
      if (sleepTimerRef.current !== null) {
        window.clearTimeout(sleepTimerRef.current);
      }
    };
  }, [stop]);

  useEffect(() => {
    if (sleepTimerRef.current !== null) {
      window.clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    if (sleepMinutes > 0 && isPlaying) {
      sleepTimerRef.current = window.setTimeout(() => {
        stop();
        setSleepMinutes(0);
      }, sleepMinutes * 60 * 1000);
    }
  }, [sleepMinutes, isPlaying, stop]);

  const speakVerseAt = useCallback(
    (index: number) => {
      const activeVerses = versesRef.current;
      if (!isPlayingRef.current || activeVerses.length === 0 || index >= activeVerses.length) {
        isPlayingRef.current = false;
        setIsPlaying(false);
        clearTimers();
        if (activeVerses.length > 0 && index >= activeVerses.length && onChapterComplete) {
          onChapterComplete();
        }
        return;
      }

      const token = ++sessionTokenRef.current;
      setActiveVerseIndex(index);
      clearTimers();

      const verse = activeVerses[index];
      const wordCount = verse.text.split(/\s+/).length;
      const estimatedMs = Math.max(2400, Math.round((wordCount / 2.6 / rateRef.current) * 1000));

      const hasSpeech =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined';

      if (hasSpeech) {
        try {
          window.speechSynthesis.cancel();
          const intro = index === 0 ? `${bookName}, chapter ${chapterNum}. ` : '';
          const utterance = new SpeechSynthesisUtterance(
            `${intro}Verse ${verse.number}. ${verse.text}`
          );
          utterance.rate = rateRef.current;
          if (voiceRef.current) utterance.voice = voiceRef.current;

          let settled = false;
          const advance = () => {
            if (settled || token !== sessionTokenRef.current || !isPlayingRef.current) return;
            settled = true;
            clearTimers();
            speakVerseAt(index + 1);
          };

          utterance.onend = advance;
          utterance.onerror = () => {
            if (settled || token !== sessionTokenRef.current || !isPlayingRef.current) return;
            fallbackTimerRef.current = window.setTimeout(advance, estimatedMs);
          };

          fallbackTimerRef.current = window.setTimeout(advance, estimatedMs + 4500);
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // Fallback below
        }
      }

      fallbackTimerRef.current = window.setTimeout(() => {
        if (token === sessionTokenRef.current && isPlayingRef.current) {
          speakVerseAt(index + 1);
        }
      }, estimatedMs);
    },
    [bookName, chapterNum, clearTimers, onChapterComplete]
  );

  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      stop();
    } else if (versesRef.current.length > 0) {
      isPlayingRef.current = true;
      setIsPlaying(true);
      speakVerseAt(activeVerseIndex);
    }
  }, [activeVerseIndex, speakVerseAt, stop]);

  const playFromVerse = useCallback(
    (index: number) => {
      if (versesRef.current.length === 0) return;
      const clamped = Math.max(0, Math.min(index, versesRef.current.length - 1));
      isPlayingRef.current = true;
      setIsPlaying(true);
      speakVerseAt(clamped);
    },
    [speakVerseAt]
  );

  const prevVerse = useCallback(() => {
    const nextIdx = Math.max(0, activeVerseIndex - 1);
    if (isPlayingRef.current) {
      playFromVerse(nextIdx);
    } else {
      setActiveVerseIndex(nextIdx);
    }
  }, [activeVerseIndex, playFromVerse]);

  const nextVerse = useCallback(() => {
    const maxIdx = Math.max(0, versesRef.current.length - 1);
    const nextIdx = Math.min(maxIdx, activeVerseIndex + 1);
    if (isPlayingRef.current) {
      playFromVerse(nextIdx);
    } else {
      setActiveVerseIndex(nextIdx);
    }
  }, [activeVerseIndex, playFromVerse]);

  const cycleRate = useCallback(() => {
    const rates = [0.75, 1.0, 1.25, 1.5];
    const nextRate = rates[(rates.indexOf(rate) + 1) % rates.length];
    setRate(nextRate);
    rateRef.current = nextRate;
    if (isPlayingRef.current) {
      speakVerseAt(activeVerseIndex);
    }
  }, [activeVerseIndex, rate, speakVerseAt]);

  const cycleSleepTimer = useCallback(() => {
    const options = [0, 5, 15, 30];
    setSleepMinutes((prev) => options[(options.indexOf(prev) + 1) % options.length]);
  }, []);

  return {
    isPlaying,
    activeVerseIndex,
    rate,
    sleepMinutes,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    togglePlay,
    playFromVerse,
    prevVerse,
    nextVerse,
    stop,
    cycleRate,
    cycleSleepTimer,
  };
}
