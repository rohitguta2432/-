import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

interface QuoteCardProps {
  quote: string;
  source: string;
}

export default function QuoteCard({ quote, source }: QuoteCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.decorIcon}>✦</Text>
      <Text style={styles.quote}>{quote}</Text>
      <Text style={styles.source}>{source}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  decorIcon: {
    color: colors.goldAccent,
    fontSize: 18,
    marginBottom: 12,
  },
  quote: {
    color: colors.textPrimary,
    fontSize: 16,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 12,
  },
  source: {
    color: colors.goldAccent,
    fontSize: 13,
    textAlign: 'center',
  },
});
