import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useBible } from '../context/BibleContext';

export default function SavedScreen() {
  const { theme, bookmarks, notes } = useBible();
  const [tab, setTab] = useState('bookmarks');
  const noteEntries = Object.entries(notes);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, { color: theme.text }]}>Study Library</Text>
      <View style={styles.tabs}>
        <TouchableOpacity
          onPress={() => setTab('bookmarks')}
          style={[
            styles.tabBtn,
            { backgroundColor: tab === 'bookmarks' ? theme.accent : theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.tabText, { color: tab === 'bookmarks' ? '#FFFFFF' : theme.text }]}>
            Bookmarks ({bookmarks.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setTab('notes')}
          style={[
            styles.tabBtn,
            { backgroundColor: tab === 'notes' ? theme.accent : theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.tabText, { color: tab === 'notes' ? '#FFFFFF' : theme.text }]}>
            Notes ({noteEntries.length})
          </Text>
        </TouchableOpacity>
      </View>

      {tab === 'bookmarks' ? (
        bookmarks.length === 0 ? (
          <Text style={[styles.empty, { color: theme.muted }]}>
            Tap any verse while reading to bookmark it here.
          </Text>
        ) : (
          bookmarks.map((b) => (
            <View
              key={b.key}
              style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <Text style={[styles.ref, { color: theme.accent }]}>
                {b.bookName} {b.chapter}:{b.verse}
              </Text>
              <Text style={[styles.body, { color: theme.text }]}>{b.text}</Text>
            </View>
          ))
        )
      ) : noteEntries.length === 0 ? (
        <Text style={[styles.empty, { color: theme.muted }]}>
          Your personal scripture reflections will appear here.
        </Text>
      ) : (
        noteEntries.map(([key, item]) => (
          <View
            key={key}
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <Text style={[styles.ref, { color: theme.accent }]}>
              {item.bookName} {item.chapter}:{item.verse}
            </Text>
            <Text style={[styles.body, { color: theme.text }]}>{item.text}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, gap: 14, paddingBottom: 40 },
  heading: { fontSize: 26, fontWeight: '700' },
  tabs: { flexDirection: 'row', gap: 10 },
  tabBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: { fontSize: 14, fontWeight: '600' },
  empty: { fontSize: 14, textAlign: 'center', marginTop: 30 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 6 },
  ref: { fontSize: 13, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22 },
});
