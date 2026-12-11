import { useState, useEffect, useRef, useCallback } from 'react';
import * as Speech from 'expo-speech';

export function useChapterAudio({ bookName, chapterNum, verses, onChapterFinished }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeVerseIndex, setActiveVerseIndex] = useState(0);
  const [rate, setRate] = useState(1.0);
  const [sleepMinutes, setSleepMinutes] = useState(0);
  const isPlayingRef = useRef(false);
  const rateRef = useRef(rate);
  const versesRef = useRef(verses || []);
  const sleepTimerRef = useRef(null);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    versesRef.current = verses || [];
  }, [verses]);

  const stopAll = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    Speech.stop();
  }, []);

  useEffect(() => {
    stopAll();
    setActiveVerseIndex(0);
  }, [bookName, chapterNum, stopAll]);

  useEffect(() => {
    return () => {
      Speech.stop();
      if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    if (sleepMinutes > 0 && isPlaying) {
      sleepTimerRef.current = setTimeout(() => {
        stopAll();
        setSleepMinutes(0);
      }, sleepMinutes * 60 * 1000);
    }
    return () => {
      if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    };
  }, [sleepMinutes, isPlaying, stopAll]);

  const speakVerseAt = useCallback(
    (index) => {
      const list = versesRef.current;
      if (!isPlayingRef.current || list.length === 0 || index >= list.length) {
        isPlayingRef.current = false;
        setIsPlaying(false);
        if (list.length > 0 && index >= list.length && onChapterFinished) {
          onChapterFinished();
        }
        return;
      }

      setActiveVerseIndex(index);
      const verse = list[index];
      const intro = index === 0 ? `${bookName}, chapter ${chapterNum}. ` : '';

      Speech.speak(`${intro}Verse ${verse.number}. ${verse.text}`, {
        rate: rateRef.current,
        pitch: 1.0,
        onDone: () => {
          if (isPlayingRef.current) {
            speakVerseAt(index + 1);
          }
        },
        onError: () => {
          isPlayingRef.current = false;
          setIsPlaying(false);
        },
      });
    },
    [bookName, chapterNum, onChapterFinished]
  );

  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      stopAll();
    } else if (versesRef.current.length > 0) {
      isPlayingRef.current = true;
      setIsPlaying(true);
      speakVerseAt(activeVerseIndex);
    }
  }, [activeVerseIndex, speakVerseAt, stopAll]);

  const playFromVerse = useCallback(
    (index) => {
      if (versesRef.current.length === 0) return;
      Speech.stop();
      isPlayingRef.current = true;
      setIsPlaying(true);
      speakVerseAt(index);
    },
    [speakVerseAt]
  );

  const cycleRate = useCallback(() => {
    const rates = [0.75, 1.0, 1.25, 1.5];
    const next = rates[(rates.indexOf(rate) + 1) % rates.length];
    setRate(next);
  }, [rate]);

  const cycleSleepTimer = useCallback(() => {
    const options = [0, 5, 15, 30];
    setSleepMinutes((prev) => options[(options.indexOf(prev) + 1) % options.length]);
  }, []);

  return {
    isPlaying,
    activeVerseIndex,
    rate,
    sleepMinutes,
    togglePlay,
    playFromVerse,
    stopAll,
    cycleRate,
    cycleSleepTimer,
  };
}
