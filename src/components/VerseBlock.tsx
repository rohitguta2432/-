import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

interface VerseBlockProps {
  sanskrit: string;
  english: string;
  transliteration?: string;
  showEnglish: boolean;
  showTransliteration?: boolean;
  fontSizeScale?: number;
}

export default function VerseBlock({ sanskrit, english, transliteration, showEnglish, showTransliteration, fontSizeScale = 1 }: VerseBlockProps) {
  return (
    <View style={styles.container}>
      <Text style={[styles.sanskrit, { fontSize: 18 * fontSizeScale }]}>{sanskrit}</Text>
      {showTransliteration && transliteration ? (
        <Text style={[styles.transliteration, { fontSize: 14 * fontSizeScale }]}>{transliteration}</Text>
      ) : null}
      {showEnglish ? <Text style={[styles.english, { fontSize: 14 * fontSizeScale }]}>{english}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
    color: '#AAAAAA',
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 12,
  },
});
