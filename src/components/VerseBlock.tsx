import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

interface VerseBlockProps {
  sanskrit: string;
  english: string;
  showEnglish: boolean;
}

export default function VerseBlock({ sanskrit, english, showEnglish }: VerseBlockProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sanskrit}>{sanskrit}</Text>
      {showEnglish ? <Text style={styles.english}>{english}</Text> : null}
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
  english: {
    color: '#AAAAAA',
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 12,
  },
});
