import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

interface ContentListItemProps {
  title: string;
  subtitle: string;
  duration: string;
  isFavorite: boolean;
  isDownloaded?: boolean;
  onPlay: () => void;
  onToggleFavorite: () => void;
  onDownload?: () => void;
}

export default function ContentListItem({
  title,
  subtitle,
  duration,
  isFavorite,
  isDownloaded,
  onPlay,
  onToggleFavorite,
  onDownload,
}: ContentListItemProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name="musical-note" size={20} color={colors.primary} />
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.meta} numberOfLines={1}>
          {'⏱ '}{duration}{' • '}{subtitle}
        </Text>
      </View>

      <TouchableOpacity onPress={onToggleFavorite} style={styles.heartButton} activeOpacity={0.7}>
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={20}
          color={isFavorite ? colors.heart : colors.textSecondary}
        />
      </TouchableOpacity>

      {isDownloaded ? (
        <View style={styles.downloadButton}>
          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
        </View>
      ) : onDownload ? (
        <TouchableOpacity onPress={onDownload} style={styles.downloadButton} activeOpacity={0.7}>
          <Ionicons name="cloud-download-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      ) : null}

      <TouchableOpacity onPress={onPlay} style={styles.playButton} activeOpacity={0.7}>
        <Ionicons name="play" size={16} color={colors.textPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  meta: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  heartButton: {
    marginRight: 10,
    padding: 4,
  },
  downloadButton: {
    marginRight: 10,
    padding: 4,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
