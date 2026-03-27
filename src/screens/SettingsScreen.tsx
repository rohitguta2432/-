import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import Header from '../components/Header';
import { colors } from '../theme/colors';
import { getPreference, setPreference } from '../db/database';

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const LANGUAGES = ['English', 'Hindi', 'Sanskrit', 'Tamil', 'Telugu'] as const;

type Language = (typeof LANGUAGES)[number];

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function SettingsScreen() {
  const [userName, setUserName] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('English');

  // Load preferences on mount
  useEffect(() => {
    let cancelled = false;

    async function loadPreferences() {
      const [name, lang] = await Promise.all([
        getPreference('userName'),
        getPreference('language'),
      ]);

      if (!cancelled) {
        if (name !== null) {
          setUserName(name);
        }
        if (lang !== null && LANGUAGES.includes(lang as Language)) {
          setSelectedLanguage(lang as Language);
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

  return (
    <View style={styles.screen}>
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

        {/* About section */}
        <Text style={styles.sectionLabel}>ABOUT</Text>
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>SanatanApp v1.0</Text>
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
    paddingTop: 44,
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
