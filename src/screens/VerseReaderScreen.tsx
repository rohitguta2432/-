import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import Header from '../components/Header';
import VerseBlock from '../components/VerseBlock';
import MiniPlayer from '../components/MiniPlayer';
import { colors } from '../theme/colors';
import { RootStackParamList } from '../navigation/RootNavigator';
import hanumanChalisa from '../../content/texts/hanuman-chalisa.json';
import gitaChapter01 from '../../content/texts/bhagavad-gita/chapter-01.json';
import omJaiJagdish from '../../content/texts/aartis/om-jai-jagdish.json';
import sunderkand from '../../content/texts/sunderkand.json';
import vishnuSahasranamam from '../../content/texts/vishnu-sahasranamam.json';
import gayatriMantra from '../../content/texts/gayatri-mantra.json';
import shivTandav from '../../content/texts/shiv-tandav.json';

// ---------------------------------------------------------------------------
// Content map
// ---------------------------------------------------------------------------

const CONTENT_MAP: Record<string, any> = {
  'hanuman-chalisa': hanumanChalisa,
  'gita-ch01': gitaChapter01,
  'om-jai-jagdish': omJaiJagdish,
  'sunderkand': sunderkand,
  'vishnu-sahasranamam': vishnuSahasranamam,
  'gayatri-mantra': gayatriMantra,
  'shiv-tandav': shivTandav,
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type VerseReaderRouteProp = RouteProp<RootStackParamList, 'VerseReader'>;
type VerseReaderNavProp = NativeStackNavigationProp<RootStackParamList>;

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function VerseReaderScreen() {
  const route = useRoute<VerseReaderRouteProp>();
  const navigation = useNavigation<VerseReaderNavProp>();

  const { contentId } = route.params;
  const content = CONTENT_MAP[contentId];

  const [showEnglish, setShowEnglish] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(false);

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // ---------------------------------------------------------------------------
  // Error state — unknown contentId
  // ---------------------------------------------------------------------------

  if (!content) {
    return (
      <View style={styles.screen}>
        <Header showSearch showMenu onSearchPress={() => navigation.navigate('Search' as any)} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Content not found.</Text>
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <View style={styles.screen}>
      <Header showSearch showMenu onSearchPress={() => navigation.navigate('Search' as any)} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Back button row */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleGoBack}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        {/* Label */}
        <Text style={styles.label}>HOLY HYMN</Text>

        {/* Title */}
        <Text style={styles.title}>{content.title}</Text>

        {/* Author */}
        <Text style={styles.author}>{'By ' + content.author}</Text>

        {/* Language toggle */}
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.pill, showEnglish ? styles.pillInactive : styles.pillActive]}
            onPress={() => setShowEnglish(false)}
            activeOpacity={0.7}
          >
            <Text style={[styles.pillText, showEnglish ? styles.pillTextInactive : styles.pillTextActive]}>
              HINDI
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pill, showEnglish ? styles.pillActive : styles.pillInactive]}
            onPress={() => setShowEnglish(true)}
            activeOpacity={0.7}
          >
            <Text style={[styles.pillText, showEnglish ? styles.pillTextActive : styles.pillTextInactive]}>
              ENGLISH
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pill, showTransliteration ? styles.pillActive : styles.pillInactive]}
            onPress={() => setShowTransliteration(!showTransliteration)}
            activeOpacity={0.7}
          >
            <Text style={[styles.pillText, showTransliteration ? styles.pillTextActive : styles.pillTextInactive]}>
              ROMAN
            </Text>
          </TouchableOpacity>
        </View>

        {/* Verses */}
        {content.verses.map((verse: { id: string; sanskrit: string; english: string; transliteration?: string }) => (
          <VerseBlock
            key={verse.id}
            sanskrit={verse.sanskrit}
            english={verse.english}
            transliteration={verse.transliteration}
            showEnglish={showEnglish}
            showTransliteration={showTransliteration}
            sourceLabel={content.title}
          />
        ))}
      </ScrollView>

      {/* MiniPlayer pinned at bottom */}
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
  content: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  backButton: {
    marginTop: 12,
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  label: {
    color: colors.goldAccent,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  author: {
    color: colors.textSecondary,
    fontSize: 13,
    marginBottom: 24,
  },
  toggleRow: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  pillActive: {
    backgroundColor: '#FFFFFF',
  },
  pillInactive: {
    backgroundColor: colors.surface,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pillTextActive: {
    color: colors.background,
  },
  pillTextInactive: {
    color: colors.textSecondary,
  },
});
