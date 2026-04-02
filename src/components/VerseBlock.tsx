import React, { useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

interface VerseBlockProps {
  sanskrit: string;
  english: string;
  transliteration?: string;
  showEnglish: boolean;
  showTransliteration?: boolean;
  fontSizeScale?: number;
  sourceLabel?: string;
}

export default function VerseBlock({
  sanskrit,
  english,
  transliteration,
  showEnglish,
  showTransliteration = false,
  fontSizeScale = 1,
  sourceLabel,
}: VerseBlockProps) {
  const cardRef = useRef<View>(null);

  const handleShare = useCallback(async () => {
    try {
      const uri = await captureRef(cardRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert('Sharing not available', 'Sharing is not supported on this device.');
        return;
      }

      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share Verse',
      });
    } catch {
      Alert.alert('Error', 'Could not generate shareable image.');
    }
  }, []);

  return (
    <View style={styles.wrapper}>
      {/* Capturable card */}
      <View ref={cardRef} style={styles.shareableCard} collapsable={false}>
        <View style={styles.shareableInner}>
          <View style={styles.decorTop}>
            <Text style={styles.decorSymbol}>{'~'}</Text>
          </View>

          <Text style={[styles.sanskrit, { fontSize: 18 * fontSizeScale }]}>
            {sanskrit}
          </Text>

          {showTransliteration && transliteration ? (
            <Text style={[styles.transliteration, { fontSize: 14 * fontSizeScale }]}>
              {transliteration}
            </Text>
          ) : null}

          {showEnglish ? (
            <Text style={[styles.english, { fontSize: 14 * fontSizeScale }]}>
              {english}
            </Text>
          ) : null}

          {sourceLabel && (
            <Text style={styles.sourceLabel}>{'- '}{sourceLabel}</Text>
          )}

          <Text style={styles.watermark}>SanatanApp</Text>
        </View>
      </View>

      {/* Share button */}
      <TouchableOpacity
        style={styles.shareButton}
        onPress={handleShare}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="share-social-outline" size={18} color={colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  shareableCard: {
    backgroundColor: '#1A1A2E',
    borderRadius: 16,
    overflow: 'hidden',
  },
  shareableInner: {
    padding: 24,
    alignItems: 'center',
  },
  decorTop: {
    marginBottom: 12,
  },
  decorSymbol: {
    color: colors.goldAccent,
    fontSize: 24,
    fontWeight: '300',
  },
  sanskrit: {
    color: colors.saffron,
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 30,
    textAlign: 'center',
  },
  transliteration: {
    color: colors.goldAccent,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  english: {
    color: '#CCCCCC',
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
  },
  sourceLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 12,
    fontStyle: 'italic',
  },
  watermark: {
    color: 'rgba(255,255,255,0.15)',
    fontSize: 10,
    marginTop: 16,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  shareButton: {
    alignSelf: 'flex-end',
    marginTop: 8,
    padding: 4,
  },
});
