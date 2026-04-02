import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../theme/colors';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useAudio, Track } from '../context/AudioContext';

import hanumanChalisa from '../../content/texts/hanuman-chalisa.json';
import gitaChapter01 from '../../content/texts/bhagavad-gita/chapter-01.json';
import omJaiJagdish from '../../content/texts/aartis/om-jai-jagdish.json';
import audioSourcesData from '../../content/audio-sources.json';
import quotesData from '../../content/daily-quotes.json';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type SearchResultType = 'verse' | 'audio' | 'quote';

interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  contentId?: string;
  track?: Track;
}

// ---------------------------------------------------------------------------
// Build flat search index at module scope
// ---------------------------------------------------------------------------

function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max - 1) + '\u2026' : str;
}

const ALL_RESULTS: SearchResult[] = (() => {
  const results: SearchResult[] = [];

  // Verses from Hanuman Chalisa
  for (const v of hanumanChalisa.verses) {
    results.push({
      id: `hc-${v.id}`,
      type: 'verse',
      title: truncate(v.english, 80),
      subtitle: `Hanuman Chalisa \u2022 ${v.section} ${v.number || ''}`.trim(),
      contentId: 'hanuman-chalisa',
    });
  }

  // Verses from Bhagavad Gita Ch 1
  for (const v of gitaChapter01.verses) {
    results.push({
      id: `gita-${v.id}`,
      type: 'verse',
      title: truncate(v.english, 80),
      subtitle: `Bhagavad Gita Ch.1 \u2022 Verse ${v.number}`,
      contentId: 'gita-ch01',
    });
  }

  // Verses from Om Jai Jagdish
  for (const v of omJaiJagdish.verses) {
    results.push({
      id: `aarti-${v.id}`,
      type: 'verse',
      title: truncate(v.english, 80),
      subtitle: `Om Jai Jagdish Hare \u2022 Verse ${v.number}`,
      contentId: 'om-jai-jagdish',
    });
  }

  // Audio tracks
  for (const src of audioSourcesData.sources) {
    results.push({
      id: `audio-${src.id}`,
      type: 'audio',
      title: truncate(src.title, 80),
      subtitle: `${src.category} \u2022 ${src.duration}`,
      track: {
        id: src.id,
        title: src.title,
        titleHi: src.titleHi,
        category: src.category,
        sourceUrl: src.sourceUrl,
        duration: src.duration,
        durationSeconds: src.durationSeconds,
        imageKey: src.imageKey,
      },
    });
  }

  // Daily quotes
  for (const q of quotesData.quotes) {
    results.push({
      id: `quote-${q.id}`,
      type: 'quote',
      title: truncate(q.english, 80),
      subtitle: q.source,
    });
  }

  return results;
})();

// ---------------------------------------------------------------------------
// Icon helper
// ---------------------------------------------------------------------------

function iconForType(type: SearchResultType): React.ComponentProps<typeof Ionicons>['name'] {
  switch (type) {
    case 'verse':
      return 'book';
    case 'audio':
      return 'musical-note';
    case 'quote':
      return 'chatbubble-ellipses';
  }
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

type SearchNavProp = NativeStackNavigationProp<RootStackParamList>;

export default function SearchScreen() {
  const navigation = useNavigation<SearchNavProp>();
  const insets = useSafeAreaInsets();
  const { playTrack } = useAudio();

  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (query.length < 2) return [];
    const lower = query.toLowerCase();
    return ALL_RESULTS.filter(
      (r) =>
        r.title.toLowerCase().includes(lower) ||
        r.subtitle.toLowerCase().includes(lower),
    );
  }, [query]);

  const handleResultPress = (item: SearchResult) => {
    if (item.type === 'verse' && item.contentId) {
      navigation.navigate('VerseReader', { contentId: item.contentId });
    } else if (item.type === 'audio' && item.track) {
      playTrack(item.track);
    }
    // Quotes: no navigation, just a visual entry
  };

  const renderItem = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={styles.resultCard}
      activeOpacity={0.7}
      onPress={() => handleResultPress(item)}
    >
      <View style={styles.iconCircle}>
        <Ionicons name={iconForType(item.type)} size={18} color={colors.primary} />
      </View>
      <View style={styles.resultText}>
        <Text style={styles.resultTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.resultSubtitle} numberOfLines={1}>
          {item.subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header row */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.inputWrapper}>
          <Ionicons name="search" size={18} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.input}
            placeholder="Search verses, audio, quotes\u2026"
            placeholderTextColor={colors.textSecondary}
            value={query}
            onChangeText={setQuery}
            autoFocus
            returnKeyType="search"
            selectionColor={colors.primary}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Results */}
      {query.length < 2 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search" size={48} color={colors.surface} />
          <Text style={styles.emptyText}>Type at least 2 characters to search</Text>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.surface} />
          <Text style={styles.emptyText}>No results found</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    padding: 0,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  resultText: {
    flex: 1,
    marginRight: 8,
  },
  resultTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 3,
  },
  resultSubtitle: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: 12,
  },
});
