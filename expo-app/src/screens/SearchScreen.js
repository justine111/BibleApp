import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBible } from '../context/BibleContext';
import { BIBLE_BOOKS } from '../data/bibleData';
import { useDebounce } from '../hooks/useDebounce';

const cleanText = (str) =>
  String(str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export default function SearchScreen({ navigation }) {
  const { theme, bibleVersion, openChapter } = useBible();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounced = useDebounce(query.trim(), 320);

  useEffect(() => {
    let active = true;
    if (!debounced) {
      setResults([]);
      return;
    }

    setLoading(true);
    fetch(
      `https://bolls.life/v2/find/${bibleVersion}?search=${encodeURIComponent(debounced)}&match_case=false&match_whole=false`
    )
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const rows = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
        const formatted = rows.slice(0, 35).map((r) => {
          const bookMeta = BIBLE_BOOKS.find((b) => b.number === Number(r.book));
          return {
            key: `${r.book}-${r.chapter}-${r.verse}`,
            bookId: bookMeta?.id || 'genesis',
            bookName: bookMeta?.name || `Book ${r.book}`,
            chapter: Number(r.chapter),
            verse: Number(r.verse),
            text: cleanText(r.text),
          };
        });
        setResults(formatted);
      })
      .catch(() => {
        if (active) setResults([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debounced, bibleVersion]);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.searchWrap, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Ionicons name="search-outline" size={20} color={theme.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={`Search all 66 books (${bibleVersion})...`}
          placeholderTextColor={theme.muted}
          style={[styles.input, { color: theme.text }]}
        />
        {query ? (
          <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
            <Ionicons name="close-circle" size={18} color={theme.muted} />
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {loading ? (
          <ActivityIndicator size="small" color={theme.accent} style={{ marginTop: 28 }} />
        ) : !debounced ? (
          <Text style={[styles.hint, { color: theme.muted }]}>
            Search any word or phrase across all 66 books of the Old and New Testaments.
          </Text>
        ) : results.length === 0 ? (
          <Text style={[styles.hint, { color: theme.muted }]}>No matching verses found.</Text>
        ) : (
          results.map((item) => (
            <TouchableOpacity
              key={item.key}
              onPress={() => {
                openChapter(item.bookId, item.chapter);
                navigation.navigate('Read');
              }}
              style={[styles.resultCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <Text style={[styles.ref, { color: theme.accent }]}>
                {item.bookName} {item.chapter}:{item.verse} ({bibleVersion})
              </Text>
              <Text style={[styles.verse, { color: theme.text }]}>{item.text}</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 14 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
  },
  input: { flex: 1, fontSize: 15 },
  clearBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  list: { gap: 10, paddingBottom: 32 },
  hint: { fontSize: 14, textAlign: 'center', marginTop: 28 },
  resultCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 6 },
  ref: { fontSize: 13, fontWeight: '700' },
  verse: { fontSize: 15, lineHeight: 22 },
});
