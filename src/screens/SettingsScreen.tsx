import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../components/Header';
import { colors } from '../theme/colors';
import { getPreference, setPreference, getAwardedBadges } from '../db/database';
import type { BadgeRow } from '../db/database';
import {
  requestPermissions,
  scheduleDailyReminder,
  cancelReminder,
} from '../utils/notifications';
import badgeDefinitions from '../../content/badge-definitions.json';

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const LANGUAGES = ['English', 'Hindi', 'Sanskrit', 'Tamil', 'Telugu'] as const;

type Language = (typeof LANGUAGES)[number];

const FONT_SIZES = ['small', 'medium', 'large'] as const;
type FontSize = (typeof FONT_SIZES)[number];

const FONT_SIZE_LABELS: Record<FontSize, { label: string; size: number }> = {
  small: { label: 'A', size: 14 },
  medium: { label: 'A', size: 18 },
  large: { label: 'A', size: 24 },
};

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [userName, setUserName] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('English');
  const [fontSize, setFontSize] = useState<FontSize>('medium');
  const [morningReminder, setMorningReminder] = useState(false);
  const [eveningReminder, setEveningReminder] = useState(false);
  const [awardedBadgeIds, setAwardedBadgeIds] = useState<Set<string>>(new Set());

  // Load preferences on mount
  useEffect(() => {
    let cancelled = false;

    async function loadPreferences() {
      const [name, lang, fs, morning, evening] = await Promise.all([
        getPreference('userName'),
        getPreference('language'),
        getPreference('fontSize'),
        getPreference('morningReminder'),
        getPreference('eveningReminder'),
      ]);

      // Load awarded badges
      const badges = await getAwardedBadges();
      const badgeIdSet = new Set(badges.map((b: BadgeRow) => b.badge_id));

      if (!cancelled) {
        setAwardedBadgeIds(badgeIdSet);
        if (name !== null) {
          setUserName(name);
        }
        if (lang !== null && LANGUAGES.includes(lang as Language)) {
          setSelectedLanguage(lang as Language);
        }
        if (fs !== null && FONT_SIZES.includes(fs as FontSize)) {
          setFontSize(fs as FontSize);
        }
        if (morning === 'true') {
          setMorningReminder(true);
        }
        if (evening === 'true') {
          setEveningReminder(true);
        }
      }
    }

    loadPreferences().catch(() => {
      // Best-effort — ignore DB errors on mount
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleNameBlur = useCallback(() => {
    setPreference('userName', userName).catch(() => {
      // Best-effort — ignore DB errors
    });
  }, [userName]);

  const handleLanguageSelect = useCallback((lang: Language) => {
    setSelectedLanguage(lang);
    setPreference('language', lang).catch(() => {
      // Best-effort — ignore DB errors
    });
  }, []);

  const handleFontSizeSelect = useCallback((size: FontSize) => {
    setFontSize(size);
    setPreference('fontSize', size).catch(() => {});
  }, []);

  const handleMorningToggle = useCallback(async (value: boolean) => {
    setMorningReminder(value);
    setPreference('morningReminder', String(value)).catch(() => {});
    if (value) {
      const granted = await requestPermissions();
      if (granted) {
        await scheduleDailyReminder(6, 0, 'Morning Sadhana', 'Begin your day with devotion', 'morning-sadhana');
      } else {
        setMorningReminder(false);
        setPreference('morningReminder', 'false').catch(() => {});
      }
    } else {
      await cancelReminder('morning-sadhana');
    }
  }, []);

  const handleEveningToggle = useCallback(async (value: boolean) => {
    setEveningReminder(value);
    setPreference('eveningReminder', String(value)).catch(() => {});
    if (value) {
      const granted = await requestPermissions();
      if (granted) {
        await scheduleDailyReminder(18, 30, 'Evening Aarti', 'Time for evening prayers', 'evening-aarti');
      } else {
        setEveningReminder(false);
        setPreference('eveningReminder', 'false').catch(() => {});
      }
    } else {
      await cancelReminder('evening-aarti');
    }
  }, []);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Header showSearch={false} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Settings</Text>

        {/* Name section */}
        <Text style={styles.sectionLabel}>YOUR NAME</Text>
        <TextInput
          style={styles.nameInput}
          value={userName}
          onChangeText={setUserName}
          onBlur={handleNameBlur}
          placeholder="Enter your name"
          placeholderTextColor={colors.textSecondary}
        />

        {/* Font Size section */}
        <Text style={styles.sectionLabel}>FONT SIZE</Text>
        <View style={styles.fontSizeRow}>
          {FONT_SIZES.map((size) => {
            const isActive = size === fontSize;
            const { label, size: textSize } = FONT_SIZE_LABELS[size];
            return (
              <TouchableOpacity
                key={size}
                style={[styles.fontSizePill, isActive && styles.fontSizePillActive]}
                onPress={() => handleFontSizeSelect(size)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.fontSizePillText,
                    { fontSize: textSize },
                    isActive && styles.fontSizePillTextActive,
                  ]}
                >
                  {label}
                </Text>
                <Text style={[styles.fontSizePillLabel, isActive && styles.fontSizePillLabelActive]}>
                  {size.charAt(0).toUpperCase() + size.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Language section */}
        <Text style={styles.sectionLabel}>LANGUAGE</Text>
        {LANGUAGES.map((lang) => {
          const isActive = lang === selectedLanguage;
          return (
            <TouchableOpacity
              key={lang}
              style={[styles.languageRow, isActive && styles.languageRowActive]}
              onPress={() => handleLanguageSelect(lang)}
              activeOpacity={0.7}
            >
              <Text style={[styles.languageText, isActive && styles.languageTextActive]}>
                {lang}
              </Text>
              {isActive && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
          );
        })}

        {/* Daily Reminders section */}
        <Text style={styles.sectionLabel}>DAILY REMINDERS</Text>
        <View style={styles.reminderRow}>
          <View style={styles.reminderInfo}>
            <Text style={styles.reminderTitle}>Morning Sadhana (6:00 AM)</Text>
          </View>
          <Switch
            value={morningReminder}
            onValueChange={handleMorningToggle}
            trackColor={{ false: colors.surface, true: colors.primary }}
            thumbColor={colors.textPrimary}
          />
        </View>
        <View style={styles.reminderRow}>
          <View style={styles.reminderInfo}>
            <Text style={styles.reminderTitle}>Evening Aarti (6:30 PM)</Text>
          </View>
          <Switch
            value={eveningReminder}
            onValueChange={handleEveningToggle}
            trackColor={{ false: colors.surface, true: colors.primary }}
            thumbColor={colors.textPrimary}
          />
        </View>

        {/* Achievements section */}
        <Text style={styles.sectionLabel}>ACHIEVEMENTS</Text>
        <View style={styles.badgeGrid}>
          {badgeDefinitions.badges.map((badge) => {
            const earned = awardedBadgeIds.has(badge.id);
            return (
              <View
                key={badge.id}
                style={[styles.badgeCell, !earned && styles.badgeCellLocked]}
              >
                <Text style={[styles.badgeIcon, !earned && styles.badgeIconLocked]}>
                  {badge.icon}
                </Text>
                <Text
                  style={[styles.badgeTitle, !earned && styles.badgeTitleLocked]}
                  numberOfLines={1}
                >
                  {badge.title}
                </Text>
              </View>
            );
          })}
        </View>

        {/* About section */}
        <Text style={styles.sectionLabel}>ABOUT</Text>
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>SanatanApp v1.1</Text>
          <Text style={styles.aboutDescription}>
            A devotional companion bringing the timeless wisdom of Sanatan Dharma to your fingertips. Explore sacred texts, listen to devotional music, and deepen your spiritual practice every day.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  heading: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 24,
  },
  sectionLabel: {
    color: colors.goldAccent,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 8,
  },
  nameInput: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    color: colors.textPrimary,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 24,
  },
  languageRow: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  languageRowActive: {
    borderColor: colors.primary,
  },
  languageText: {
    color: colors.textPrimary,
    fontSize: 15,
  },
  languageTextActive: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  checkmark: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  fontSizeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  fontSizePill: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  fontSizePillActive: {
    borderColor: colors.primary,
  },
  fontSizePillText: {
    color: colors.textPrimary,
    fontWeight: 'bold',
  },
  fontSizePillTextActive: {
    color: colors.primary,
  },
  fontSizePillLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },
  fontSizePillLabelActive: {
    color: colors.primary,
  },
  reminderRow: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderInfo: {
    flex: 1,
  },
  reminderTitle: {
    color: colors.textPrimary,
    fontSize: 15,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  badgeCell: {
    width: '30%' as unknown as number,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  badgeCellLocked: {
    opacity: 0.35,
  },
  badgeIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  badgeIconLocked: {
    // greyed-out via parent opacity
  },
  badgeTitle: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  badgeTitleLocked: {
    color: colors.textSecondary,
  },
  aboutCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 24,
  },
  aboutTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  aboutDescription: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
});
