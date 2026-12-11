import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBible } from '../context/BibleContext';
import { BIBLE_STORIES, READING_PLANS } from '../data/bibleData';

export default function HomeScreen({ navigation, onOpenStory }) {
  const {
    theme,
    bibleVersion,
    currentBook,
    currentChapterNum,
    openChapter,
    completedPlanSteps,
    togglePlanStep,
  } = useBible();
  const featuredStory = BIBLE_STORIES[2];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.greeting, { color: theme.muted }]}>Daily Scripture · {bibleVersion}</Text>
      <Text style={[styles.heading, { color: theme.text }]}>Selah Bible</Text>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.kicker, { color: theme.accent }]}>Verse of the Day · Psalm 23:2</Text>
        <Text style={[styles.verseQuote, { color: theme.text }]}>
          “He maketh me to lie down in green pastures: he leadeth me beside the still waters.”
        </Text>
        <TouchableOpacity
          onPress={() => {
            openChapter('psalms', 23);
            navigation.navigate('Read');
          }}
          style={[styles.primaryBtn, { backgroundColor: theme.accent }]}
        >
          <Ionicons name="book-outline" size={18} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>Read & Listen to Psalm 23</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={() => navigation.navigate('Read')}
        style={[styles.rowCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
      >
        <View style={styles.rowText}>
          <Text style={[styles.kicker, { color: theme.muted }]}>Continue Reading</Text>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            {currentBook.name} {currentChapterNum} · {bibleVersion}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.muted} />
      </TouchableOpacity>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.kicker, { color: theme.accent }]}>Featured Story Video</Text>
        <Text style={[styles.cardTitle, { color: theme.text }]}>{featuredStory.title}</Text>
        <Text style={[styles.bodyText, { color: theme.muted }]}>{featuredStory.summary}</Text>
        <TouchableOpacity
          onPress={() => onOpenStory(featuredStory)}
          style={[styles.secondaryBtn, { borderColor: theme.border }]}
        >
          <Ionicons name="play-circle-outline" size={20} color={theme.accent} />
          <Text style={[styles.secondaryBtnText, { color: theme.text }]}>
            Watch Story ({featuredStory.duration})
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Reading Plans</Text>
      {READING_PLANS.map((plan) => (
        <View
          key={plan.id}
          style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Text style={[styles.cardTitle, { color: theme.text }]}>{plan.title}</Text>
          <Text style={[styles.bodyText, { color: theme.muted }]}>{plan.description}</Text>
          <View style={styles.stepList}>
            {plan.steps.map((step) => {
              const key = `${plan.id}-${step.day}`;
              const done = completedPlanSteps.includes(key);
              return (
                <View key={key} style={[styles.stepRow, { borderTopColor: theme.border }]}>
                  <TouchableOpacity onPress={() => togglePlanStep(key)} style={styles.checkHitbox}>
                    <Ionicons
                      name={done ? 'checkmark-circle' : 'ellipse-outline'}
                      size={22}
                      color={done ? theme.accent : theme.muted}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.stepLink}
                    onPress={() => {
                      openChapter(step.bookId, step.chapter);
                      navigation.navigate('Read');
                    }}
                  >
                    <Text style={[styles.stepText, { color: theme.text }]}>
                      Day {step.day} · {step.label}
                    </Text>
                    <Ionicons name="volume-medium-outline" size={18} color={theme.muted} />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  greeting: { fontSize: 13, fontWeight: '500' },
  heading: { fontSize: 28, fontWeight: '700', marginTop: -8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 4 },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  rowCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowText: { flex: 1, gap: 4 },
  kicker: { fontSize: 12, fontWeight: '600' },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  verseQuote: { fontSize: 18, lineHeight: 28, fontStyle: 'italic' },
  bodyText: { fontSize: 14, lineHeight: 20 },
  primaryBtn: {
    height: 46,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  secondaryBtn: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '600' },
  stepList: { marginTop: 4 },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  checkHitbox: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  stepLink: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  stepText: { fontSize: 15, fontWeight: '500' },
});
