import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, SafeAreaView } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { useBible } from '../context/BibleContext';

export default function StoryVideoPlayer({ story, visible, onClose, onReadChapter }) {
  const { theme } = useBible();
  const [captionIndex, setCaptionIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const player = useVideoPlayer(story?.videoUrl || null, (videoPlayer) => {
    videoPlayer.loop = true;
    if (visible && story?.videoUrl) {
      videoPlayer.play();
    }
  });

  useEffect(() => {
    if (!visible) {
      player.pause();
      return;
    }
    setCaptionIndex(0);
    setIsPlaying(true);
    player.play();
  }, [visible, story?.id, player]);

  useEffect(() => {
    if (!visible || !isPlaying || !story?.captions?.length) return;
    const timer = setInterval(() => {
      setCaptionIndex((prev) => (prev + 1) % story.captions.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [visible, isPlaying, story]);

  if (!story) return null;

  const togglePlayback = () => {
    if (isPlaying) {
      player.pause();
      setIsPlaying(false);
    } else {
      player.play();
      setIsPlaying(true);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.root}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} accessibilityLabel="Close video">
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {story.title}
            </Text>
            <Text style={styles.headerSub}>{story.reference}</Text>
          </View>
          <View style={styles.iconBtn} />
        </View>

        <View style={styles.videoFrame}>
          <VideoView
            style={styles.video}
            player={player}
            allowsFullscreen
            allowsPictureInPicture
            nativeControls={false}
          />
          <View style={styles.captionBox}>
            <Text style={styles.captionText}>{story.captions[captionIndex]}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.summary}>{story.summary}</Text>
          <View style={styles.actions}>
            <TouchableOpacity onPress={togglePlayback} style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
              <Ionicons name={isPlaying ? 'pause' : 'play'} size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>{isPlaying ? 'Pause Video' : 'Play Video'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                onClose();
                onReadChapter(story.bookId, story.chapter);
              }}
              style={styles.secondaryBtn}
            >
              <Ionicons name="book-outline" size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>Read Chapter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0E1014',
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  headerSub: {
    color: '#A1A1AA',
    fontSize: 12,
    marginTop: 2,
  },
  videoFrame: {
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  video: {
    width: '100%',
    height: 260,
  },
  captionBox: {
    marginHorizontal: 20,
    marginTop: 18,
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  captionText: {
    color: '#F4F4F5',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  footer: {
    padding: 20,
    gap: 16,
  },
  summary: {
    color: '#D4D4D8',
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3F3F46',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
