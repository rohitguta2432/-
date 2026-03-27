import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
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
      <TouchableOpacity onPress={playPrevious} style={styles.iconButton} activeOpacity={0.7}>
        <Ionicons name="play-skip-back" size={24} color={colors.textPrimary} />
      </TouchableOpacity>

      <TouchableOpacity onPress={togglePlayPause} style={styles.playButton} activeOpacity={0.7}>
        <Ionicons
          name={isPlaying ? 'pause' : 'play'}
          size={22}
          color={colors.textPrimary}
        />
      </TouchableOpacity>

      <TouchableOpacity onPress={playNext} style={styles.iconButton} activeOpacity={0.7}>
        <Ionicons name="play-skip-forward" size={24} color={colors.textPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    marginHorizontal: 20,
    padding: 4,
  },
  playButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
  },
});
