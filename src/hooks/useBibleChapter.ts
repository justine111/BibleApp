import { useState, useEffect } from 'react';
import { BibleBookMeta, BibleVerse, BibleVersionId } from '../data/bibleCatalog';

type BibleBundleMap = Record<string, Record<string, BibleVerse[]>>;

const bundlePromises: Partial<Record<'KJV' | 'WEB', Promise<BibleBundleMap>>> = {};
const chapterMemoryCache = new Map<string, BibleVerse[]>();

export function cleanVerseText(raw: string): string {
  return String(raw || '')
    .replace(/<S>\d+<\/S>/g, '')
    .replace(/<sup>.*?<\/sup>/gi, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function loadLocalBibleBundle(version: 'KJV' | 'WEB'): Promise<BibleBundleMap> {
  if (!bundlePromises[version]) {
    const fileName = version === 'KJV' ? '/bible/kjv.json' : '/bible/web.json';
    bundlePromises[version] = fetch(fileName).then((res) => {
      if (!res.ok) throw new Error(`Failed to load ${version} archive`);
      return res.json();
    });
  }
  return bundlePromises[version]!;
}

export async function fetchChapterVerses(
  version: BibleVersionId,
  bookNumber: number,
  chapterNum: number
): Promise<{ verses: BibleVerse[]; sourceVersion: BibleVersionId; usedFallback: boolean }> {
  const cacheKey = `${version}:${bookNumber}:${chapterNum}`;
  const cached = chapterMemoryCache.get(cacheKey);
  if (cached) {
    return { verses: cached, sourceVersion: version, usedFallback: false };
  }

  if (version === 'KJV' || version === 'WEB') {
    const bundle = await loadLocalBibleBundle(version);
    const verses = bundle[String(bookNumber)]?.[String(chapterNum)] || [];
    chapterMemoryCache.set(cacheKey, verses);
    return { verses, sourceVersion: version, usedFallback: false };
  }

  try {
    const res = await fetch(
      `https://bolls.life/get-text/${version}/${bookNumber}/${chapterNum}/`
    );
    if (!res.ok) throw new Error('Translation fetch failed');
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Empty chapter response');
    }

    const verses: BibleVerse[] = data
      .map((row: { verse: number; text: string }) => ({
        number: Number(row.verse),
        text: cleanVerseText(row.text),
      }))
      .filter((v) => v.number > 0 && v.text.length > 0)
      .sort((a, b) => a.number - b.number);

    // Guard against copyright notices returned in verse 1
    if (verses.length === 0 || /prohibited me from using/i.test(verses[0].text)) {
      throw new Error('Translation unavailable');
    }

    chapterMemoryCache.set(cacheKey, verses);
    return { verses, sourceVersion: version, usedFallback: false };
  } catch {
    const fallbackBundle = await loadLocalBibleBundle('WEB');
    const verses = fallbackBundle[String(bookNumber)]?.[String(chapterNum)] || [];
    return { verses, sourceVersion: 'WEB', usedFallback: true };
  }
}

export function useBibleChapter(book: BibleBookMeta, chapterNum: number, version: BibleVersionId) {
  const [verses, setVerses] = useState<BibleVerse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [effectiveVersion, setEffectiveVersion] = useState<BibleVersionId>(version);
  const [usedFallback, setUsedFallback] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchChapterVerses(version, book.number, chapterNum)
      .then((result) => {
        if (!active) return;
        setVerses(result.verses);
        setEffectiveVersion(result.sourceVersion);
        setUsedFallback(result.usedFallback);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load this chapter right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [book.number, chapterNum, version]);

  const wordCount = verses.reduce((sum, v) => sum + v.text.split(/\s+/).length, 0);
  const estSeconds = Math.max(25, Math.round(wordCount / 2.6));
  const mins = Math.floor(estSeconds / 60);
  const secs = estSeconds % 60;
  const durationEstimate = `${mins}m ${secs.toString().padStart(2, '0')}s`;

  return {
    verses,
    loading,
    error,
    effectiveVersion,
    usedFallback,
    durationEstimate,
  };
}
