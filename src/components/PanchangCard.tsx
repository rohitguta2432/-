import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import panchangData from '../../content/panchang-2026.json';

interface PanchangDay {
  tithi: string;
  nakshatra: string;
  paksha: string;
  yoga: string;
  festival: string | null;
}

function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function PanchangCard() {
  const today = getTodayString();

  const panchang: PanchangDay = useMemo(() => {
    const days = panchangData.days as Record<string, PanchangDay>;
    return days[today] ?? (panchangData.defaults as PanchangDay);
  }, [today]);

  const dateDisplay = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Ionicons name="sunny" size={20} color={colors.goldAccent} />
        <Text style={styles.headerText}>Today's Panchang</Text>
      </View>

      <Text style={styles.dateText}>{dateDisplay}</Text>

      <View style={styles.grid}>
        <View style={styles.gridItem}>
          <Text style={styles.gridLabel}>Tithi</Text>
          <Text style={styles.gridValue}>{panchang.tithi}</Text>
        </View>
        <View style={styles.gridItem}>
          <Text style={styles.gridLabel}>Nakshatra</Text>
          <Text style={styles.gridValue}>{panchang.nakshatra}</Text>
        </View>
        <View style={styles.gridItem}>
          <Text style={styles.gridLabel}>Paksha</Text>
          <Text style={styles.gridValue}>{panchang.paksha}</Text>
        </View>
        <View style={styles.gridItem}>
          <Text style={styles.gridLabel}>Yoga</Text>
          <Text style={styles.gridValue}>{panchang.yoga}</Text>
        </View>
      </View>

      {panchang.festival && (
        <View style={styles.festivalRow}>
          <Ionicons name="star" size={16} color={colors.primary} />
          <Text style={styles.festivalText}>{panchang.festival}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  headerText: {
    color: colors.goldAccent,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  dateText: {
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gridItem: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 10,
  },
  gridLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  gridValue: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  festivalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 10,
  },
  festivalText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
});
