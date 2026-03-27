import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../context/AudioContext';
import { colors } from '../theme/colors';
import type { Track } from '../context/AudioContext';

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Up Next item
// ---------------------------------------------------------------------------

const QueueItem = React.memo(function QueueItem({ track }: { track: Track }) {
  return (
    <View style={styles.queueItem}>
      <View style={styles.queueThumbnail}>
        <Text style={styles.queueThumbnailEmoji}>📖</Text>
      </View>
      <View style={styles.queueItemInfo}>
        <Text style={styles.queueItemTitle} numberOfLines={1}>
          {track.title}
        </Text>
        <Text style={styles.queueItemDuration}>{track.duration}</Text>
      </View>
    </View>
  );
});

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function AudioPlayerScreen() {
  const {
    currentTrack,
    isPlaying,
    positionMs,
    durationMs,
    queue,
    togglePlayPause,
    playNext,
    playPrevious,
  } = useAudio();

  // ---- Empty state ----
  if (!currentTrack) {
    return (
      <View style={[styles.screen, styles.empty]}>
        <Text style={styles.emptyEmoji}>🎵</Text>
        <Text style={styles.emptyTitle}>No track playing</Text>
        <Text style={styles.emptySubtitle}>
          Select a track from the library to start listening
        </Text>
      </View>
    );
  }

  // ---- Progress ----
  const progressPercent =
    durationMs > 0 ? (positionMs / durationMs) * 100 : 0;

  // ---- Up Next queue slice (items after current track) ----
  // useMemo so the array reference is stable when queue/currentTrack haven't changed,
  // preventing FlatList from doing unnecessary diff work on every positionMs tick.
  const upNextTracks = useMemo<Track[]>(() => {
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    return idx >= 0 ? queue.slice(idx + 1) : [];
  }, [queue, currentTrack.id]);

  // Stable renderItem — avoids re-mounting all QueueItem cells on every render.
  const renderQueueItem = useCallback(
    ({ item }: { item: Track }) => <QueueItem track={item} />,
    [],
  );

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.scrollContent}
      data={upNextTracks}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <>
          {/* Cover art */}
          <View style={styles.coverArtContainer}>
            <View style={styles.coverArt}>
              <Text style={styles.coverArtEmoji}>📖</Text>
            </View>
            {/* Heart icon overlay */}
            <TouchableOpacity style={styles.heartOverlay} activeOpacity={0.7}>
              <Ionicons name="heart-outline" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Title */}
          <Text style={styles.trackTitle}>{currentTrack.title}</Text>

          {/* Subtitle */}
          <Text style={styles.trackSubtitle}>
            {currentTrack.category.toUpperCase()} {'\u2022'} KATHA
          </Text>

          {/* Progress bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${progressPercent}%` },
                ]}
              />
            </View>
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatTime(positionMs)}</Text>
              <Text style={styles.timeText}>{formatTime(durationMs)}</Text>
            </View>
          </View>

          {/* Controls */}
          <View style={styles.controls}>
            <TouchableOpacity activeOpacity={0.7}>
              <Ionicons name="shuffle" size={24} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity onPress={playPrevious} activeOpacity={0.7}>
              <Ionicons name="play-skip-back" size={28} color={colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.playPauseButton}
              onPress={togglePlayPause}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={32}
                color={colors.textPrimary}
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={playNext} activeOpacity={0.7}>
              <Ionicons name="play-skip-forward" size={28} color={colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity activeOpacity={0.7}>
              <Ionicons name="repeat" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Up Next heading — only shown if there are items */}
          {upNextTracks.length > 0 ? (
            <Text style={styles.upNextHeading}>Up Next</Text>
          ) : null}
        </>
      }
      renderItem={renderQueueItem}
      ListEmptyComponent={null}
    />
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // Empty state
  empty: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },

  // Cover art
  coverArtContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  coverArt: {
    width: 240,
    height: 240,
    backgroundColor: colors.surface,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverArtEmoji: {
    fontSize: 72,
  },
  heartOverlay: {
    position: 'absolute',
    bottom: 12,
    right: 60,
  },

  // Track info
  trackTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: 24,
  },
  trackSubtitle: {
    fontSize: 12,
    color: colors.goldAccent,
    textAlign: 'center',
    letterSpacing: 1,
    marginTop: 6,
  },

  // Progress
  progressContainer: {
    marginTop: 32,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: colors.surface,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  timeText: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  // Controls
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    marginTop: 24,
  },
  playPauseButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Up Next
  upNextHeading: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: 32,
    marginBottom: 12,
  },

  // Queue items
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  queueThumbnail: {
    width: 48,
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  queueThumbnailEmoji: {
    fontSize: 20,
  },
  queueItemInfo: {
    flex: 1,
  },
  queueItemTitle: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  queueItemDuration: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
