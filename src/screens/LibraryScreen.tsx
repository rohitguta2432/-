import React, { useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Header from '../components/Header';
import MiniPlayer from '../components/MiniPlayer';
import { colors } from '../theme/colors';
import { RootStackParamList } from '../navigation/RootNavigator';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type LibraryNavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Category {
  id: string;
  title: string;
  titleHi: string;
  icon: string;
  subtitle: string;
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const CATEGORIES: Category[] = [
  { id: 'ramayan', title: 'Ramayan', titleHi: 'रामायण', icon: '📖', subtitle: 'Ramcharitmanas by Tulsidas' },
  { id: 'sunderkand', title: 'Sunderkand', titleHi: 'सुन्दरकाण्ड', icon: '🐒', subtitle: 'Hanuman\'s Journey to Lanka' },
  { id: 'gita', title: 'Bhagavad Gita', titleHi: 'भगवद् गीता', icon: '🙏', subtitle: '18 Chapters • 700 Verses' },
  { id: 'chalisa', title: 'Chalisa', titleHi: 'चालीसा', icon: '📿', subtitle: 'Hanuman Chalisa & more' },
  { id: 'aarti', title: 'Aarti', titleHi: 'आरती', icon: '🔥', subtitle: 'Devotional Praise Songs' },
  { id: 'gayatri-mantra', title: 'Gayatri Mantra', titleHi: 'गायत्री मंत्र', icon: '☀️', subtitle: 'Word-by-word Explanation' },
  { id: 'vishnu-sahasranamam', title: 'Vishnu Sahasranamam', titleHi: 'विष्णु सहस्रनाम', icon: '🕉', subtitle: '1000 Names of Vishnu' },
  { id: 'shiv-tandav', title: 'Shiv Tandav Stotram', titleHi: 'शिव तांडव स्तोत्रम्', icon: '🔱', subtitle: 'Ravana\'s Hymn to Shiva' },
];

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function LibraryScreen() {
  const navigation = useNavigation<LibraryNavigationProp>();
  const insets = useSafeAreaInsets();

  // Categories that map directly to a VerseReader contentId
  const VERSE_READER_MAP: Record<string, string> = {
    'chalisa': 'hanuman-chalisa',
    'gita': 'gita-ch01',
    'sunderkand': 'sunderkand',
    'gayatri-mantra': 'gayatri-mantra',
    'vishnu-sahasranamam': 'vishnu-sahasranamam',
    'shiv-tandav': 'shiv-tandav',
  };

  const handleCategoryPress = useCallback(
    (category: Category) => {
      const contentId = VERSE_READER_MAP[category.id];
      if (contentId) {
        navigation.navigate('VerseReader', { contentId });
      } else {
        navigation.navigate('Collection', {
          category: category.id,
          title: category.title,
        });
      }
    },
    [navigation],
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Header />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Sacred Library</Text>
        <Text style={styles.subheading}>Explore the eternal texts</Text>

        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={styles.card}
            onPress={() => handleCategoryPress(category)}
            activeOpacity={0.7}
          >
            <Text style={styles.icon}>{category.icon}</Text>
            <View style={styles.infoColumn}>
              <Text style={styles.categoryTitle}>{category.title}</Text>
              <Text style={styles.categoryTitleHi}>{category.titleHi}</Text>
              <Text style={styles.categorySubtitle}>{category.subtitle}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <MiniPlayer />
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
    marginBottom: 4,
  },
  subheading: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: 24,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 36,
    marginRight: 16,
  },
  infoColumn: {
    flex: 1,
  },
  categoryTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 2,
  },
  categoryTitleHi: {
    color: colors.goldAccent,
    fontSize: 14,
    marginBottom: 4,
  },
  categorySubtitle: {
    color: colors.textSecondary,
    fontSize: 12,
  },
});
