import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useAudio } from '../context/AudioContext';

export default function MiniPlayer() {
  const { currentTrack, isPlaying, togglePlayPause, playPrevious, playNext } = useAudio();

  if (!currentTrack) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.trackInfo}>
        <Text style={styles.trackTitle} numberOfLines={1}>{currentTrack.title}</Text>
        <Text style={styles.trackCategory} numberOfLines={1}>{currentTrack.category}</Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={playPrevious} style={styles.iconButton} activeOpacity={0.7}>
          <Ionicons name="play-skip-back" size={20} color={colors.textPrimary} />
        </TouchableOpacity>

        <TouchableOpacity onPress={togglePlayPause} style={styles.playButton} activeOpacity={0.7}>
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={18}
            color={colors.textPrimary}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={playNext} style={styles.iconButton} activeOpacity={0.7}>
          <Ionicons name="play-skip-forward" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackInfo: {
    flex: 1,
    marginRight: 12,
  },
  trackTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  trackCategory: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginHorizontal: 8,
    padding: 4,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
});
