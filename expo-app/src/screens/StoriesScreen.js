import React, { useState, useMemo } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBible } from '../context/BibleContext';
import { BIBLE_STORIES } from '../data/bibleData';

export default function StoriesScreen({ onOpenStory }) {
  const { theme } = useBible();
  const [filter, setFilter] = useState('All');

  const stories = useMemo(() => {
    if (filter === 'All') return BIBLE_STORIES;
    return BIBLE_STORIES.filter((s) => s.testament === filter);
  }, [filter]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, { color: theme.text }]}>Story Cinema</Text>
      <Text style={[styles.sub, { color: theme.muted }]}>
        Every biblical story paired with video narration and direct chapter reading.
      </Text>

      <View style={styles.filterRow}>
        {['All', 'Old Testament', 'New Testament'].map((tab) => {
          const active = filter === tab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setFilter(tab)}
              style={[
                styles.filterBtn,
                { backgroundColor: active ? theme.accent : theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.filterText, { color: active ? '#FFFFFF' : theme.text }]}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {stories.map((story) => (
        <TouchableOpacity
          key={story.id}
          activeOpacity={0.85}
          onPress={() => onOpenStory(story)}
          style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <View style={styles.cardTop}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.meta, { color: theme.muted }]}>
                {story.reference} · {story.duration}
              </Text>
              <Text style={[styles.title, { color: theme.text }]}>{story.title}</Text>
            </View>
            <View style={[styles.playCircle, { backgroundColor: theme.accentSoft }]}>
              <Ionicons name="play" size={20} color={theme.accent} />
            </View>
          </View>
          <Text style={[styles.summary, { color: theme.muted }]}>{story.summary}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, gap: 14, paddingBottom: 40 },
  heading: { fontSize: 26, fontWeight: '700' },
  sub: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  filterBtn: {
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterText: { fontSize: 13, fontWeight: '600' },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    gap: 8,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  meta: { fontSize: 12, fontWeight: '500' },
  title: { fontSize: 18, fontWeight: '700', marginTop: 2 },
  playCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summary: { fontSize: 14, lineHeight: 20 },
});
