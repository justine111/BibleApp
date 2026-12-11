import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const cleanText = (str) =>
  String(str || '')
    .replace(/<S>\d+<\/S>/g, '')
    .replace(/<sup>.*?<\/sup>/gi, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function useBibleChapter({ bookNumber, chapterNum, version }) {
  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const cacheKey = `@chapter_${version}_${bookNumber}_${chapterNum}`;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const cached = await AsyncStorage.getItem(cacheKey);
        if (cached && active) {
          setVerses(JSON.parse(cached));
          setLoading(false);
          return;
        }

        const res = await fetch(
          `https://bolls.life/get-text/${version}/${bookNumber}/${chapterNum}/`
        );
        const rows = await res.json();
        const cleaned = (Array.isArray(rows) ? rows : [])
          .map((r) => ({ number: Number(r.verse), text: cleanText(r.text) }))
          .filter((v) => v.number > 0 && v.text.length > 0)
          .sort((a, b) => a.number - b.number);

        if (cleaned.length === 0) throw new Error('No verses found');

        await AsyncStorage.setItem(cacheKey, JSON.stringify(cleaned)).catch(() => {});
        if (active) setVerses(cleaned);
      } catch (_err) {
        if (active) setError('Unable to load chapter. Check your internet connection.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [bookNumber, chapterNum, version]);

  return { verses, loading, error };
}
