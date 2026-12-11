import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Share,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBible } from '../context/BibleContext';
import { HIGHLIGHT_COLORS } from '../data/bibleData';

export default function VerseActionSheet({ verse, bookName, chapterNum, visible, onClose, onListenFromHere }) {
  const { theme, themeId, highlights, setVerseHighlight, bookmarks, toggleBookmark, notes, saveNote } =
    useBible();
  const [noteDraft, setNoteDraft] = useState('');

  const verseKey = verse ? `${bookName}-${chapterNum}-${verse.number}` : '';
  const activeHighlight = highlights[verseKey];
  const isBookmarked = bookmarks.some((b) => b.key === verseKey);

  useEffect(() => {
    if (verseKey) {
      setNoteDraft(notes[verseKey]?.text || '');
    }
  }, [verseKey, notes]);

  if (!verse) return null;

  const handleShare = () => {
    Share.share({
      message: `"${verse.text}" — ${bookName} ${chapterNum}:${verse.number}`,
    }).catch(() => {});
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.handle} />
          <View style={styles.topRow}>
            <Text style={[styles.ref, { color: theme.text }]}>
              {bookName} {chapterNum}:{verse.number}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={theme.muted} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.quote, { color: theme.muted }]} numberOfLines={3}>
            {verse.text}
          </Text>

          <Text style={[styles.sectionLabel, { color: theme.muted }]}>Highlight Ink</Text>
          <View style={styles.colorRow}>
            {HIGHLIGHT_COLORS.map((c) => {
              const swatch = themeId === 'dark' ? c.bgDark : c.bgLight;
              const selected = activeHighlight === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setVerseHighlight(verseKey, c.id)}
                  style={[
                    styles.swatch,
                    { backgroundColor: swatch, borderColor: selected ? theme.accent : theme.border },
                  ]}
                >
                  <Text style={[styles.swatchLabel, { color: theme.text }]}>{c.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              onPress={() =>
                toggleBookmark({
                  key: verseKey,
                  bookName,
                  chapter: chapterNum,
                  verse: verse.number,
                  text: verse.text,
                })
              }
              style={[styles.actionBtn, { backgroundColor: theme.surfaceAlt }]}
            >
              <Ionicons
                name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={isBookmarked ? theme.accent : theme.text}
              />
              <Text style={[styles.actionText, { color: theme.text }]}>
                {isBookmarked ? 'Saved' : 'Bookmark'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onClose();
                onListenFromHere();
              }}
              style={[styles.actionBtn, { backgroundColor: theme.surfaceAlt }]}
            >
              <Ionicons name="volume-high-outline" size={18} color={theme.text} />
              <Text style={[styles.actionText, { color: theme.text }]}>Listen Here</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleShare} style={[styles.actionBtn, { backgroundColor: theme.surfaceAlt }]}>
              <Ionicons name="share-outline" size={18} color={theme.text} />
              <Text style={[styles.actionText, { color: theme.text }]}>Share</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.sectionLabel, { color: theme.muted }]}>Personal Reflection Note</Text>
          <TextInput
            value={noteDraft}
            onChangeText={setNoteDraft}
            placeholder="Write a prayer or study thought..."
            placeholderTextColor={theme.muted}
            multiline
            style={[
              styles.input,
              { backgroundColor: theme.surfaceAlt, color: theme.text, borderColor: theme.border },
            ]}
          />

          <TouchableOpacity
            onPress={() => {
              saveNote(verseKey, { bookName, chapter: chapterNum, verse: verse.number, quote: verse.text }, noteDraft);
              onClose();
            }}
            style={[styles.saveBtn, { backgroundColor: theme.accent }]}
          >
            <Text style={styles.saveBtnText}>Save Reflection</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    borderTopWidth: 1,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#A8A29E',
    alignSelf: 'center',
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ref: {
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quote: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  swatch: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  actionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    minHeight: 84,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    textAlignVertical: 'top',
    fontSize: 14,
    marginBottom: 14,
  },
  saveBtn: {
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
