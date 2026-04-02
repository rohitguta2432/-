import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  LayoutChangeEvent,
  GestureResponderEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAudio } from '../context/AudioContext';
import { colors } from '../theme/colors';
import { isFavorite, addFavorite, removeFavorite } from '../db/database';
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
// Pill button used by sleep timer & playback speed rows
// ---------------------------------------------------------------------------

function Pill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.pill, active && styles.pillActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.pillText, active && styles.pillTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function AudioPlayerScreen() {
  const insets = useSafeAreaInsets();
  const {
    currentTrack,
    isPlaying,
    positionMs,
    durationMs,
    queue,
    shuffleEnabled,
    repeatMode,
    sleepTimerMs,
    playbackRate,
    isBuffering,
    togglePlayPause,
    playNext,
    playPrevious,
    toggleShuffle,
    cycleRepeatMode,
    setSleepTimer,
    setPlaybackRate,
    seekTo,
    loopTarget,
    loopCount,
    setLoopTarget,
  } = useAudio();

  // Track progress bar width for seek calculation
  const progressBarWidth = useRef(0);
  const [barLayoutReady, setBarLayoutReady] = useState(false);

  const handleProgressBarLayout = useCallback((e: LayoutChangeEvent) => {
    progressBarWidth.current = e.nativeEvent.layout.width;
    setBarLayoutReady(true);
  }, []);

  const handleSeek = useCallback(
    (e: GestureResponderEvent) => {
      if (!barLayoutReady || durationMs <= 0) return;
      const locationX = e.nativeEvent.locationX;
      const ratio = Math.max(0, Math.min(1, locationX / progressBarWidth.current));
      const targetMs = ratio * durationMs;
      seekTo(targetMs);
    },
    [barLayoutReady, durationMs, seekTo],
  );

  // ---- Favorite state ----
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    if (!currentTrack) return;
    let cancelled = false;
    isFavorite('audio', currentTrack.id).then((fav) => {
      if (!cancelled) setIsFav(fav);
    });
    return () => { cancelled = true; };
  }, [currentTrack?.id]);

  const handleToggleFavorite = useCallback(async () => {
    if (!currentTrack) return;
    if (isFav) {
      await removeFavorite('audio', currentTrack.id);
      setIsFav(false);
    } else {
      await addFavorite('audio', currentTrack.id);
      setIsFav(true);
    }
  }, [currentTrack, isFav]);

  // ---- Empty state ----
  if (!currentTrack) {
    return (
      <View style={[styles.screen, styles.empty, { paddingTop: insets.top }]}>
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
  const upNextTracks = useMemo<Track[]>(() => {
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    return idx >= 0 ? queue.slice(idx + 1) : [];
  }, [queue, currentTrack.id]);

  const renderQueueItem = useCallback(
    ({ item }: { item: Track }) => <QueueItem track={item} />,
    [],
  );

  // ---- Sleep timer options ----
  const sleepOptions = [5, 15, 30, 60] as const;
  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
  const loopOptions = [0, 3, 7, 11, 21, 108] as const;

  return (
    <FlatList
      style={[styles.screen, { paddingTop: insets.top }]}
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
            <TouchableOpacity style={styles.heartOverlay} activeOpacity={0.7} onPress={handleToggleFavorite}>
              <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={24} color={isFav ? colors.primary : colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Title */}
          <Text style={styles.trackTitle}>{currentTrack.title}</Text>

          {/* Subtitle */}
          <Text style={styles.trackSubtitle}>
            {currentTrack.category.toUpperCase()} {'\u2022'} KATHA
          </Text>

          {/* Progress bar (seekable) */}
          <View style={styles.progressContainer}>
            <TouchableOpacity
              activeOpacity={1}
              onPress={handleSeek}
              onLayout={handleProgressBarLayout}
            >
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${progressPercent}%` },
                  ]}
                />
              </View>
            </TouchableOpacity>
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatTime(positionMs)}</Text>
              <Text style={styles.timeText}>{formatTime(durationMs)}</Text>
            </View>
          </View>

          {/* Controls */}
          <View style={styles.controls}>
            {/* Shuffle */}
            <TouchableOpacity onPress={toggleShuffle} activeOpacity={0.7}>
              <Ionicons
                name="shuffle"
                size={24}
                color={shuffleEnabled ? colors.primary : colors.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={playPrevious} activeOpacity={0.7}>
              <Ionicons name="play-skip-back" size={28} color={colors.textPrimary} />
            </TouchableOpacity>

            {/* Play / Pause / Buffering */}
            <TouchableOpacity
              style={styles.playPauseButton}
              onPress={togglePlayPause}
              activeOpacity={0.8}
            >
              {isBuffering ? (
                <ActivityIndicator size="large" color={colors.textPrimary} />
              ) : (
                <Ionicons
                  name={isPlaying ? 'pause' : 'play'}
                  size={32}
                  color={colors.textPrimary}
                />
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={playNext} activeOpacity={0.7}>
              <Ionicons name="play-skip-forward" size={28} color={colors.textPrimary} />
            </TouchableOpacity>

            {/* Repeat */}
            <TouchableOpacity onPress={cycleRepeatMode} activeOpacity={0.7}>
              <View>
                <Ionicons
                  name="repeat"
                  size={24}
                  color={repeatMode !== 'off' ? colors.primary : colors.textSecondary}
                />
                {repeatMode === 'one' && (
                  <Text style={styles.repeatOneLabel}>1</Text>
                )}
              </View>
            </TouchableOpacity>
          </View>

          {/* Sleep Timer row */}
          <View style={styles.extraRow}>
            <Text style={styles.extraRowLabel}>
              Sleep Timer
              {sleepTimerMs != null && sleepTimerMs > 0
                ? `  (${formatTime(sleepTimerMs)} left)`
                : ''}
            </Text>
            <View style={styles.pillRow}>
              {sleepOptions.map((m) => (
                <Pill
                  key={m}
                  label={`${m}m`}
                  active={false}
                  onPress={() => setSleepTimer(m)}
                />
              ))}
              <Pill
                label="Cancel"
                active={sleepTimerMs != null}
                onPress={() => setSleepTimer(null)}
              />
            </View>
          </View>

          {/* Playback Speed row */}
          <View style={styles.extraRow}>
            <Text style={styles.extraRowLabel}>Playback Speed</Text>
            <View style={styles.pillRow}>
              {speedOptions.map((r) => (
                <Pill
                  key={r}
                  label={`${r}x`}
                  active={playbackRate === r}
                  onPress={() => setPlaybackRate(r)}
                />
              ))}
            </View>
          </View>

          {/* Mantra Loop row */}
          <View style={styles.extraRow}>
            <Text style={styles.extraRowLabel}>
              Mantra Loop
              {loopTarget > 0 ? `  (${loopCount}/${loopTarget})` : ''}
            </Text>
            <View style={styles.pillRow}>
              {loopOptions.map((n) => (
                <Pill
                  key={n}
                  label={n === 0 ? 'Off' : `${n}x`}
                  active={loopTarget === n}
                  onPress={() => setLoopTarget(n)}
                />
              ))}
            </View>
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

  // Repeat "1" badge
  repeatOneLabel: {
    position: 'absolute',
    top: -4,
    right: -6,
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.primary,
  },

  // Extra rows (sleep timer, playback speed)
  extraRow: {
    marginTop: 24,
  },
  extraRowLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  pillActive: {
    backgroundColor: colors.primary,
  },
  pillText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  pillTextActive: {
    color: colors.textPrimary,
    fontWeight: '600',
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
