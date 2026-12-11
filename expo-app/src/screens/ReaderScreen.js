import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBible } from '../context/BibleContext';
import { BIBLE_BOOKS, BIBLE_VERSIONS, HIGHLIGHT_COLORS, THEMES } from '../data/bibleData';
import { useBibleChapter } from '../hooks/useBibleChapter';
import { useChapterAudio } from '../hooks/useChapterAudio';
import AudioPlayerBar from '../components/AudioPlayerBar';
import VerseActionSheet from '../components/VerseActionSheet';

export default function ReaderScreen() {
  const {
    theme,
    themeId,
    setThemeId,
    fontSize,
    setFontSize,
    bibleVersion,
    setBibleVersion,
    currentBook,
    currentChapterNum,
    openChapter,
    highlights,
    notes,
  } = useBible();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [versionOpen, setVersionOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [testament, setTestament] = useState('All');
  const [bookSearch, setBookSearch] = useState('');
  const [expandedBookId, setExpandedBookId] = useState(currentBook.id);
  const [selectedVerse, setSelectedVerse] = useState(null);

  const { verses, loading, error } = useBibleChapter({
    bookNumber: currentBook.number,
    chapterNum: currentChapterNum,
    version: bibleVersion,
  });

  const audio = useChapterAudio({
    bookName: currentBook.name,
    chapterNum: currentChapterNum,
    verses,
  });

  const filteredBooks = useMemo(() => {
    const q = bookSearch.trim().toLowerCase();
    return BIBLE_BOOKS.filter((b) => {
      if (testament !== 'All' && b.testament !== testament) return false;
      if (q && !b.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [testament, bookSearch]);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.topBar, { borderBottomColor: theme.border, backgroundColor: theme.surface }]}>
        <View style={styles.leftActions}>
          <TouchableOpacity
            onPress={() => setPickerOpen(true)}
            style={[styles.chapterPickerBtn, { backgroundColor: theme.surfaceAlt }]}
          >
            <Text style={[styles.chapterPickerText, { color: theme.text }]}>
              {currentBook.name} {currentChapterNum}
            </Text>
            <Ionicons name="chevron-down" size={16} color={theme.muted} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setVersionOpen(true)}
            style={[styles.versionBtn, { borderColor: theme.border, backgroundColor: theme.surfaceAlt }]}
          >
            <Text style={[styles.versionText, { color: theme.accent }]}>{bibleVersion}</Text>
            <Ionicons name="chevron-down" size={14} color={theme.muted} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => setSettingsOpen(true)} style={styles.iconBtn}>
          <Ionicons name="text-outline" size={22} color={theme.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.chapterTitle, { color: theme.text }]}>
          {currentBook.name} {currentChapterNum}
        </Text>
        <Text style={[styles.chapterMeta, { color: theme.muted }]}>
          {currentBook.testament} · {bibleVersion} · {verses.length} verses
        </Text>

        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={theme.accent} />
          </View>
        ) : error ? (
          <Text style={[styles.errorText, { color: theme.muted }]}>{error}</Text>
        ) : (
          verses.map((verse, idx) => {
            const verseKey = `${currentBook.name}-${currentChapterNum}-${verse.number}`;
            const highlightId = highlights[verseKey];
            const highlightObj = HIGHLIGHT_COLORS.find((c) => c.id === highlightId);
            const isNarrating = audio.isPlaying && audio.activeVerseIndex === idx;
            const bgColor = isNarrating
              ? theme.accentSoft
              : highlightObj
                ? themeId === 'dark'
                  ? highlightObj.bgDark
                  : highlightObj.bgLight
                : 'transparent';

            return (
              <TouchableOpacity
                key={verse.number}
                activeOpacity={0.75}
                onPress={() => setSelectedVerse({ verse, idx })}
                style={[styles.verseRow, { backgroundColor: bgColor }]}
              >
                <Text style={[styles.verseText, { color: theme.text, fontSize, lineHeight: fontSize * 1.6 }]}>
                  <Text style={[styles.verseNum, { color: theme.accent }]}>{verse.number} </Text>
                  {verse.text}
                </Text>
                {notes[verseKey] ? (
                  <View style={styles.noteIndicator}>
                    <Ionicons name="document-text-outline" size={14} color={theme.accent} />
                    <Text style={[styles.notePreview, { color: theme.muted }]} numberOfLines={1}>
                      {notes[verseKey].text}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <AudioPlayerBar
        audio={audio}
        bookName={currentBook.name}
        chapterNum={currentChapterNum}
        version={bibleVersion}
        totalVerses={verses.length}
      />

      <Modal visible={versionOpen} transparent animationType="slide" onRequestClose={() => setVersionOpen(false)}>
        <View style={styles.settingsOverlay}>
          <View style={[styles.versionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.topRow}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Select Bible Version</Text>
              <TouchableOpacity onPress={() => setVersionOpen(false)} style={styles.iconBtn}>
                <Ionicons name="close" size={22} color={theme.muted} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 380 }}>
              {BIBLE_VERSIONS.map((v) => {
                const active = v.id === bibleVersion;
                return (
                  <TouchableOpacity
                    key={v.id}
                    onPress={() => {
                      setBibleVersion(v.id);
                      setVersionOpen(false);
                    }}
                    style={[
                      styles.versionRow,
                      {
                        borderColor: active ? theme.accent : theme.border,
                        backgroundColor: active ? theme.accentSoft : 'transparent',
                      },
                    ]}
                  >
                    <Text style={[styles.versionTitle, { color: theme.text }]}>
                      {v.id} · {v.name}
                    </Text>
                    {active ? <Ionicons name="checkmark" size={18} color={theme.accent} /> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={pickerOpen} animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <View style={[styles.modalRoot, { backgroundColor: theme.bg }]}>
          <View style={[styles.topBar, { borderBottomColor: theme.border, backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>66 Books · 1,189 Chapters</Text>
            <TouchableOpacity onPress={() => setPickerOpen(false)} style={styles.iconBtn}>
              <Ionicons name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.filterPad}>
            <View style={styles.testamentTabs}>
              {['All', 'Old Testament', 'New Testament'].map((tab) => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setTestament(tab)}
                  style={[
                    styles.tabChip,
                    {
                      backgroundColor: testament === tab ? theme.accent : theme.surface,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: testament === tab ? '#FFFFFF' : theme.text, fontSize: 12, fontWeight: '600' }}>
                    {tab === 'All' ? 'All (66)' : tab === 'Old Testament' ? 'OT (39)' : 'NT (27)'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              value={bookSearch}
              onChangeText={setBookSearch}
              placeholder="Filter book name..."
              placeholderTextColor={theme.muted}
              style={[
                styles.bookSearchInput,
                { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
              ]}
            />
          </View>

          <ScrollView contentContainerStyle={styles.pickerList}>
            {filteredBooks.map((book) => {
              const expanded = expandedBookId === book.id;
              return (
                <View key={book.id} style={[styles.bookBlock, { borderBottomColor: theme.border }]}>
                  <TouchableOpacity
                    onPress={() => setExpandedBookId(expanded ? '' : book.id)}
                    style={styles.bookHeader}
                  >
                    <Text style={[styles.bookTitle, { color: theme.text }]}>{book.name}</Text>
                    <Text style={{ color: theme.muted, fontSize: 12 }}>{book.chaptersCount} chapters</Text>
                  </TouchableOpacity>
                  {expanded ? (
                    <View style={styles.chapterGrid}>
                      {Array.from({ length: book.chaptersCount }, (_, idx) => idx + 1).map((chNum) => {
                        const active = book.id === currentBook.id && chNum === currentChapterNum;
                        return (
                          <TouchableOpacity
                            key={chNum}
                            onPress={() => {
                              openChapter(book.id, chNum);
                              setPickerOpen(false);
                            }}
                            style={[
                              styles.chapterChip,
                              {
                                backgroundColor: active ? theme.accent : theme.surface,
                                borderColor: active ? theme.accent : theme.border,
                              },
                            ]}
                          >
                            <Text style={[styles.chapterChipText, { color: active ? '#FFFFFF' : theme.text }]}>
                              {chNum}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={settingsOpen} transparent animationType="fade" onRequestClose={() => setSettingsOpen(false)}>
        <View style={styles.settingsOverlay}>
          <View style={[styles.settingsCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.topRow}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Reading Appearance</Text>
              <TouchableOpacity onPress={() => setSettingsOpen(false)} style={styles.iconBtn}>
                <Ionicons name="close" size={22} color={theme.muted} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.settingLabel, { color: theme.muted }]}>Text Size ({fontSize}px)</Text>
            <View style={styles.sizeRow}>
              <TouchableOpacity
                onPress={() => setFontSize((s) => Math.max(14, s - 2))}
                style={[styles.sizeBtn, { backgroundColor: theme.surfaceAlt }]}
              >
                <Text style={[styles.sizeBtnText, { color: theme.text }]}>A-</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setFontSize((s) => Math.min(26, s + 2))}
                style={[styles.sizeBtn, { backgroundColor: theme.surfaceAlt }]}
              >
                <Text style={[styles.sizeBtnText, { color: theme.text }]}>A+</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.settingLabel, { color: theme.muted }]}>Paper Theme</Text>
            <View style={styles.sizeRow}>
              {Object.values(THEMES).map((t) => (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => setThemeId(t.id)}
                  style={[
                    styles.themeBtn,
                    {
                      backgroundColor: t.bg,
                      borderColor: themeId === t.id ? theme.accent : t.border,
                    },
                  ]}
                >
                  <Text style={{ color: t.text, fontWeight: '600', fontSize: 13 }}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      <VerseActionSheet
        verse={selectedVerse?.verse}
        bookName={currentBook.name}
        chapterNum={currentChapterNum}
        visible={Boolean(selectedVerse)}
        onClose={() => setSelectedVerse(null)}
        onListenFromHere={() => {
          if (selectedVerse) audio.playFromVerse(selectedVerse.idx);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  leftActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chapterPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 12,
  },
  chapterPickerText: { fontSize: 15, fontWeight: '600' },
  versionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
  },
  versionText: { fontSize: 13, fontWeight: '700' },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { padding: 20, paddingBottom: 32 },
  chapterTitle: { fontSize: 24, fontWeight: '700' },
  chapterMeta: { fontSize: 13, marginTop: 4, marginBottom: 18 },
  centerState: { paddingVertical: 60, alignItems: 'center' },
  errorText: { fontSize: 14, textAlign: 'center', paddingVertical: 40 },
  verseRow: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, marginBottom: 4 },
  verseText: { fontWeight: '400' },
  verseNum: { fontSize: 13, fontWeight: '700' },
  noteIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  notePreview: { fontSize: 12, flex: 1 },
  modalRoot: { flex: 1, paddingTop: 48 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  filterPad: { paddingHorizontal: 20, paddingTop: 14, gap: 10 },
  testamentTabs: { flexDirection: 'row', gap: 8 },
  tabChip: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookSearchInput: {
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  pickerList: { padding: 20, gap: 10 },
  bookBlock: { paddingBottom: 12, borderBottomWidth: 1, gap: 10 },
  bookHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  bookTitle: { fontSize: 16, fontWeight: '700' },
  chapterGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chapterChip: {
    width: 46,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterChipText: { fontSize: 14, fontWeight: '600' },
  settingsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  settingsCard: { borderRadius: 20, borderWidth: 1, padding: 20, gap: 14 },
  versionCard: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 10 },
  versionRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  versionTitle: { fontSize: 14, fontWeight: '600' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { fontSize: 13, fontWeight: '600' },
  sizeRow: { flexDirection: 'row', gap: 10 },
  sizeBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeBtnText: { fontSize: 16, fontWeight: '700' },
  themeBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
