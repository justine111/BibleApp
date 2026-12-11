import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBible } from '../context/BibleContext';

export default function AudioPlayerBar({ audio, bookName, chapterNum, version, totalVerses }) {
  const { theme } = useBible();
  const progress = totalVerses > 0 ? ((audio.activeVerseIndex + 1) / totalVerses) * 100 : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.progressTrack, { backgroundColor: theme.surfaceAlt }]}>
        <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: theme.accent }]} />
      </View>

      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {bookName} {chapterNum} · {version}
          </Text>
          <Text style={[styles.subtitle, { color: theme.muted }]} numberOfLines={1}>
            Verse {totalVerses > 0 ? audio.activeVerseIndex + 1 : 0} of {totalVerses} · Audio Narration
          </Text>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            onPress={audio.cycleRate}
            style={[styles.chipBtn, { backgroundColor: theme.surfaceAlt }]}
            accessibilityLabel="Playback speed"
          >
            <Text style={[styles.chipText, { color: theme.text }]}>{audio.rate}x</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={audio.cycleSleepTimer}
            style={[styles.chipBtn, { backgroundColor: theme.surfaceAlt }]}
            accessibilityLabel="Sleep timer"
          >
            <Ionicons name="moon-outline" size={14} color={audio.sleepMinutes ? theme.accent : theme.muted} />
            <Text style={[styles.chipText, { color: audio.sleepMinutes ? theme.accent : theme.muted }]}>
              {audio.sleepMinutes ? `${audio.sleepMinutes}m` : 'Off'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={audio.togglePlay}
            disabled={totalVerses === 0}
            style={[styles.playBtn, { backgroundColor: theme.accent, opacity: totalVerses ? 1 : 0.5 }]}
            accessibilityLabel={audio.isPlaying ? 'Pause narration' : 'Play narration'}
          >
            <Ionicons name={audio.isPlaying ? 'pause' : 'play'} size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 0,
  },
  progressTrack: {
    height: 3,
    width: '100%',
    marginBottom: 10,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 36,
    borderRadius: 10,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
